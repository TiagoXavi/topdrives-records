<template>
  <div
    :class="{
      Main_Normal: !inverted,
      Main_2: inverted && mode === 'compare',
      Main_Compact: (compact && mode === 'compare') || ((mode === 'challenges' || mode === 'events' || mode === 'clubs') && windowWidth < 1200),
      Main_ColorsFull: fullColors,
      Main_ColorsMedal: !fullColors,
      Main_ShowPoints: showPoints
    }"
    :style="mode !== 'compare' ? `--cell-width: ${windowWidth < 1200 ? 115 : 230}px;` : ''"
    class="Main_Layout"
    @gestureend="gestureResolve($event)"
    @click.stop="outsideClick()">
    <div
      v-if="mode === 'compare'"
      :class="{ Main_BodyEmpty: carDetailsList.length === 0 }"
      class="Main_Body"
      @click.stop="outsideClick()">
      <div class="Main_LeftPlusTop">
        
        <div class="Main_Corner">
          <BaseCorner
            style="display: contents;"
            :gameVersion="gameVersion"
            @menu="openMainDialog();"
            @camera="shareDialog = true; generateUrl(); generateCarsList();">
            <template slot="by">
              <div v-if="user && inverted" class="Main_PrintBy">
                <div class="Main_PrintByLabel">{{ $t("m_printBy") }}</div>
                <div :class="`Main_UserT${Vue.utils.highlightsUsers[user.username]}`" class="Main_PrintByUser">{{ user.username }}</div>
              </div>
            </template>
            <template slot="more">
              <button
                style="font-size: 18px;     padding: 9px 9px;"
                class="D_Button D_ButtonDark D_ButtonDark2 Main_BestOfOutside"
                @click="openKingOfDialog()">
                <i class="ticon-crown D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/>
                <span>{{ $t("m_bestOf") }}</span>
              </button>
            </template>
          </BaseCorner>
          <div class="Main_RowCornerBox">
            
            <div v-if="carDetailsList.length > 0 && currentTracks.length > 0" class="Main_RowCorner">
              <template v-if="!user">
                <div class="Main_SaveAllBox">
                  <button
                    class="D_Button Main_LoginToEdit"
                    @click="$store.commit('OPEN_LOGIN');">{{ $t("m_login") }}</button>
                </div>
              </template>
              <template v-else-if="!!user && isImport">
                <div class="Main_SaveAllBox">
                  <button
                    :class="{ D_Button_Loading: saveLoading }"
                    class="D_Button Main_SaveAllButton"
                    @click="saveImport()">Import</button>
                </div>
              </template>
              <template v-else-if="!!user && needSave">
                <div class="Main_SaveAllBox">
                  <button
                    :class="{ D_Button_Loading: saveLoading }"
                    class="D_Button Main_SaveAllButton"
                    @click="saveAll()">{{ $t("m_save") }}</button>
                </div>
              </template>
              <template v-else-if="isMobile || $store.state.homePointsToggle">
                <div class="Main_SaveAllBox" @click.stop>
                  <BaseSwitch v-model="showPoints" :label="$t('m_points')" :horizontal="true" @click="pointsToggle()" />
                </div>
              </template>

              <div v-if="user && !inverted" class="Main_PrintBy">
                <div class="Main_PrintByLabel">{{ $t("m_printBy") }}</div>
                <div :class="`Main_UserT${Vue.utils.highlightsUsers[user.username]}`" class="Main_PrintByUser">{{ user.username }}</div>
              </div>
            </div>

          </div>
        </div>
        <div class="Main_Left">
          <div class="Main_TrackList">
            <Row
              :list="currentTracks"
              :hoverIndex="hoverIndex"
              :loggedin="!!user"
              :user="user"
              :needSave="needSave"
              :saveLoading="saveLoading"
              :voteLoading="voteLoading"
              :invertedView="inverted"
              type="tracks"
              @newindex="newIndex($event, false, true)" />
            <div class="Row_ShowMoreTracks Main_AddTrackBox">
              <button v-if="currentTracks.length < maxTrackNumber" class="D_Button Main_AddTrackDirect Main_AddTrackDirectLarger" @click="openDialogTrackSearch(false)">
                <i class="ticon-plus_2" aria-hidden="true"/>
              </button>
              <button
                v-if="smartCampaign.length > 0"
                style="opacity: 1;"
                class="D_Button D_ButtonLink Row_ShowMoreButton"
                @click="campaignDialog = true;">{{ $t("m_campaign") }}</button>
            </div>
          </div>
        </div>
      </div>
      <div class="Main_Mid">
        <div class="Main_BacktopBox">
          <div class="Main_Backtop"></div>
        </div>
        <div
          v-if="showCarsFix" class="Main_CarList"
          @click.stop="mainCarsListGeneralClick($event)"
          @mouseover="mainCarsListGeneralHover($event)"
          @mouseleave="hoverIndex = -1;">
          <template v-for="(car, carIx) in carDetailsList">
            <Car
              :car="car"
              :index="carIx"
              :lastIndex="carDetailsList.length - 1"
              :countPerTrack="countTimesPerTrack"
              :trackList="currentTracks"
              :highlights="highlights[carIx]"
              :points="pointsResolved[carIx]"
              :showPoints="showPoints && carHoverIndex !== carIx"
              :isReferencePoints="showPoints && carHoverIndex === carIx"
              :hoverIndex="hoverIndex"
              :maxCarNumber="maxCarNumber"
              :loggedin="!!user"
              :user="user"
              :downloadLoading="downloadLoading || lastestLoading"
              :key="carIx"
              :voteLoading="voteLoading"
              :needSave="needSave"
              :invertedView="inverted"
              :compact="compact"
              @longTouch="carLongTouch(carIx)"
              @delete="deleteCar(carIx)"
              @moreTracks="moreTracksCar($event)"
              @newindex="newIndex($event)"
              @enter="hoverCarJs(carIx)"
              @cog="openCarTuneDialog($event)"
              @changed="changedTune($event)" />
          </template>
          <template v-if="carDetailsList.length < maxCarNumber">
            <div
              :class="{ Car_WithMidEmpty: carDetailsList.length === 0 }"
              class="Car_Layout Car_LayoutAddCar"
              @mouseenter="$store.commit('HOVER_INDEX', -1)">
              <div class="Car_Header Car_AddHeader">
                <button class="D_Button Car_AddButton add" @click="searchFilterDialog = true;">
                  <i class="ticon-plus_2 Car_AddIcon" aria-hidden="true"/>
                  <div class="Car_LayoutAddCarLabel">{{ $t("m_searchCar") }}</div>
                </button>
              </div>
            </div>
          </template>
          <template v-if="carDetailsList.length === 0">
            <div
              class="Car_Layout Car_LayoutAddCar Car_WithMidEmpty"
              @mouseenter="$store.commit('HOVER_INDEX', -1)">
              <div class="Car_Header Car_AddHeader">
                <button class="D_Button Car_AddButton add" @click="openLibraryDialog()">
                  <i class="ticon-dash Car_AddIcon" aria-hidden="true"/>
                  <div class="Car_LayoutAddCarLabel">{{ $t("m_library") }}</div>
                </button>
              </div>
            </div>
          </template>
        </div>
        
        <div class="Main_PrintCreditsBottom" :style="`--number-cars: ${carDetailsList.length}; --number-tracks: ${currentTracks.length}`">
          <span style="color: #7c7c7c; margin-right: 3px;">{{ $t("m_contributors") }}: </span>
          <template
            v-for="(username, i) in contributorsList">
            <template v-if="i > 0">, </template>
            <span :class="`Main_UserT${Vue.utils.highlightsUsers[username]}`">{{ username }}</span>
          </template>
        </div>
      </div>
      <!-- <div v-if="carDetailsList.length === 0" class="Main_MidEmpty">
        <div class="Main_MidEmptyInner">
          <div class="Main_MidEmptyItem Main_MidEmptyItemAdd">
            <button
              class="D_Button D_ButtonDark D_ButtonDark2 Main_MidEmptyButtonSearch"
              @click="openLibraryDialog()">
              <i class="ticon-dash Main_EmptyAddIcon" aria-hidden="true"/>
              <div class="Main_EmptyAdd">{{ $t("m_library") }}</div>
            </button>
          </div>
          <div class="Main_MidEmptyItem Main_MidEmptyItemAdd">
            <button
              class="D_Button D_ButtonDark D_ButtonDark2 Main_MidEmptyButtonSearch"
              @click="searchFilterDialog = true;">
              <i class="ticon-plus_2 Main_EmptyAddIcon" aria-hidden="true"/>
              <div class="Main_EmptyAdd">{{ $t("m_searchCar") }}</div>
            </button>
          </div>
        </div>
      </div> -->
    </div>
    <div
      v-else-if="mode === 'challenges'"
      class="Cg_Layout Cg_LayoutCg"
      @click.stop="outsideClick()">
      <div class="Cg_Header">
        <div class="Cg_HeaderLeft">
          <BaseCover
            v-if="cg.rounds"
            :cover="cg?.info?.image || 'zzBrand'"
            :name="cg?.info?.name || (cg.name||'').split(': ')[1] || cg.name"
            :height="190"
            :startDateTime="cg?.info?.startDateTime"
            :endDateTime="cg?.info?.endDateTime"
            type="event"
            class="BaseCover_Alone BaseCover_Cg"
          />
          <div class="Cg_HeaderLeftMid">
            <div class="Cg_HeaderBoxNew">
              <div class="Cg_RowCornerBox">
                <!-- top CHALLENGE -->
                <div v-if="cg.rounds" class="Cg_SelectorLayout">
                  <div class="Cg_SelectorCenter">
                    <div class="Cg_SelectorEvent">
                      <BaseEventName
                        :item="cgList.find(item => item.date === cgCurrentId)"
                        :onlyName="true"
                        contentClass="BaseEventName_Events"
                        class="BaseEventName_HeaderTitle"
                        @click="cgSeletorDialog = true;">
                        <i class="ticon-keyboard_arrow_down" style="vertical-align: middle;" aria-hidden="true"/>
                      </BaseEventName>
                    </div>
                    <div class="Cg_SelectorRound">
                      <button
                        :disabled="cgLoadingAny || cgNeedSave"
                        class="D_Button Main_ArrowDownSelect"
                        @click="cgRoundSelectorDialog = true;">
                        <span v-if="cgCurrentRound === 'd'">{{ $t("m_dashboard") }}</span>
                        <span v-else-if="cgCurrentRound === 'i'">{{ $t("m_info") }}</span>
                        <span v-else>{{ $tc("m_round", 1) }} {{ cgCurrentRound+1+cgCurrentRoundSum }}</span>
                        <i class="ticon-keyboard_arrow_down" aria-hidden="true"/>
                      </button>
                    </div>
                    <div v-if="cgCurrentRound !== 'd' && cgCurrentRound !== 'i' && cgRound && !cgIsApproving && !isRoundEmptyForUser && !cgNewSubmitByMod">
                      <template v-if="cgRound.creator">
                        <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                        <span
                          :class="`Main_UserT${Vue.utils.highlightsUsers[cgRound.creator]}`"
                          class="Main_SearchResultUser Cg_Creator">{{ cgRound.creator }}</span>
                      </template>
                      <span class="Cg_ViewsCount Main_ViewsBox">
                        <span class="Main_ViewsCount">{{ (Vue.utils.statistics[`cg_${cgCurrentId}_${cgCurrentRound}`] || {}).c || 0 }} views</span>
                      </span>
                    </div>
                    <div v-if="cgCurrentRound !== 'd' && cgCurrentRound !== 'i'" class="Cg_CenterBottom Cg_CenterBottomCg">
                      <div
                        :style="`color: ${ cgRound.rqFill > cgRound.rqLimit ? '#a90000' : '' }`"
                        class="Cg_RqText">
                        <span class="Cg_RqRq"><i class="tdicon-rq" style="color: #05b2ec;" aria-hidden="true"/></span>
                        <span>{{ cgRound.rqFill }}</span>
                        <span>/</span>
                        <span :style="`color: ${ cgRound.rqLimit === 500 ? '#a90000' : '' }`">{{ cgRound.rqLimit }}</span>
                        <BaseButtonTouch
                          v-if="user && (user.mod || isRoundEmptyForUser) && (!cgIsApproving || user.mod) && !cgIsApproving"
                          :disabled="cgLoadingAny"
                          class="D_Button Main_AddTrackDirect"
                          @click="cgOpenRqEdit($event)"
                          @longTouch="cgOpenRqEdit({ shiftKey: true, ctrlKey: true })">
                          <i class="ticon-pencil" aria-hidden="true"/>
                        </BaseButtonTouch>
                        <div
                          v-if="cgRound.showPoints && cgRound.lastAnalyze"
                          :class="{ Cg_PointsSum_Red: cgRound.sumPoints < 250, Cg_PointsSum_Green: cgRound.sumPoints >= 250 }"
                          class="Cg_PointsSum"
                          style="margin-left: 20px;">
                          <span class="Cg_Pts">pts</span>
                          <span class="Cg_PointsSumText">{{ cgRound.sumPoints }}</span>
                        </div>
                      </div>
                      <!-- save button -->
                      <div class="Cg_SaveButtonBox">
                        <template v-if="!user">
                          <div class="Main_SaveAllBox">
                            <button
                              class="D_Button Main_LoginToEdit"
                              @click="$store.commit('OPEN_LOGIN');">{{ $t("m_login") }}</button>
                          </div>
                        </template>
                        <template v-else-if="user && !user.mod && isRoundEmptyForUser && cgNeedSave && isRoundReadyForSaveUser">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
                              class="D_Button Main_SaveAllButton"
                              @click="cgSaveAll()">{{ $t("m_submitReview") }}</button>
                          </div>
                        </template>
                        <template v-else-if="user && cgNeedSave && !isRoundEmptyForUser">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
                              class="D_Button Main_SaveAllButton"
                              @click="cgSaveAll()">{{ $t("m_save") }}</button>
                          </div>
                        </template>
                        <template v-if="showAnalyse && !cgIsApproving">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
                              class="D_Button Main_SaveAllButton"
                              @click="cgAnalyseRound()">{{ $t("m_analyze") }}</button>
                          </div>
                        </template>
                        <div v-if="user" class="Main_PrintBy">
                          <div class="Main_PrintByLabel">{{ $t("m_printBy") }}</div>
                          <div :class="`Main_UserT${Vue.utils.highlightsUsers[user.username]}`" class="Main_PrintByUser">{{ user.username }}</div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
                

              </div>

              <BaseFilterDescription
                v-if="cg.rounds"
                :filter="cgRound.filter"
                :loading="cgLoadingAny"
                :user="user"
                :ready="cgRound.date && user && (user.mod || isRoundEmptyForUser) && !cgIsApproving"
                class="Cg_Right"
                @changeClick="cgOpenRequirementDialog()" />
            </div>

            <div class="Cg_HeaderBottom Cg_TabLayout">
              <template v-if="cg.rounds">
                <template v-for="tab in cgTabs">
                  <BaseChip
                    v-if="tab !== 'info' || (cg?.info?.rungPrizes)"
                    :inputValue="cgTab"
                    :disabled="cgLoadingAny"
                    class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_AsTab"
                    required="true"
                    :value="tab"
                    :label="tab === 'round' ? $tc(`m_round`, 2) : $t(`m_${tab}`)"
                    @click="cgChangeTab(tab)" />
                </template>
                <div class="Cg_TabsCorner">
                  <BaseCorner
                    :gameVersion="gameVersion"
                    :isTabCorner="true"
                    class="Cg_BaseCornerAsTab"
                    @menu="openMainDialog();"
                    @longCamera="showPoints = !showPoints;"
                    @camera="shareDialog = true; generateUrl();">
                    <template slot="more">
                      <BaseText
                        v-if="user && user.username === 'TiagoXavi' && forceShowAnalyse" 
                        v-model="pasteInputModel"
                        type="normal"
                        placeholder="paste here"
                        class="BaseText_InternalMicro"
                        @paste="resolvePaste($event)" />
                    </template>
                  </BaseCorner>
                </div>
              </template>
            </div>
          </div>

          <div class="Cg_RqCount">
            <div
              key="cgFill"
              :style="`width: ${ (cgRound.rqFill * 100) / cgRound.rqLimit }%; background-color: ${ cgRound.rqFill > cgRound.rqLimit ? '#a90000' : '' }`"
              class="Cg_RqFill" />
          </div>
        </div>
      </div>

      <div v-if="(cgLoading && (!cgRound || !cgRound.date)) || (downloadLoading && !user && cgLoading)" class="Cg_Mid">
        <div class="Cg_MidLoading">
          <BaseContentLoader
            :contents="true"
            :itemWidth="windowWidth < 1200 ? '111px' : '216px'"
            :itemHeight="144"
            style="padding: 10px 10px 10px 20px; width: 100%;"
            type="block"
            count="5" />
        </div>
      </div>

      <div v-else-if="cgRound.date" class="Cg_Mid">
        <!-- <div>{{ "isRoundEmptyForUser" }} {{ isRoundEmptyForUser }}</div>
        <div>{{ "isRoundEmptyForModders" }} {{ isRoundEmptyForModders }}</div>
        <div>{{ "cgRound.date" }} {{ cgRound.date }}</div>
        <div>{{ "cgRound.reservedTo" }} {{ cgRound.reservedTo }}</div>
        <div>{{ "cgIsApproving" }} {{ cgIsApproving }}</div>
        <div>{{ "isRoundComplete" }} {{ isRoundComplete }}</div> -->

        <!-- CG MID -->

        <div class="Clubs_SemiBox">
          <div class="Clubs_Box">
            <div class="Clubs_SelectorBox">
              
              
              <button
                :disabled="cgCurrentRound === 'd' || cgCurrentRound === 'i' || cgCurrentRound === 0 || cgLoadingAny || cgNeedSave"
                class="D_Button Row_DialogButtonTune Row_DialogButtonTuneBorderRadius"
                @click="loadPrevRound()">
                <i class="ticon-arrow_left_3" aria-hidden="true"/>
              </button>
              <BaseButtonTouch
                v-for="(round, iround) in cg.rounds"
                :class="{ Row_DialogButtonTuneActive: cgCurrentRound === iround }"
                class="D_Button Main_OptionsButton Main_MiniPage"
                @click="cgCurrentRound === iround ? (cgRoundSelectorDialog = true) : loadCgRound(cgCurrentId, iround)">
                <span style="pointer-events: none; user-select: none;">{{ iround+1+cgCurrentRoundSum }}</span>
                <div class="Main_MiniPageSub Main_MiniPageSubBottom">
                  <i v-if="cg.rounds[iround].lastAnalyze" class="ticon-star Main_RoundDoneIconMiniRound" aria-hidden="true"/>
                  <i v-else-if="cg.rounds[iround].toApprove && cg.rounds[iround].toApprove.length > 0" class="ticon-star Main_RoundDoneIconMiniRound" style="color: unset;" aria-hidden="true"/>
                  <i v-else-if="cg.rounds[iround].preDoneMod" class="ticon-star Main_RoundDoneIconMiniRound" style="color: red;" aria-hidden="true"/>
                </div>
              </BaseButtonTouch>
              <button
                :disabled="cgCurrentRound === cgRoundsNumber - 1 || cgLoadingAny || cgNeedSave"
                class="D_Button Row_DialogButtonTune Row_DialogButtonTuneBorderRadius"
                @click="loadNextRound()">
                <i class="ticon-arrow_right_3" aria-hidden="true"/>
              </button>
              
            </div>
          </div>
        </div>

        <template v-if="cgIsApproving" >
          <!-- CG SUBMITS NAVIGATION -->
          <div class="Cg_RoundSubmitsControl">
            <div v-if="cgApprovingLength > 1" class="Cg_SelectorLeft">
              <button
                :disabled="cgApprovingIndex === 0 || cgLoadingAny || cgNeedSave"
                class="D_Button Row_DialogButtonTune"
                @click="cgChangeSubmit(-1)">
                <i class="ticon-arrow_left_3" aria-hidden="true"/>
              </button>
            </div>
            <div class="Cg_RoundSubmitsControlCenter">
              <div v-if="!cgRound.downList || (!user || !user.username || !cgRound.downList.includes(user.username))" style="margin-bottom: 10px;" class="Cg_RoundEmptyBody">{{ $t("p_emptyRoundVoteForUser") }}</div>
              <div v-else class="Cg_BottomModTools" style="margin-top: -10px; margin-bottom: 6px;">
                <button
                  v-for="(n, ix) in 2"
                  :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
                  class="D_Button D_ButtonDark D_ButtonDark2"
                  @click="cgUserNewSubmit(ix === 1)">
                  <i class="ticon-refresh_3 D_ButtonIcon" aria-hidden="true"/>
                  <span>{{ ix === 0 ? $t("m_new") : $t("m_newByCopy") }}</span>
                </button>
              </div>
              <div v-if="cgRound && cgRound.creator" style="margin-bottom: 10px;">
                <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                <span
                  :class="`Main_UserT${Vue.utils.highlightsUsers[cgRound.creator]}`"
                  class="Main_SearchResultUser Cg_Creator">{{ cgRound.creator }}</span>
              </div>
              <template v-if="user && user.mod">
                <div class="Cg_IsApprovingBox">
                  <button
                    v-if="(cgRound.downList || []).includes(user.username)"
                    :class="{ D_Button_Loading: cgSaveLoading }"
                    style="right: unset; left: 0;"
                    class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
                    @click="cgReviewRound(false)">
                    <span>{{ $t("m_delete") }}</span>
                  </button>
                  <button
                    v-else
                    :class="{ D_Button_Loading: cgSaveLoading }"
                    style="right: unset; left: 0;"
                    class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonGreen"
                    @click="cgReviewRound(true)">
                    <span>{{ $t("m_approve") }}</span>
                  </button>
                </div>
              </template>
            </div>
            <div v-if="cgApprovingLength > 1" class="Cg_SelectorRight">
              <button
                :disabled="cgApprovingIndex === cgApprovingLength - 1 || cgLoadingAny || cgNeedSave"
                class="D_Button Row_DialogButtonTune"
                @click="cgChangeSubmit(1)">
                <i class="ticon-arrow_right_3" aria-hidden="true"/>
              </button>
            </div>
          </div>
          <!-- CG VOTE -->
          <div v-if="user && user.username" class="Cg_BottomModTools">
            <!-- Down -->
            <button
              :class="{
                Row_VotedAgainst: cgRound.upList && cgRound.upList.includes(user.username),
                D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading
              }"
              :title="(cgRound.downList || []).join(', ')"
              class="D_Button Row_VoteButton Row_VoteButtonDown"
              @click="cgVote('down')">
              <i
                :class="`ticon-thumbs_down${ cgRound.downList && cgRound.downList.includes(user.username) ? '_fill' : '' }`"
                class="Row_VoteIcon"
                aria-hidden="true"/>
              <span class="Row_DownCount">{{ (cgRound.downList || []).length }}</span>
            </button>
            <!-- Up -->
            <button
              :class="{
                Row_VotedAgainst: cgRound.downList && cgRound.downList.includes(user.username),
                D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading
              }"
              :title="(cgRound.upList || []).join(', ')"
              class="D_Button Row_VoteButton Row_VoteButtonUp"
              @click="cgVote('up')">
              <i
                :class="`ticon-thumbs_up${ cgRound.upList && cgRound.upList.includes(user.username) ? '_fill' : '' }`"
                class="Row_VoteIcon"
                aria-hidden="true"/>
              <span class="Row_UpCount">{{ (cgRound.upList || []).length }}</span>
            </button>
          </div>
        </template>

        <template v-else-if="!isRoundComplete || (user && !user.mod && isRoundComplete && isRoundReadyForSaveUser)">

          <!-- CG mod is doing already -->
          <template v-if="cgRound.reservedTo && cgRound.reservedTo !== (user || {}).username">
            <div v-if="!cgSentForReview" class="Cg_RoundEmptyBox">
              <div class="Cg_RoundEmptyBody">{{ $t("p_modDoingRound", { mod: cgRound.reservedTo }) }}</div>
            </div>
          </template>

          <template v-else>
            <!-- CG not logged int -->
            <div v-if="!isRoundEmptyForUser && !user && !isRoundComplete && !cgLoading" class="Cg_RoundEmptyBox">
              <div class="Cg_RoundEmptyTitle">{{ $t("m_emptyRound") }}</div>
              <div class="Cg_RoundEmptyBody">{{ $t("p_emptyRound2") }}</div>
              <div class="Cg_RoundEmptyBody">{{ $t("p_emptyRoundLogin") }}</div>
              <BaseDiscordButton style="margin-top: 20px;" />
            </div>

            <!-- CG user logged in -->
            <div v-if="isRoundEmptyForUser && cgRound.date && !cgIsApproving && !cgRound.reservedTo" class="Cg_RoundEmptyBox">
              <div v-if="cgSentForReview" style="margin-bottom: 10px;" class="Cg_RoundEmptyBody Cg_RoundEmptyThanks">{{ $t("p_userSentCgForAnalyse") }}</div>
              <div v-else style="margin-bottom: 10px;" class="Cg_RoundEmptyBody">{{ $t("p_emptyRoundForUser") }}</div>
            </div>

            <!-- CG user mod -->
            <template v-if="false && isRoundEmptyForModders && !isRoundComplete && !cgRound.reservedTo">
              <div class="Cg_RoundEmptyBox Cg_RoundEmptyBoxMods">
                <div class="Cg_RoundEmptyTitle">{{ $t("m_emptyRound") }}</div>
                <div class="Cg_RoundEmptyBody">{{ $t("p_lockRoundPhrase") }}</div>
                <button
                  :class="{ D_Button_Loading: cgSaveLoading }"
                  style="margin-top: 20px;"
                  class="D_Button D_ButtonDark D_ButtonDark2"
                  @click="cgReserveRound()">
                  <span class="">{{ $t("m_lockRound") }}</span>
                </button>
              </div>
            </template>
          </template>

        </template>
        
        <!-- CG unlock button -->
        <div
          style="margin-bottom: 10px;"
          class="Cg_RoundEmptyBox">
          <template v-if="cgRound.reservedTo && (isRoundModAllowedEdit || (user && user.username === 'TiagoXavi'))">
            <button
              :class="{ D_Button_Loading: cgSaveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="cgReserveRound()">
              <span class="">{{ $t("m_unlockRound") }}</span>
            </button>
          </template>
        </div>
        
        <!-- <template v-if="
          (isRoundEmptyForModders && !cgIsApproving && !cgNewSubmitByModTemplate && cgBlockDownloadAssets) ||
          cgNewSubmitByMod ||
          (!user && ((cgRound.races && cgRound.races[0] && cgRound.races[0].track === null) || (!isRoundComplete && !cgLoading))) ||
          (cgRound.reservedTo && cgRound.reservedTo !== user.username)" /> -->

        
        <!-- CG CORE -->
        <template v-if="!cgNewSubmitByMod && (isRoundComplete || user) && (!cgRound.reservedTo || (user && cgRound.reservedTo === user.username))">
          <div
            :class="{ Cg_YouBankHideLosers: cgHideLosersInSolutions }"
            class="Cg_Box"
            style="margin-bottom: 25px;">
            <div
              v-for="(race, irace) in cgRound.races"
              class="Cg_Race"
              :class="{ Car_LoadingRoot: Vue.utils.cacheLoading }"
              @click.stop>
              <div class="Cg_Opponent">
                <BaseCard
                  v-if="race.rid"
                  :car="Vue.all_carsObj[race.rid]"
                  :selectedTune="race.tune"
                  :fix-back="true"
                  :downloadLoading="Vue.utils.cacheLoading && Vue.utils.rnsDownloading.includes(Vue.rn_to_rid.indexOf(race.rid))"
                  :needSave="needSave"
                  :draggable="false"
                  :cgOppo="true"
                  :count="count"
                  :options="!cgIsApproving"
                  :hideClose="!user || !user.mod"
                  :showResetTune="(user && user.mod) || isRoundEmptyForUser"
                  @cog="cgShowTuneDialog(race, true, irace)"
                  @longTouch="cgShowTuneDialog(race, true, irace)"
                  @delete="race.rid = null; race.tune = null; calcRaceResult(race);"
                  @refreshTune="cgChangeTuneOppo(undefined, race)" />
                <div v-else class="Cg_CarPlaceHolder">
                  <button
                    :disabled="cgLoadingAny || !user || (!user.mod && !isRoundEmptyForUser) || (isRoundEmptyForModders && !isRoundComplete && !cgRound.reservedTo)"
                    class="D_Button Car_AddButton add"
                    @click="cgOpenAddOppoCar(irace);">
                    <i class="ticon-plus_2 Car_AddIcon" aria-hidden="true"/>
                  </button>
                </div>
                
                <div v-if="race.rid && !race.tune" class="Cg_OppoTuneBox">
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('332', race)">332</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('323', race)">323</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('233', race)">233</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('222', race)">222</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('111', race)">111</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgChangeTuneOppo('000', race)">000</button>
                  <button
                    class="D_Button Cg_OppoTuneButton"
                    @click="cgDialogCustomOppoTune(race)">{{ $t("m_other") }}</button>
                </div>
              </div>
              <div class="Cg_Track">
                <Row
                  v-if="race.track"
                  :list="race.resolvedTracks"
                  :loggedin="!!user"
                  :user="user"
                  :cg="true"
                  class="Cg_TrackBox"
                  type="tracks" />
                <button
                  v-if="!!user && (isRoundModAllowedEdit || isRoundEmptyForUser) && !cgIsApproving"
                  :disabled="cgLoadingAny || !user || (!user.mod && !isRoundEmptyForUser)"
                  :class="{ Cg_SelectTrackButtonEdit: race.track }"
                  class="D_Button Car_AddButton Cg_SelectTrackButton"
                  @click="cgRaceSelected = irace; openDialogTrackSearch(false);">
                  <i v-if="race.track" class="ticon-pencil Cg_SelectTrackButtonIcon" aria-hidden="true"/>
                  <span v-else>{{ $t("m_selectTrack") }}</span>
                </button>
              </div>
              <div v-if="race.rid && race.tune && race.track" class="Cg_ThemTime">
                <BaseTimeCell
                  :rid="race.rid"
                  :selectedTune="race.tune"
                  :track="race.track"
                  :count="count"
                />
                <!-- <Row
                  :car="race.car"
                  :list="race.resolvedTracks"
                  :loggedin="!!user"
                  :user="user"
                  :voteLoading="voteLoading"
                  :cg="true"
                  :cgOppo="true"
                  :cgTime="race.time"
                  :customData="Vue.all_cacheObj[race.car.rid]"
                  :forceDisabled="!user || (!user.mod && !isRoundEmptyForUser) || cgIsApproving || (user.mod && !isRoundModAllowedEdit)"
                  :placeholder="$t('m_timeToBeat')"
                  :forceCustomAuthor="isRoundEmptyForUser"
                  type="times"
                  @deleteTime="cgDeleteTime(race, $event, true)"
                  @changeTime="cgChangeTimeOppo(race, $event, irace)"
                /> -->
              </div>
              <div v-else class="Cg_ThemTime">
                <div class="Row_Cell Row_DisabledCell" />
              </div>
              <template v-if="race.track && race.rid && (cgRound.lastAnalyze || (!!user && user.mod) || cgRound.isPreview) && (!cgIsApproving || cgRound.isPreview)">
                <template v-if="!cgRound.isPreview">
                  <div
                    :class="{
                      Cg_PointsRed: (race.cars[race.carIndex] || {}).points < 0 && race.track && race.rid,
                      Cg_PointsGreen: (race.cars[race.carIndex] || {}).points > 0 && race.track && race.rid,
                      Cg_PointsGrey: (race.cars[race.carIndex] || {}).points === 0 && race.track && race.rid,
                    }"
                    class="Cg_Divider"
                    @click="cgOpenPointsEdit(race)"
                    @mousedown="showPoints = true;"
                    @mouseup="showPoints = false;"
                    @mouseleave="showPoints = false;">
                    <div class="Cg_DividerBackLight"></div>
                    <div v-if="!race.track || !race.car || (race.cars[race.carIndex] || {}).points === undefined" class="Cg_Points">{{ $t("m_select") }}</div>
                    <div class="Cg_Points">{{ (race.cars[race.carIndex] || {}).points }}</div>
                  </div>
                  <div class="CgYouCar">
                    <BaseCard
                      v-if="(race.cars[race.carIndex] || {}).rid"
                      :car="Vue.all_carsObj[race.cars[race.carIndex].rid]"
                      :selectedTune="race.cars[race.carIndex].selectedTune"
                      :fix-back="true"
                      :downloadLoading="Vue.utils.cacheLoading && Vue.utils.rnsDownloading.includes(Vue.rn_to_rid.indexOf(race.cars[race.carIndex].rid))"
                      :draggable="false"
                      :count="count"
                      @delete="race.carIndex = undefined; calcRaceResult(race);" />
                    <div v-else class="Cg_CarPlaceHolder">
                      <button
                        :disabled="cgLoadingAny"
                        class="D_Button Car_AddButton add"
                        @click="cgOpenAddYouCar(irace)">
                        <i class="ticon-plus_2 Car_AddIcon" aria-hidden="true"/>
                      </button>
                    </div>
                  </div>
                  <div
                    v-if="(race.cars[race.carIndex] || {}).rid && race.track"
                    class="Cg_YouTime">
                    <BaseCarsTuneSelector
                      :car="Vue.all_carsObj[race.cars[race.carIndex].rid]"
                      :carConfig="race.cars[race.carIndex]"
                      :compare="windowWidth < 1200"
                      :mini="Vue.utils.windowWidth < 1200"
                      :externalSetTune="true"
                      :tuneWinsCheck="true"
                      :track="race.track"
                      :count="count"
                      :oppoTime="race.time"
                      @changeToTune="cgChangeTuneYou(race, $event)"
                      @cog="cgShowTuneDialog(race, false, irace)"
                    />
                    <BaseTimeCell
                      :rid="race.cars[race.carIndex].rid"
                      :selectedTune="race.cars[race.carIndex].selectedTune"
                      :track="race.track"
                      :count="count"
                    />
                    <!-- <Row
                      :car="(race.cars[race.carIndex] || {}).rid"
                      :list="race.resolvedTracks"
                      :loggedin="!!user"
                      :user="user"
                      :voteLoading="voteLoading"
                      :cg="true"
                      :cgYou="true"
                      :oppoTime="race.time"
                      :forceHideCompactSelect="windowWidth < 1200"
                      :customData="Vue.all_cacheObj[(race.cars[race.carIndex] || {}).rid]"
                      type="times"
                      @changeTime="cgChangeTimeYou(race, $event)"
                      @changeTune="cgChangeTuneYou(race, $event)"
                      @deleteTime="cgDeleteTime(race, $event)"
                      @showTuneDialog="cgShowTuneDialog(race.cars[race.carIndex].car, race, false, irace)"
                    /> -->
                  </div>
                  <div v-else class="Cg_YouTime">
                    <div class="Row_Cell Row_DisabledCell" />
                  </div>
                </template>
                <div class="Cg_YouBank">
                  <div :class="{ Cg_YouBankBoxPreview: cgRound.isPreview }" class="Cg_YouBankBox">
                    <button
                      v-if="!cgRound.isPreview"
                      :disabled="cgLoadingAny"
                      class="D_Button Main_AddTrackDirect Cg_YouBankManualAdd Main_AddTrackDirectLarger"
                      @click="race.carIndex = undefined; calcRaceResult(race); cgOpenAddYouCar(irace)">
                      <i class="ticon-plus_2" aria-hidden="true"/>
                    </button>
                    <template v-for="(bankCar, index) in race.cars">
                      <!-- :class="{
                        Cg_BankButtonLose: bankCar.points <= 0 && race.track && race.car,
                        Cg_PointsRed: bankCar.points < 0 && race.track && race.car,
                        Cg_PointsGreen: bankCar.points > 0 && race.track && race.car,
                        Cg_PointsGrey: bankCar.points === 0 && race.track && race.car,
                      }" -->
                      <button
                        v-if="bankCar.points !== $t('m_notime') && bankCar.selectedTune"
                        :disabled="cgLoadingAny"
                        :key="index"
                        :class="`Cg_Points${bankCar.points} ${ (Vue.all_carsObj[bankCar.rid]?.rq - Vue.all_carsObj[(race.cars[race.carIndex] || {}).rid]?.rq) > (cgRound.rqLimit - cgRound.rqFill) ? 'Cg_YouBankOverRq' : ''} ${race.carIndex === index ? 'Cg_YouBankSelected' : ''} `"
                        class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton"
                        @click="!cgRound.isPreview && cgBankCarClick(race, index, $event, irace, bankCar);">
                        <BaseCardMini
                          :car="Vue.all_carsObj[bankCar.rid]"
                          :tuneText="bankCar.selectedTune"
                        />
                        <!-- <div class="Cg_BankPhoto">
                          <img :src="bankCar.photo" loading="lazy" class="Cg_BankPhotoImg" alt="">
                        </div> -->
                        <!-- <div :style="`color: ${ bankCar.color }`" class="Cg_BankClass">{{ (bankCar.car || {}).class }}{{ (bankCar.car || {}).rq }}</div> -->
                        <div class="Cg_BankTuneNew">{{ bankCar.selectedTune }}</div>
                        <div class="Cg_BankResult">
                          <span class="Cg_BankPoints">{{ bankCar.points }}</span>
                        </div>
                      </button>
                    </template>
                  </div>
                </div>
              </template>
            </div>
          </div>

          <!-- <div v-if="isRoundReadyForPreview" class="Cg_BottomModTools">
            <button
              v-if="whatTier && whatTier <= 3"
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonTier3"
              @click="cgPreviewSolutions()"><i class="ticon-crown D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/> {{ $t("m_previewSolutions") }}</button>
            <div v-else class="Main_SaveGalleryGuide" style="margin-bottom: 15px;">{{ $t("p_patronsPreviewCg") }}</div>
          </div> -->

          <!-- <div class="Main_">showAnalyse {{showAnalyse}}</div>
          <div class="Main_">isRoundReadyForPreview {{isRoundReadyForPreview}}</div>
          <div class="Main_">cgRound.isPreview {{cgRound.isPreview}}</div>
          <div class="Main_">isRoundComplete {{isRoundComplete}}</div>
          <div class="Main_">isRoundEmptyForUser {{isRoundEmptyForUser}}</div>
          <div class="Main_">isRoundEmptyForModders {{isRoundEmptyForModders}}</div>
          <div class="Main_">cgNewSubmitByMod {{cgNewSubmitByMod}}</div>
          <div class="Main_">cgRound.reservedTo {{cgRound.reservedTo}}</div>
          <div class="Main_">cgNeedSave {{cgNeedSave}}</div>
          <div class="Main_">isRoundReadyForSaveUser {{isRoundReadyForSaveUser}}</div> -->
          
          <div v-if="cgRound.date && !isRoundEmptyForUser && !isRoundEmptyForModders && !cgNewSubmitByMod && !cgRound.reservedTo" class="Cg_BottomModTools">
            <button
              v-if="cgShowResetSavedHand"
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="cgResetSaveHand()">{{ $t("m_resetSavedHand") }}</button>
            <button
              v-if="isRoundComplete"
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="eventExportTracksToWorkspace('cg')">{{ $t("m_useTrackList") }}</button>
            <button
              :class="{ D_Button_Loading: eventLoadingAny }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="eventExportTracksToMatch()">{{ $t("m_exportToMatch") }}</button>
            <button
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="cgExportSolutionsToPacks()">{{ $t("m_solutionsInPacks") }}</button>
          </div>
          <div v-if="forceShowAnalyse" class="Cg_BottomModTools">
            <button
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
              @click="cgResetSolutions()">{{ $t("m_resetSolutions") }}</button>
            <button
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
              @click="cgResetRound()">{{ $t("m_resetRound") }}</button>
            <button
              v-if="user && user.mod && user.username === 'TiagoXavi'"
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
              @click="cgAnalyseAllRounds()">Analyse all rounds</button>
            <button
              v-if="user && user.mod && user.username === 'TiagoXavi'"
              :class="{ D_Button_Loading: cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
              @click="cgSpreadFilterToAllRounds()">Spread filter to all rounds</button>
          </div>

          <div v-if="user && user.mod && user.username === 'TiagoXavi'" class="Cg_BottomModTools" style="margin-top: 30px; user-select: text;">
            <button
              :class="{ D_Button_Loading: eventAnalyseLoading || cgSaveLoading || cgAnalyseLoading || cgBankToSaveLoading || saveLoading }"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="refreshLocalTimesByFilter()">Refresh local times</button>
            <br>
          </div>

          <div v-if="user && user.mod && user.username === 'TiagoXavi' && forceShowAnalyse" class="Cg_BottomModTools" style="margin-top: 30px; width: 70%; margin-left: auto; margin-right: auto;">
            <textarea
              v-model="cgRaw"
              rows="15"
              class="Main_TextArea data-hj-allow"
              placeholder="Challenge raw"
            />
            <div style="text-align: center;">
              <button
                :class="{ D_Button_Loading: cgSaveLoading }"
                class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonGreen"
                @click="cgPrepareSaveRaw()">{{ $t("m_send") }}</button>
            </div>
          </div>

        </template>
        



      </div>

      <div v-else-if="cgCurrentRound === 'd' && cg.rounds?.['d']" class="Cg_Mid">
        <!-- DDASH -->
        <!-- {{ cgDashShowSolutionsCount-1 }} {{ typeof cgDashShowSolutionsCount-1 }} -->

        <div class="Cg_DashHeader">
          <div class="Cg_DashHeaderControls">
            <button
              v-if="!Vue.garageObj.loaded"
              :class="{ D_Button_Loading: Vue.garageObj.loading }"
              class="D_Button D_ButtonDark D_ButtonTier4"
              @click="cgDashToggleMyGarage()"><i class="ticon-car D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/> {{ $t("m_myGarage") }}</button>
            <BaseSwitch v-if="Vue.garageObj.loaded" :value="cgDashUseMyGarage" :label="`${$t('m_myGarage')}`" :horizontal="false" @change="cgDashToggleMyGarage($event)" />
            <BaseSwitch v-model="cgDashRetainCars" name="cgDashRetainCars" :label="$t('m_retain')" :horizontal="false" />
            <BaseSwitch v-model="cgDashShowOpponents" name="cgDashShowOpponents" :label="$t('m_opponents')" :horizontal="false" />
            <BaseSwitch v-model="cgDashShowTrackset" name="cgDashShowTrackset" :label="$t('m_trackset')" :horizontal="false" />
            <BaseSwitch v-model="cgDashShowOpponentsTimes" name="cgDashShowOpponentsTimes" :label="$t('m_times')" :horizontal="false" />
            <BaseSwitch
              :value="!cgDashShowOpponents && !cgDashShowTrackset && !cgDashShowOpponentsTimes && cgDashCompact"
              :disabled="cgDashShowOpponents || cgDashShowTrackset || cgDashShowOpponentsTimes"
              :label="$t('m_compact')"
              :horizontal="false"
              name="cgDashCompact"
              @change="cgDashCompact = $event"
            />
            <BaseSelectNew
              v-model="cgDashShowSolutionsCount"
              :list="[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]"
              :label="$tc('m_solution', 2)"
              name="cgDashShowSolutionsCount"
              class="D_ButtonDark4"
            />
          </div>
        </div>

        <BaseExpandDiv :active="garageEditListAll.length > 0 && Vue.garageObj.loaded && cgDashUseMyGarage" class="Cg_DashUpgradesSimBox">
          <div class="BaseCarList_SpecificCar" style="padding-top: 15px;">
            <BaseGarageEditCars
              :items="garageEditListAll"
              :title="$t('m_garageEdits')"
              @select="garageEditOpenCar($event.id)">
              <button
                class="D_Button D_ButtonDark D_ButtonDarkTransparent BaseCarList_CarButton BaseGarageEditCars_Gear"
                style="align-self: center;"
                @click="$router.push({ name: 'BaseMyGarage', query: { edit: null } })">
                <i class="ticon-gear" aria-hidden="true"/>
              </button>
            </BaseGarageEditCars>
          </div>
        </BaseExpandDiv>

        <BaseExpandDiv :active="cgDashAvoidCars.length > 0 && Vue.garageObj.loaded && cgDashUseMyGarage">
          <div class="BaseCarList_SpecificCar" style="padding-top: 15px;">
            <div class="Cg_DashUpgradesTitle">{{ $t("m_avoidedCars") }}</div>
            <div class="BaseCarList_CarsList">
              <template v-for="rid in cgDashAvoidCars">
                <button
                  v-if="Vue.all_carsObj[rid]"
                  :key="rid"
                  class="D_Button D_ButtonDark D_ButtonDark2 BaseCarList_CarButton"
                  @click="cgDashAvoidCarClick(rid)">
                  <BaseCardMini :car="Vue.all_carsObj[rid]" />
                </button>
              </template>
              <button
                class="D_Button D_ButtonDark D_ButtonDarkTransparent BaseCarList_CarButton"
                style="align-self: center;"
                @click="cgDashClearAvoidCars()">
                {{ $t("m_clear") }}
              </button>
            </div>
          </div>
        </BaseExpandDiv>

        <div class="Cg_DashReloadHeader D_Center2" style="margin-top: 15px;">
          <button
            :disabled="cgDashLoaded"
            class="D_Button D_ButtonDark"
            @click="cgInitDashDefault()">
            <span>{{ $t("m_reload") }}</span>
            <i class="ticon-arrow_down_3" style="margin-left: 5px;" aria-hidden="true"/>
          </button>
        </div>

        <BaseExpandDiv :active="Vue.garageObj.loaded && cgDashUseMyGarage && cg.rounds['d'].problemRounds.length > 0">
          <div class="Cg_DashReport" style="padding-top: 15px;">
            <div class="Cg_DashReportProblems BaseCarList_CarsList" style="align-items: center;">
              <div class="Cg_DashReportProblemsTitle">
                <i class="ticon-close_3 Cg_DashProblemIcon" aria-hidden="true"/>
                <span>{{ $t("m_faults") }}: </span>
              </div>
              {{ cg.rounds['d'].problemRounds.map(x => x+1).join(', ') }}
            </div>
          </div>
        </BaseExpandDiv>

        <div class="Cg_DashBody" :class="{ Cg_DashCompact: cgDashCompactResult }">
          <!-- <template v-for="(round, iround) in cg.rounds['d'].rounds" >
          </template> -->
          <!-- <div>{{ cgDashItemHeight }}</div>
          <div>{{ cgSolutionsHeight }}</div> -->

          <RecycleScroller
            :items="cg.rounds['d'].rounds"
            :item-size="cgDashItemHeight"
            :buffer="Math.max(400, cgDashItemHeight)"
            key-field="key"
            key="Main1"
            listClass="Cg_DashWrapper"
            itemClass="Cg_DashScrollerItem"
            class="Main_DarkScroll"
            page-mode>
            <template v-slot="{ item, index, active }">
              <div
                v-if="cg.rounds[index]"
                :class="{
                  Cg_DashItemOverRq: (cgDashShowBestSolution ? item.bestSolutionRqSum : item.solutionsRqSum) > cg.rounds[index].rqLimit,
                  Cg_DashHasProblem: cg.rounds['d'].problemRounds.includes(index),
                }"
                class="Cg_DashItem">

                <div class="Cg_DashItemHeader" :style="`--width: ${windowWidth < 1200 ? 115*5 : 230*5}px;`">
                  <button class="D_Button Cg_DashItemRound" @click="loadCgRound(cgCurrentId, index)">
                    <span>{{ $tc("m_round", 1) }} {{ index+1+cgCurrentRoundSum }}</span>
                    <i v-if="cg.rounds[index].lastAnalyze" class="ticon-star Main_RoundDoneIcon" aria-hidden="true"/>
                    <i v-else-if="cg.rounds[index].toApprove && cg.rounds[index].toApprove.length > 0" class="ticon-star Main_RoundDoneIcon" style="color: unset;" aria-hidden="true"/>
                    <i v-else-if="cg.rounds[index].preDoneMod" class="ticon-star Main_RoundDoneIcon" style="color: red;" aria-hidden="true"/>
                  </button>
                  <div class="Cg_DashRqBlock">
                    <span class="Cg_RqRq"><i class="tdicon-rq" style="color: #05b2ec;" aria-hidden="true"/></span>
                    <span>{{ (cgDashShowBestSolution ? item.bestSolutionRqSum : item.solutionsRqSum) }}</span>
                    <span>/</span>
                    <span>{{ cg.rounds[index].rqLimit }}</span>
                  </div>
                  <span v-if="cg.rounds[index].creator && cg.rounds[index].lastAnalyze" class="Main_RoundDoneCreator" style="margin-left: 0px;">
                    <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                    <span
                      :class="`Main_UserT${Vue.utils.highlightsUsers[cg.rounds[index].creator]}`"
                      class="Main_SearchResultUser Cg_Creator">{{ cg.rounds[index].creator }}</span>
                  </span>
                  <button
                    v-if="cgReloadIndex === index"
                    :disabled="cgDashLoaded"
                    style="margin-left: 10px;"
                    class="D_Button D_ButtonDark"
                    @click="cgInitDashDefault()">
                    <span>{{ $t("m_reload") }}</span>
                    <i class="ticon-arrow_down_3" style="margin-left: 5px;" aria-hidden="true"/>
                  </button>
                </div>

                <BaseExpandDiv :active="cgDashShowOpponents" class="Cg_DashItemOppos">
                  <!-- Opponents -->
                  <div class="Cg_DashItemOpposMid">
                    <BaseCarsTeam
                      :cars="item.oppos"
                      :filterToImport="{}"
                      :width="226"
                      :aspect="'415 / 256'"
                      :fsize="12"
                      :miniWidth="111"
                      :miniAspect="'111 / 144'"
                      :miniFsize="12"
                      :mini="windowWidth < 1200"
                      :canAdd="false"
                      :canDelete="false"
                      :canDrag="false"
                      :gap="4"
                      :showTune="true"
                      :loading="Vue.utils.cacheLoading"
                      :rqLimit="cg.rounds[index].rqLimit"
                      style="--gap: 4px;"
                      prefix="Dash_Oppo"
                      @cog="cgDashcogClick(item.oppos[$event], $event, index)"
                    />
                  </div>
                </BaseExpandDiv>
                <BaseExpandDiv :active="cgDashShowTrackset" class="Cg_DashItemTrackset">
                  <!-- Trackset -->
                  <div class="Cg_DashItemOpposMid">
                    <BaseEventTrackbox
                      :event="item.event"
                      :eventLoadingAny="false"
                      :user="{ mod: false }"
                      :eventForceAnalyze="false"
                      :eventBestPerTrack="{}"
                      :showBestPerTrack="false"
                      :hideCheckBox="true"
                      :disableCampaignTip="true"
                      :mini="false"
                      :miniHeight="false"
                      :size="windowWidth < 1200 ? 115 : 230"
                      :readonly="true"
                      :autoResolve="false"
                      :animationProp="false"
                      :showMatchPoints="false"
                    />
                  </div>
                </BaseExpandDiv>
                <BaseExpandDiv :active="active && cgDashShowOpponentsTimes" class="Cg_DashItemTimes">
                  <!-- Oppo Times -->
                  <div class="Cg_DashItemOpposMid">
                    <BaseCarsTuneTime
                      :cars="item.oppos"
                      :tracks="item.event.trackset[0]"
                      :width="windowWidth < 1200 ? 115 : 230"
                      :showTune="false"
                      :onlyDownloadFull="true"
                      @changed="changedAny($event)"
                      @times="changedAnyDash(index)"
                    />
                  </div>
                </BaseExpandDiv>
                <template v-if="cg.rounds[index].lastAnalyze">
                  <BaseExpandDiv :active="active && cgDashShowBestSolution && cgDashShowOpponentsTimes" class="Cg_DashBestSolution">
                    <!-- Best solution -->
                    <div class="Cg_DashItemOpposMid">
                      <BaseCarsPoints
                        :cars="item.bestSolution"
                        :oppos="item.oppos"
                        :match="item"
                        :tracks="item.event.trackset[0]"
                        :pointsAuto="true"
                        :pointsBackup="item.bestSolution.map(x => x.points)"
                        :width="windowWidth < 1200 ? 115 : 230"
                      />
                    </div>
                  </BaseExpandDiv>
                  <BaseExpandDiv :active="cgDashShowBestSolution" class="Cg_DashBestSolution">
                    <!-- Best solution -->
                    <div v-if="!cgDashCompactResult" class="Cg_DashItemOpposMid">
                      <BaseCarsTeam
                        :cars="item.bestSolution"
                        :filterToImport="{}"
                        :width="226"
                        :aspect="'415 / 256'"
                        :fsize="12"
                        :miniWidth="111"
                        :miniAspect="'111 / 144'"
                        :miniFsize="12"
                        :mini="windowWidth < 1200"
                        :canAdd="false"
                        :canDelete="true"
                        :canDrag="false"
                        :gap="4"
                        :showTune="true"
                        :rqLimit="cg.rounds[index].rqLimit"
                        style="--gap: 4px;"
                        prefix="Dash_Best"
                        @cog="cgDashcogClick(item.bestSolution[$event], $event, index)"
                        @delete="cgDashSolutionClick(null, index, $event)"
                      />
                    </div>
                    <div v-else class="Cg_DashBestSolutionCompact">
                      <template v-for="(car, icar) in item.bestSolution">
                        <button
                          :key="`${icar}_${car.rid}`"
                          class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton"
                          @click="cgDashcogClick(item.bestSolution[icar], icar, index)">
                          <BaseCardMini
                            :car="Vue.all_carsObj[car.rid]"
                            :tuneText="car.selectedTune"
                          />
                        </button>
                      </template>
                    </div>
                  </BaseExpandDiv>
                  <BaseExpandDiv :active="active && cgDashShowBestSolution && cgDashShowOpponentsTimes" class="Cg_DashBestSolution">
                    <!-- Best solution Times -->
                    <div class="Cg_DashItemOpposMid">
                      <BaseCarsTuneTime
                        :cars="item.bestSolution"
                        :tracks="item.event.trackset[0]"
                        :width="windowWidth < 1200 ? 115 : 230"
                        :showTune="false"
                        @changed="changedAny($event)"
                        @times="changedAnyDash(index)"
                        @cog="cgDashcogClick(item.bestSolution[$event], $event, index)"
                      />
                    </div>
                  </BaseExpandDiv>
                  
                  <!-- Solutions -->
                  <div class="Cg_DashItemSolutionsLayout">
                    <div
                      v-for="(race, irace) in cg.rounds[index].races"
                      class="Cg_DashItemSolutionsColumn">

                      
                      <template v-for="(bankCar, ibank) in item.solutions[irace]">
                        <button
                          v-if="ibank < cgDashShowSolutionsCount-1"
                          :disabled="cgLoadingAny"
                          :key="`${ibank}_${bankCar.rid}`"
                          :class="
                            `Cg_Points${bankCar.points} ${bankCar.originalTune ? 'Cg_DashBankIsFreePred' : ''} `+
                            `${bankCar.isTimePredicted ? 'Cg_DashBankIsTimePredicted' : ''} `+
                            `${bankCar.cardRecordId && item.bestSolution.some(x => x.cardRecordId === bankCar.cardRecordId) ? 'Cg_DashBankSelectedAlready' : ''}`
                          "
                          class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton"
                          @click="cgDashSolutionClick(bankCar, index, irace, ibank, $event);">
                          <BaseCardMini
                            :car="Vue.all_carsObj[bankCar.rid]"
                            :tuneText="bankCar.tune"
                          />
                          <div v-if="bankCar.originalTune" class="Cg_BankToUpgrade" style="min-width: 40px;">
                            <span class="Cg_BankToUpgradeCurrent">{{ bankCar.originalTune }}</span>
                            <div class="Cg_BankToUpgradeBox">
                              <span class="Cg_BankToUpgradeFinal">{{ bankCar.tune }}</span>
                              <i class="ticon-arrow_up_3 Cg_BankToUpgradeArrow" aria-hidden="true"/>
                            </div>
                          </div>
                          <div v-else class="Cg_BankTuneNew" style="min-width: 40px; text-align: left;">{{ bankCar.tune }}</div>
                          <div class="Cg_BankResult">
                            <span class="Cg_BankPoints">{{ bankCar.points }}</span>
                          </div>
                        </button>
                      </template>

                      <div class="D_Center2 Cg_DashShowMoreButtonBox">
                        <button
                          v-if="item.solutions[irace].length > cgDashShowSolutionsCount-1"
                          class="D_Button D_ButtonLink Row_ShowMoreButton Cg_DashShowMoreButton"
                          @click="cgDashViewAllSolutions(index, irace)">
                          +{{ item.solutions[irace].length - (cgDashShowSolutionsCount-1) }}<span class="Cg_DashShowMoreLabel">&nbsp;{{ $tc("m_solution", item.solutions[irace].length - (cgDashShowSolutionsCount-1)) }}</span>
                        </button>
                        <!-- My garage: solutions with cars not in the garage, added as garage edits -->
                        <button
                          v-if="cgDashNewSolutions(item, irace).length > 0"
                          :disabled="cgLoadingAny"
                          class="D_Button D_ButtonLink Row_ShowMoreButton Cg_DashShowMoreButton"
                          @click="cgDashViewNewSolutions(index, irace)">
                          +{{ cgDashNewSolutions(item, irace).length }}<span class="Cg_DashShowMoreLabel">&nbsp;{{ $t("m_new") }}</span>
                        </button>
                      </div>



                    </div>
                  </div>
                </template>
                <template v-else-if="cgSolutionsHeight">
                  <div class="Cg_DashItemEmptySolutionBox" :style="`--height: ${cgSolutionsHeight}px;`">
                    {{ $t("m_noSolutions") }}
                  </div>
                </template>
                <div class="Cg_DashItemSolutions"></div>
              </div>
            </template>
          </RecycleScroller>
        </div>

      </div>

      <div v-else-if="cgCurrentRound === 'i'" class="Cg_Mid">
        <div class="Cg_MidInfos">
          <BaseChallengeInfos v-if="cg && cg.info" :cg="cg" :rs="300" />
        </div>
      </div>

      <div v-else-if="cgList.length > 0" class="Cg_Mid">
        <!-- CG LIST ROOT -->
        <div class="Cg_ListSelect">
          <div class="Cg_ListSelectBox">
            <div style="margin-left: 15px; margin-bottom: 15px;" class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_challenges") }}</div>
            <template v-for="item in cgList">
              <BaseEventName
                v-if="(cgPermanentToggle && item.index > 90) || (cgLongToggle && item.index > 40 && item.index < 90) || item.index < 30"
                :item="item"
                :maxLength="42"
                style="min-height: 38px;"
                @click="loadChallengeFull(item.date, undefined, $event)"
                @longTouch="loadChallengeFull(item.date, undefined, { shiftKey: true, ctrlKey: true })" />
            </template>
            <div class="Main_CgListDividerLayout">
              <!-- <BaseSwitch v-model="cgLongToggle" :label="$t('m_longTerm')" :horizontal="true" /> -->
              <BaseSwitch v-model="cgPermanentToggle" name="cgPermanentToggle" :label="$t('m_permanents')" :horizontal="true" />
            </div>
          </div>
        </div>
      </div>
      <div v-else class="Cg_Mid">
        <!-- CG no CgRound.date && no list -->
        <div class="Cg_Offline">
          <i class="ticon-line Main_SearchEmptyAddIcon" aria-hidden="true"/>
        </div>
      </div>

    </div>
    <div
      v-else-if="mode === 'events'"
      class="Cg_Layout"
      @click.stop="outsideClick()">
      <div class="Cg_Header">
        <div class="Cg_HeaderLeft">
          <!-- <BaseCorner
            :gameVersion="gameVersion"
            @menu="openMainDialog();"
            @longCamera="showPoints = !showPoints;"
            @camera="shareDialog = true; generateUrl();">
          </BaseCorner> -->
          <BaseCover
            v-if="eventCurrentId"
            :cover="event.image"
            :name="event.name"
            :minRq="event.flexConfig ? event.flexConfig.reduce((acc, b) => Math.min(acc, b.minRQ), 500) : 500"
            :minElo="event.flexConfig ? event.flexConfig.reduce((acc, b) => Math.min(acc, b.minEloScore), 0) : 0"
            :startDateTime="event.startDateTime"
            :endDateTime="event.endDateTime"
            :height="190"
            type="event"
            class="BaseCover_Alone"
          />
          <div class="Cg_HeaderLeftMid">
            <div class="Cg_HeaderBoxNew">
              <div class="Cg_RowCornerBox">
                <!-- top event -->
                <div v-if="eventCurrentId" class="Cg_SelectorLayout">
                  <div class="Cg_SelectorCenter">
                    <div class="Cg_SelectorEvent">
                      <BaseEventName
                        :item="eventCurrentId === '_preview_' ? event : eventList.find(e => e.date === eventCurrentId)"
                        :onlyName="true"
                        contentClass="BaseEventName_Events"
                        class="BaseEventName_HeaderTitle"
                        @click="eventSelectorDialog = true;">
                        <i class="ticon-keyboard_arrow_down" style="vertical-align: middle;" aria-hidden="true"/>
                      </BaseEventName>
                    </div>
                    <div v-if="event && event.user">
                      <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                      <span
                        :class="`Main_UserT${Vue.utils.highlightsUsers[event.user]}`"
                        class="Main_SearchResultUser Cg_Creator">{{ event.user }}</span>
                      <span class="Cg_ViewsCount Main_ViewsBox">
                        <span class="Main_ViewsCount">{{ (Vue.utils.statistics[`events_${eventCurrentId}`] || {}).c || 0 }} views</span>
                      </span>
                    </div>
                    <div class="Cg_CenterBottom">
                      <div class="Cg_RqText">
                        <span class="Cg_RqRq"><i class="tdicon-rq" style="color: #05b2ec;" aria-hidden="true"/></span>
                        <span>{{ event.rqLimit }}</span>
                        <BaseButtonTouch
                          v-if="user && user.mod && event.canViewEvent"
                          :disabled="eventLoading"
                          class="D_Button Main_AddTrackDirect"
                          @click="eventOpenRqEdit($event)"
                          @longTouch="eventOpenRqEdit({ shiftKey: true, ctrlKey: true })">
                          <i class="ticon-pencil" aria-hidden="true"/>
                        </BaseButtonTouch>
                      </div>
                      <!-- save button -->
                      <div class="Cg_SaveButtonBox">
                        <template v-if="!user">
                          <div class="Main_SaveAllBox">
                            <button
                              class="D_Button Main_LoginToEdit"
                              @click="$store.commit('OPEN_LOGIN');">{{ $t("m_login") }}</button>
                          </div>
                        </template>
                        <template v-else-if="eventNeedSave && user && user.mod && event.canViewEvent">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: eventLoadingAny }"
                              class="D_Button Main_SaveAllButton"
                              @click="eventSaveAll()">{{ $t("m_save") }}</button>
                          </div>
                        </template>
                        <template v-else-if="eventCurrentId === '_preview_'">
                          <button
                            :class="{ D_Button_Loading: eventLoadingAny }"
                            style="--back-color: 200,0,0;"
                            class="D_Button Main_SaveAllButton"
                            @click="saveNewEvent(event)">{{ $t("m_createNewEvent") }}</button>
                        </template>
                        <div v-if="user" class="Main_PrintBy">
                          <div class="Main_PrintByLabel">{{ $t("m_printBy") }}</div>
                          <div :class="`Main_UserT${Vue.utils.highlightsUsers[user.username]}`" class="Main_PrintByUser">{{ user.username }}</div>
                        </div>
                      </div>

                    </div>
                    <div style="display: flex; justify-content: center;">
                      <button
                        v-if="user && user.mod && !eventNeedSave && event.tracksetBkp && JSON.stringify(event.tracksetBkp) !== JSON.stringify(event.trackset) && event.canViewEvent"
                        :class="{ D_Button_Loading: eventLoadingAny }"
                        class="D_Button D_ButtonDark D_ButtonDark2"
                        style="white-space: pre; font-size: 0.8em; min-height: 27px;"
                        @click="eventConfirmSaveTrackset()">Save trackset as default</button>
                    </div>
                  </div>
                </div>
              </div>

              <BaseFilterDescription
                v-if="eventCurrentId"
                :filter="event.filter"
                :filter2="event.filter2"
                :filter3="event.filter3"
                :loading="eventLoadingAny"
                :user="event.canViewEvent ? user : {}"
                :ready="eventCurrentId"
                :useWhatFilter="eventUseWhatFilter"
                class="Cg_Right"
                @changeClick="openEventRequirementsDialog()"
                @useFilter="eventUseWhatFilter = $event; eventRefreshKingFilter();"
                @newNameFilter="eventRenameFilter($event)"
              />
            </div>

            <div class="Cg_HeaderBottom Cg_TabLayout">
              <template v-if="eventCurrentId">
                <template v-for="tab in eventTabs">
                  <BaseChip
                    :inputValue="eventTab"
                    :disabled="eventLoadingAny"
                    class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_AsTab"
                    required="true"
                    :value="tab"
                    :label="$t(`m_${tab}`)"
                    @click="eventChangeTab(tab)" />
                </template>
                <div class="Cg_TabsCorner">
                  <template v-if="event.compilation && eventTab === 'trackset' && event.compilation.length > 0">
                    <BaseSwitch v-model="showPoints" :label="$t('m_points')" />
                  </template>
                  <BaseCorner
                    :gameVersion="gameVersion"
                    :isTabCorner="true"
                    class="Cg_BaseCornerAsTab"
                    @menu="openMainDialog();"
                    @longCamera="showPoints = !showPoints;"
                    @camera="shareDialog = true; generateUrl();">
                    <template slot="more">
                      <BaseText
                        v-if="user && user.username === 'TiagoXavi' && forceShowAnalyse" 
                        v-model="pasteInputModel"
                        type="normal"
                        placeholder="paste here"
                        class="BaseText_InternalMicro"
                        @paste="resolvePaste($event)" />
                    </template>
                  </BaseCorner>
                </div>
              </template>
            </div>

          </div>

          <div class="Cg_RqCount">
            <div
              key="eventFill"
              :style="`width: ${ (event.rqFill * 100) / event.rqLimit }%; background-color: ${ event.rqFill > event.rqLimit ? '#a90000' : '' }`"
              class="Cg_RqFill" />
          </div>

        </div>
        
      </div>
      <div class="Cg_Mid"> <!-- EVENT -->
        <template v-if="eventCurrentId">
          <!-- <div>{{ event.filter }}</div>
          <div>{{ event.filter2 }}</div>
          <div>{{ eventFilterToSave }}</div>
          <div>{{ eventFilterToSave2 }}</div> -->

          <template v-if="eventTab === 'trackset' || eventTab === 'hands'">
            <template v-if="event.noAccess">
              <div v-for="m in 4" class="Cg_Box">
                <div v-for="n in 5" class="Event_CompItem Event_CompItemPlaceholder">
                  <div v-if="m === 1" class="Event_CompPlaceholderQuestion">?</div>
                </div>
              </div>
            </template>

            <div v-else class="Cg_Box">
              <div v-for="(comp, igroup) in event.comp" class="Event_CompItem">
                <BaseCompItem
                  :isMod="user && user.mod"
                  :comp="comp"
                  @edit="eventEditComp(igroup)" />
              </div>
            </div>
            
            <BaseEventTrackbox
              :event="event"
              :eventLoadingAny="eventLoadingAny"
              :user="user"
              :check="eventCheckFilterCode"
              :eventForceAnalyze="eventForceAnalyze"
              :eventBestPerTrack="eventBestPerTrack"
              :showBestPerTrack="showPoints"
              :compact="(compact && mode === 'compare') || ((mode === 'challenges' || mode === 'events') && windowWidth < 1200)"
              @newindex="eventTrackNewIndex($event)"
              @openDialogTrackSearch="eventTracksetSelected = $event.itrackset; eventRaceSelected = $event.itrackMonoArray; openDialogTrackSearch(false)"
              @eventMoveTrackRight="eventMoveTrackRight($event.itrackset, $event.itrackMonoArray);"
              @openKingFilter="eventOpenKingFilter($event.itrackset, $event.e);"
              @up="eventMove('up', $event.itrackset);"
              @down="eventMove('down', $event.itrackset);"
              @delete="eventDeleteTrackset($event.itrackset);"
            />
            <div v-if="event.canViewEvent && !eventBlockAddTrackset && (event.resolvedTrackset || []).length < 6 && user && user.mod" class="Event_NewTracksetBox">
              <button class="D_Button D_Button D_ButtonDark D_ButtonDark2" @click="eventAddTrackset()">
                <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
                <span>{{ $t("m_trackset") }}</span>
              </button>
            </div>
          </template>

          <template v-if="eventTab === 'trackset'">
            <!-- <div class="Event_SubTitle Main_DialogTitle">Trackset</div> -->
            <div class="Cg_Box" style="margin-top: 15px;" :class="{ Cg_BoxShowPoints: showPoints, Main_IsRqSavers: event.compilation?.[0]?.[0]?.saverScore3 !== undefined }">
              <div v-for="(group, igroup) in event.compilation" class="Cg_YouBank Event_CompilationBox">
                <div class="Cg_YouBankBox" :class="{ Event_HasPickList: eventPicksList.length > 0 && eventEnablePicks }">
                  <template v-for="(car, icar) in group">
                    <BaseButtonTouch
                      :disabled="eventLoadingAny"
                      :class="{
                        Event_BankReference: eventPointsReference[igroup].icar === icar,
                        Event_BankSemiReference: eventPointsReference[igroup].icar === undefined && icar === 0,
                        Event_BankPick: eventPicksList.find(x => x.rid === car.rid && x.tune === car.tune) || Object.keys(eventPointsReference).find(key => eventPointsReference[key].rid === car.rid && eventPointsReference[key].tune === car.tune),
                        Event_PredictTime: car.isTimePredicted
                      }"
                      :style="`--cor: ${ car.color }`"
                      :key="`${car.rid}${car.tune}${icar}`"
                      class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton Event_BankButton"
                      style="will-change: opacity, transform;"
                      @longTouch="eventTogglePick(car, $event)"
                      @shortTouch="eventOpenShowCarDialog(car, $event, igroup, icar)"
                      @contextmenu="isMobile ? $event.preventDefault() : eventTogglePick(car, $event)"
                      @click="isMobile ? $event.preventDefault() : eventOpenShowCarDialog(car, $event, igroup, icar);">
                      <!-- <div class="Cg_BankPhoto Event_BankPhoto">
                        <img :src="car.photo" loading="lazy" class="Cg_BankPhotoImg" alt="">
                      </div> -->
                      <BaseCardMini
                        :car="Vue.all_carsObj[car.rid]"
                        :tuneText="car.tune"
                        style="pointer-events: none;"
                      />
                      <!-- <div :style="`color: ${ car.color }`" class="Event_BankClass">{{ (car.car || {}).class }}{{ (car.car || {}).rq }}</div> -->
                      <!-- <div class="Main_SearchItemRight Cg_BankCarName Event_BankCarName">{{ car.car.name }}</div> -->
                      <div class="Cg_BankTuneNew">{{ car.tune }}</div>
                      <!-- <div class="Cg_BankResult">
                        <span class="Cg_BankPoints">{{ car.saverScore1 }}-{{ car.saverScore2 }}</span>
                      </div> -->
                      <div
                        v-if="car.points !== undefined"
                        :class="{ 
                          Cg_PointsRed: car.points.v < 0,
                          Cg_PointsGreen: car.points.v > 0,
                          Cg_PointsGrey: car.points.v === 0
                        }"
                        class="Cg_BankPointsNew">
                        <span class="Cg_BankPoints">{{ car.points.v }}</span>
                      </div>
                      <div class="Cg_BankPointsNew Cg_BankPointsNewRqSavers Cg_PointsGreen">
                        <span class="Cg_BankPoints">{{ car.saverScore3 }}</span>
                      </div>
                      <div class="Cg_BankResult Event_BankTime Event_BankTimeToPrint">
                        <span class="">{{ car.timeToPrint }}</span>
                      </div>
                      <!-- <div v-else class="Cg_BankResult Event_BankTime Cg_PointsGreen">
                        <span class="Cg_BankPoints">{{ car.track && car.track.includes('testBowl') ? car.time : car[eventScoreType] }}</span>
                      </div> -->
                      
                    </BaseButtonTouch>
                  </template>
                  <!-- <button
                    v-if="user && user.mod"
                    :disabled="eventLoadingAny"
                    class="D_Button Main_AddTrackDirect"
                    @click="eventAddCar(igroup);">
                    <i class="ticon-plus_2" aria-hidden="true"/>
                  </button> -->
                </div>
              </div>
            </div>

            <div
              v-if="event.compilation && event.compilation.length && (!whatTier || whatTier > 3)"
              style="margin: 20px auto; max-width: 500px;"
              class="Event_CompilationIncomplete Main_SaveGalleryGuide">
              <span>{{ $t("p_patronsOnly", { tier: 3 }) }}<br>{{ $t("p_eventsKingDescription") }} <a class='D_Link D_LinkUnder' target='_blank' href='https://youtu.be/voeIpyglb0w'>Youtube</a></span>
            </div>

            <div
              v-if="event.hidden"
              style="margin: 20px auto; max-width: 500px;"
              class="Event_CompilationIncomplete Main_SaveGalleryGuide">
              <span>{{ $t("p_eventHiddenForPatreons") }}</span>
            </div>

            <div
              v-if="!user && !event.hidden"
              style="margin: 20px auto; max-width: 500px;"
              class="Event_CompilationIncomplete Main_SaveGalleryGuide">
              <span>{{ $t("p_eventsKingLogin") }}</span>
            </div>

            <BasePrizeBoard v-if="$store.state.showPrizeBoard && event.canViewEvent" :id="eventCurrentId" @hasLocal="eventHasPrizeBoard = $event;" />

            <div v-if="!eventNeedSave && event.canViewEvent && eventCurrentId !== '_preview_'" class="Cg_BottomModTools" style="margin-top: 30px;">
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonTier2"
                @click="openHandRankingDialog()"><i class="ticon-crown D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/> {{ $t("m_handRanking") }}</button>
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventExportTracksToWorkspace()">{{ $t("m_useTrackList") }}</button>
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventExportTracksToMatch()">{{ $t("m_exportToMatch") }}</button>
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventExportCriteriaToPacks()">{{ $t("m_eventPack") }}</button>
              <button
                v-if="event.tracksetBkp && JSON.stringify(event.tracksetBkp) !== JSON.stringify(event.trackset)"
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventResetTracksetLocal()">{{ $t("m_resetTrackset") }}</button>
              <button
                v-if="user && user.mod && !eventBlockAddTrackset"
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventExportEventToTimeline()">{{ $t("m_exportToTimeline") }}</button>
              <button
                v-if="eventPicksList.length > 0"
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventClearPicks()">{{ $t("m_clearPicks") }}</button>
              <button
                v-if="eventHasPrizeBoard"
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventClearBoard()">{{ $t("m_clearBoard") }}</button>
              <button
                v-if="user && user.mod && eventCurrentIsHidden"
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonRed"
                @click="eventSetVisible()">Set visible</button>
              <BaseSwitch v-if="eventPicksList.length > 0" v-model="eventEnablePicks" :label="$t('m_enablePicks')" :horizontal="true" />
              <!-- <BaseCheckBox v-if="eventPicksList.length > 0" v-model="eventEnablePicks" :label="$t('m_enablePicks')"/> -->
            </div>

            <div v-if="user && user.mod && user.username === 'TiagoXavi'" class="Cg_BottomModTools" style="margin-top: 30px;">
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="refreshLocalTimesByFilter()">Refresh local times</button>
            </div>

            <div v-if="user && user.mod && user.username === 'TiagoXavi' && !eventBlockAddTrackset" class="Cg_BottomModTools" style="margin-top: 30px; width: 70%; margin-left: auto; margin-right: auto;">
              <textarea
                v-model="eventRaw"
                rows="15"
                class="Main_TextArea data-hj-allow"
                placeholder="Event raw"
              />
              <div style="text-align: center;">
                <button
                  :class="{ D_Button_Loading: clubLoadingAny }"
                  class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonGreen"
                  @click="eventPrepareSaveRaw()">{{ $t("m_send") }}</button>
              </div>
            </div>


            <div v-if="user && user.mod && event.canViewEvent && !eventBlockAddTrackset" class="Cg_BottomModTools" style="margin-top: 30px;">
              <template v-for="(icon, ix) in clubsIconsList">
                <BaseChip
                  v-model="event.icons"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                  :value="icon">
                  <i
                    :class="`tdicon-${icon}`"
                    class="TdIconCond"
                    aria-hidden="true">
                    <span class="path1"/>
                    <span class="path2"/>
                    <span class="path3"/>
                    <span class="path4"/>
                  </i>
                </BaseChip>
              </template>
            </div>

            <div v-if="user && user.mod && eventCurrentId === '_preview_'" class="Cg_BottomModTools D_Center2" style="margin-top: 30px;">
              <BaseText
                v-model="event.name"
                :instantModel="true"
                class="BaseText_Big"
                type="normal"
                :label="$t('m_eventName')" />
            </div>
          </template> <!-- end trackset -->
          
          <template v-if="eventTab === 'info'">

            <div v-if="!event.prizes" style="text-align: center;">
              <i class="ticon-line Main_SearchEmptyAddIcon" aria-hidden="true"/>
            </div>
            <template v-else>
              <BaseRewards v-if="event.prizes && event.prizes.length" :prizes="event.prizes" :rs="300" />
              <div class="Main_EventInfoBottom">
                <div class="Main_EventInfoGrid">
                  <div class="Main_EventInfoLabel">{{ $t('m_ticketRegeneration') }}</div>
                  <div class="Main_EventInfoValue">{{ event.ticketRegenerationTime / 60000 }} min</div>
                  <div class="Main_EventInfoLabel">{{ $t('m_bucketSize') }}</div>
                  <div class="Main_EventInfoValue">{{ event.bucketSize }}</div>
                  <template v-if="event.startDateTime">
                    <div class="Main_EventInfoLabel">{{ $t('m_duration') }}</div>
                    <div class="Main_EventInfoValue">{{ Math.round((new Date(event.endDateTime) - new Date(event.startDateTime)) / 3600000) }} h</div>
                  </template>
                </div>
              </div>
              <div v-if="event.flexConfig" class="Main_EventInfoBottom">
                <div class="Main_EventInfoBracketsGrid">
                  <div class="Main_EventInfoBracketTitle">{{ $tc('m_bracket', 2) }}</div>
                  <template v-for="bracket in event.flexConfig">
                    <div class="Main_EventBracketRq">
                      <span class="Cg_RqRq"><i class="tdicon-rq" style="color: #05b2ec;" aria-hidden="true"/></span>
                      <span>{{ bracket.minRQ }}</span>
                    </div>
                    <div class="Main_EventBracketElo">
                      <i aria-hidden="true" class="ticon-trophy"></i>
                      <span>{{ bracket.minEloScore }}</span>
                    </div>
                  </template>
                </div>
              </div>
            </template>
            

          </template> <!-- end info -->

          <template v-if="eventTab === 'hands'">
            <BaseEventHandRanking
              :eventBestTeamsConfig="eventBestTeamsConfig"
              :eventBestTeamsTarget="eventBestTeamsTarget"
              :eventBestTeamSameAsBefore="eventBestTeamSameAsBefore"
              :windowWidth="windowWidth"
              :whatTier="whatTier"
              :eventBestTeamsBigArray="eventBestTeamsBigArray"
              :eventBestLastLoadingMsg="eventBestLastLoadingMsg"
              :eventBestTeamsLoading="eventBestTeamsLoading"
              :eventBestTeamsLastCache="eventBestTeamsLastCache"
              :getHandRanking="getHandRanking"
              :handRankingExportClick="handRankingExportClick"
              :handRankingShowTuneDialog="handRankingShowTuneDialog"
            />
          </template> <!-- end hands -->



        </template>
        <div v-else-if="eventLoading" class="Cg_MidLoading">
          <BaseContentLoader
            :contents="true"
            :itemWidth="windowWidth < 1200 ? '111px' : '216px'"
            :itemHeight="144"
            style="padding: 10px 10px 10px 20px; width: 100%;"
            type="block"
            count="5" />
        </div>
        <div v-else-if="eventList.length > 0" class="Cg_ListSelect">
          <div class="Cg_ListSelectBox">
            <div style="margin-left: 15px; margin-bottom: 15px;" class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_events") }}</div>
            <template v-for="item in eventList">
              <BaseEventName
                :item="item"
                contentClass="BaseEventName_Events"
                @click="loadEventFull(item.date, $event)"
                @longTouch="loadEventFull(item.date, { shiftKey: true, ctrlKey: true })" />
            </template>
          </div>
        </div>
        <div v-else class="Cg_Offline">
          <i class="ticon-line Main_SearchEmptyAddIcon" aria-hidden="true"/>
        </div>
      </div>
    </div>
    
    <div
      v-else-if="mode === 'clubs'"
      class="Cg_Layout"
      @click.stop="outsideClick()">
      <div class="Cg_Header">
        <div class="Cg_HeaderLeft">
          <!-- <BaseCorner
            :gameVersion="gameVersion"
            @menu="openMainDialog();"
            @longCamera="showPoints = !showPoints;"
            @camera="shareDialog = true; generateUrl();">
          </BaseCorner> -->
          <BaseCover
            v-if="clubTracksGroupModel.comp"
            cover="ClubEvent"
            name="Club events"
            :minRq="250"
            :height="209"
            type="event"
            class="BaseCover_Alone BaseCover_Club"
          />
          <div class="Cg_HeaderLeftMid">
            <div class="Cg_HeaderBoxNew">
              <div class="Cg_RowCornerBox">
                <!-- top club -->
                <div v-if="clubTracksGroupModel.comp" class="Cg_SelectorLayout">
                  <div class="Cg_SelectorCenter">
                    <div class="Clubs_DayBox">
                      <button
                        :disabled="clubLoading || clubTrackNeedSave || clubReqNeedSave || clubDayNeedSave"
                        class="D_Button Main_ArrowDownSelect"
                        @click="clubDayConfigDialog = true;">
                        <span>{{ clubDaySelected || "-" }}</span>
                        <i class="ticon-keyboard_arrow_down" aria-hidden="true"/>
                      </button>
                      <div v-if="!clubLoading && clubDaySelected !== clubServerDateISO" class="Clubs_DayNotCurrent">({{ $t('m_notCurrent') }})</div>
                      <button
                        v-if="clubDayNeedSave && user && user.mod"
                        :class="{ D_Button_Loading: clubLoadingAny }"
                        class="D_Button Main_SaveAllButton"
                        @click="clubDaySaveAll()">{{ $t("m_saveDay") }}</button>
                    </div>
                    <div v-if="user && user.mod" class="Clubs_TrackReqSelectBox">
                      <button
                        :disabled="clubLoading || clubTrackNeedSave || clubReqNeedSave"
                        class="D_Button Main_ArrowDownSelect"
                        @click="clubTracksetDialog = true;">
                        <span>{{ $t("m_tracksets") }} {{`(${clubTracksGroupsActive.length})`}}</span>
                        <i class="ticon-keyboard_arrow_down" aria-hidden="true"/>
                      </button>
                      <button
                        :disabled="clubLoading || clubTrackNeedSave || clubReqNeedSave"
                        class="D_Button Main_ArrowDownSelect"
                        @click="clubReqsDialog = true;">
                        <span>{{ $t("m_reqs") }} {{`(${clubReqGroupsActive.length})`}}</span>
                        <i class="ticon-keyboard_arrow_down" aria-hidden="true"/>
                      </button>
                    </div>
                    <div v-if="clubDaySelectedObj && clubDaySelectedObj.user">
                      <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                      <span
                        :class="`Main_UserT${Vue.utils.highlightsUsers[clubDaySelectedObj.user]}`"
                        class="Main_SearchResultUser Cg_Creator">{{ clubDaySelectedObj.user }}</span>
                      <span class="Cg_ViewsCount Main_ViewsBox">
                        <span class="Main_ViewsCount">{{ (Vue.utils.statistics[`clubs_${clubDaySelected}`] || {}).c || 0 }} views</span>
                      </span>
                    </div>
                    <div class="Cg_CenterBottom" style="min-height: unset;">
                      <!-- save button -->
                      <div class="Cg_SaveButtonBox">
                        <template v-if="!user">
                          <div class="Main_SaveAllBox">
                            <button
                              class="D_Button Main_LoginToEdit"
                              @click="$store.commit('OPEN_LOGIN');">{{ $t("m_login") }}</button>
                          </div>
                        </template>
                        <template v-else-if="clubTrackNeedSave && user && user.mod">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: clubLoadingAny }"
                              class="D_Button Main_SaveAllButton"
                              @click="clubSaveTrackset()">{{ $t("m_saveTrackset") }}</button>
                          </div>
                        </template>
                        <template v-else-if="clubReqNeedSave && user && user.mod">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: clubLoadingAny }"
                              class="D_Button Main_SaveAllButton"
                              @click="clubSaveReq()">{{ $t("m_saveReqs") }}</button>
                          </div>
                        </template>
                        <template v-else-if="isMobile && clubCompilation && clubCompilation.length > 0">
                          <BaseSwitch v-model="showPoints" :label="$t('m_points')" />
                        </template>
                        <template v-if="clubShowAnalyse">
                          <div class="Main_SaveAllBox">
                            <button
                              :class="{ D_Button_Loading: clubLoadingAny }"
                              class="D_Button Main_SaveAllButton"
                              @click="clubAnalyse()">{{ $t("m_analyze") }}</button>
                          </div>
                        </template>
                        <div v-if="user" class="Main_PrintBy" style="margin-top: 5px;">
                          <div class="Main_PrintByLabel">{{ $t("m_printBy") }}</div>
                          <div :class="`Main_UserT${Vue.utils.highlightsUsers[user.username]}`" class="Main_PrintByUser">{{ user.username }}</div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>
              </div>

              <BaseFilterDescription
                v-if="clubTracksGroupModel.comp"
                :filter="clubReqsGroupModel.filter"
                :filter2="clubReqsGroupModel.filter2"
                :filter3="clubReqsGroupModel.filter3"
                :loading="clubLoadingAny"
                :user="user"
                :ready="clubReqsGroupModel.date"
                :useWhatFilter="clubUseWhatFilter"
                class="Cg_Right"
                @changeClick="clubShowRequirementsDialog($event)"
                @useFilter="clubUseWhatFilter = $event; eventRefreshKingFilter();"
                @newNameFilter="clubRenameFilter($event)"
              />
            </div>
            <div class="Cg_HeaderBottom Cg_TabLayout">
              <template v-if="clubTracksGroupModel.comp">
                <template v-for="tab in clubTabs">
                  <BaseChip
                    :inputValue="clubTab"
                    :disabled="clubLoadingAny"
                    class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_AsTab"
                    required="true"
                    :value="tab"
                    :label="$t(`m_${tab}`)"
                    @click="clubChangeTab(tab)" />
                </template>
                <div class="Cg_TabsCorner">
                  <template v-if="clubCompilation && clubTab === 'trackset' && clubCompilation.length > 0">
                    <BaseSwitch v-model="showPoints" :label="$t('m_points')" />
                  </template>
                  <BaseCorner
                    :gameVersion="gameVersion"
                    :isTabCorner="true"
                    class="Cg_BaseCornerAsTab"
                    @menu="openMainDialog();"
                    @longCamera="showPoints = !showPoints;"
                    @camera="shareDialog = true; generateUrl();">
                  </BaseCorner>
                </div>
              </template>
            </div>
          </div>

          <!-- <div class="Cg_RqCount">
            <div
              :style="`width: ${ (club.rqFill * 100) / club.rqLimit }%; background-color: ${ club.rqFill > club.rqLimit ? '#a90000' : '' }`"
              class="Cg_RqFill" />
          </div> -->

        </div>
      </div>
      <div class="Clubs_Mid"> <!-- CLUBS -->
        <div class="Clubs_SemiBox">
          <div class="Clubs_Box">
            <div class="Clubs_SelectorBox">
              <template v-for="(trackset, ix) in clubTracksGroupsActive">
                <BaseChip
                  v-model="clubTracksGroupModel"
                  :disabled="clubLoading || clubTrackNeedSave || clubReqNeedSave"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                  required="true"
                  :value="trackset"
                  :label="trackset.name"
                  @click="clubsChangeTrackGroup(ix)" />
              </template>
            </div>
            <div class="Clubs_SelectorBox">
              <template v-for="(req, ix) in clubReqGroupsActive">
                <BaseChip
                  v-model="clubReqsGroupModel"
                  :disabled="clubLoading || clubTrackNeedSave || clubReqNeedSave"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                  required="true"
                  :value="req"
                  :label="req.name"
                  @click="clubsChangeReqsGroup(ix)" />
              </template>
            </div>
          </div>
        </div>
        <template v-if="clubTracksGroupModel.comp">
          <template v-if="clubTab === 'trackset' || clubTab === 'hands'">

            <div class="Cg_Box">
              <div v-for="(comp, igroup) in clubTracksGroupModel.comp" class="Event_CompItem">
                <BaseCompItem
                  :isMod="user && user.mod"
                  :comp="comp"
                  @edit="eventEditComp(igroup)" />
              </div>
            </div>
            
            <!-- <div class="Event_SubTitle Main_DialogTitle">Trackset</div> -->
            <BaseEventTrackbox
              :event="clubTracksGroupModel"
              :eventLoadingAny="clubLoadingAny"
              :user="user"
              :check="eventCheckFilterCode"
              :eventForceAnalyze="clubForceAnalyze"
              :readonly="clubIsShowingOriginal"
              :useWhatFilter="clubUseWhatFilter"
              :eventBestPerTrack="clubBestPerTrack"
              :showBestPerTrack="showPoints"
              :compact="(compact && mode === 'compare') || ((mode === 'challenges' || mode === 'events') && windowWidth < 1200)"
              @newindex="eventTrackNewIndex($event)"
              @openDialogTrackSearch="eventTracksetSelected = $event.itrackset; eventRaceSelected = $event.itrackMonoArray; openDialogTrackSearch(false)"
              @eventMoveTrackRight="eventMoveTrackRight($event.itrackset, $event.itrackMonoArray);"
              @openKingFilter="eventOpenKingFilter($event.itrackset, $event.e);"
              @up="eventMove('up', $event.itrackset);"
              @down="eventMove('down', $event.itrackset);"
              @delete="eventDeleteTrackset($event.itrackset);"
            />
            <div v-if="!clubBlockAddTrackset && clubTracksGroupModel.resolvedTrackset.length < 4 && user && user.mod" class="Event_NewTracksetBox">
              <button class="D_Button D_Button D_ButtonDark D_ButtonDark2" @click="clubAddTrackset()">
                <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
                <span>{{ $t("m_trackset") }}</span>
              </button>
            </div>
          </template> <!-- end trackset -->

          <template v-if="clubTab === 'trackset'">
            <!-- <div class="Event_SubTitle Main_DialogTitle">Trackset</div> -->
            <div class="Cg_Box" style="margin-top: 15px;" :class="{ Cg_BoxShowPoints: showPoints, Main_IsRqSavers: clubCompilation?.[0]?.[0].saverScore3 !== undefined }">
              <div v-for="(group, igroup) in clubCompilation" class="Cg_YouBank Event_CompilationBox">
                <div class="Cg_YouBankBox" :class="{ Event_HasPickList: clubPicksList.length > 0 && clubEnablePicks }">
                  <template v-for="(car, icar) in group">
                    <BaseButtonTouch
                      :disabled="clubLoadingAny"
                      :class="{
                        Event_BankReference: clubPointsReference[igroup].icar === icar,
                        Event_BankSemiReference: clubPointsReference[igroup].icar === undefined && icar === 0,
                        Event_BankPick: clubPicksList.find(x => x.rid === car.rid && x.tune === car.tune) || Object.keys(clubPointsReference).find(key => clubPointsReference[key].rid === car.rid && clubPointsReference[key].tune === car.tune),
                        Event_PredictTime: car.isTimePredicted
                      }"
                      :style="`--cor: ${ car.color }`"
                      :key="`${car.rid}${car.tune}${icar}`"
                      class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton Event_BankButton"
                      style="will-change: opacity, transform;"
                      @longTouch="clubTogglePick(car, $event)"
                      @shortTouch="eventOpenShowCarDialog(car, $event, igroup, icar)"
                      @contextmenu="isMobile ? $event.preventDefault() : clubTogglePick(car, $event)"
                      @click="isMobile ? $event.preventDefault() : eventOpenShowCarDialog(car, $event, igroup, icar);">
                      <!-- <div class="Cg_BankPhoto Event_BankPhoto">
                        <img :src="car.photo" loading="lazy" class="Cg_BankPhotoImg" alt="">
                      </div> -->
                      <BaseCardMini
                        :car="Vue.all_carsObj[car.rid]"
                        :tuneText="car.tune"
                        style="pointer-events: none;"
                      />
                      <!-- <div :style="`color: ${ car.color }`" class="Event_BankClass">{{ (car.car || {}).class }}{{ (car.car || {}).rq }}</div> -->
                      <!-- <div class="Main_SearchItemRight Cg_BankCarName Event_BankCarName">{{ car.car.name }}</div> -->
                      <div class="Cg_BankTuneNew">{{ car.tune }}</div>
                      <!-- <div class="Cg_BankResult">
                        <span class="Cg_BankPoints">{{ car.saverScore1 }}-{{ car.saverScore2 }}</span>
                      </div> -->
                      <div
                        v-if="car.points !== undefined"
                        :class="{ 
                          Cg_PointsRed: car.points.v < 0,
                          Cg_PointsGreen: car.points.v > 0,
                          Cg_PointsGrey: car.points.v === 0
                        }"
                        class="Cg_BankPointsNew">
                        <span class="Cg_BankPoints">{{ car.points.v }}</span>
                      </div>
                      <div class="Cg_BankPointsNew Cg_BankPointsNewRqSavers Cg_PointsGreen">
                        <span class="Cg_BankPoints">{{ car.saverScore3 }}</span>
                      </div>
                      <div class="Cg_BankResult Event_BankTime Event_BankTimeToPrint">
                        <span class="">{{ car.timeToPrint }}</span>
                      </div>
                      <!-- <div v-else class="Cg_BankResult Event_BankTime Cg_PointsGreen">
                        <span class="Cg_BankPoints">{{ car.track && car.track.includes('testBowl') ? car.time : car[clubScoreType] }}</span>
                      </div> -->
                      
                    </BaseButtonTouch>
                  </template>
                  <!-- <button
                    v-if="user && user.mod"
                    :disabled="clubLoadingAny"
                    class="D_Button Main_AddTrackDirect"
                    @click="clubAddCar(igroup);">
                    <i class="ticon-plus_2" aria-hidden="true"/>
                  </button> -->
                </div>
              </div>
            </div>

            <div
              v-if="clubCompilation && clubCompilation.length && (!whatTier || whatTier > 3)"
              style="margin: 20px auto; max-width: 500px;"
              class="Event_CompilationIncomplete Main_SaveGalleryGuide">
              <span>{{ $t("p_patronsOnly", { tier: 3 }) }}<br>{{ $t("p_eventsKingDescription") }} <a class='D_Link D_LinkUnder' target='_blank' href='https://youtu.be/voeIpyglb0w'>Youtube</a></span>
            </div>

            <div
              v-if="!user"
              style="margin: 20px auto; max-width: 500px;"
              class="Event_CompilationIncomplete Main_SaveGalleryGuide">
              <span>{{ $t("p_eventsKingLogin") }}</span>
            </div>

            <!-- <div v-if="eventPicksList.length > 0" class="Event_PicksManage">
              <div v-for="pick in eventPicksList" class="Main_EventPick Cg_BankButton Event_BankButton">
                <div class="Cg_BankPhoto Event_BankPhoto">
                  <img :src="pick.photo" class="Cg_BankPhotoImg" alt="">
                </div>
                <div :style="`color: ${ pick.color }`" class="Event_BankClass">{{ (pick.car || {}).class }}{{ (pick.car || {}).rq }}</div>
                <div class="Cg_BankTune" :style="`--cor: ${ pick.color }`">{{ pick.tune }}</div>
                <button class="D_Button D_ButtonDark D_ButtonDark2 Event_PickRemoveButton" @click="eventRemovePick(pick)">
                  <i class="ticon-close_3 Cg_BankPointsIcon" aria-hidden="true"/>
                </button>
              </div>
            </div> -->

            <div v-if="!clubDayNeedSave && !clubReqNeedSave && !clubTrackNeedSave" class="Cg_BottomModTools" style="margin-top: 30px;">
              <button
                :class="{ D_Button_Loading: clubLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonTier2"
                @click="openHandRankingDialog()"><i class="ticon-crown D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/> {{ $t("m_handRanking") }}</button>
              <button
                :class="{ D_Button_Loading: clubLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="clubExportTracksToWorkspace()">{{ $t("m_useTrackList") }}</button>
              <button
                :class="{ D_Button_Loading: eventLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="eventExportTracksToMatch()">{{ $t("m_exportToMatch") }}</button>
              <button
                v-if="clubPicksList.length > 0"
                :class="{ D_Button_Loading: clubLoadingAny }"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="clubClearPicks()">{{ $t("m_clearPicks") }}</button>
                <BaseSwitch v-if="clubPicksList.length > 0" v-model="clubEnablePicks" :label="$t('m_enablePicks')" :horizontal="true" />
            </div>

            <div v-if="user && user.mod" class="Cg_BottomModTools" style="margin-top: 30px;">
              <BaseSwitch v-model="clubForceAnalyze" :label="$t('m_admin')" :horizontal="true" />
            </div>

            <div v-if="clubForceAnalyze && clubHasOriginalOrder && user && user.mod" class="Cg_BottomModTools" style="margin-top: 30px;">
              <BaseSwitch :value="clubIsShowingOriginal" :label="$t('m_showOriginalOrder')" :horizontal="true" @click="clubViewToggle()" />
            </div>

            <div v-if="clubForceAnalyze && user && user.mod" class="Cg_BottomModTools" style="margin-top: 30px;">
              <template v-for="(icon, ix) in clubsIconsList">
                <BaseChip
                  v-model="clubTracksGroupModel.icons"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                  :value="icon">
                  <i
                    :class="`tdicon-${icon}`"
                    class="TdIconCond"
                    aria-hidden="true">
                    <span class="path1"/>
                    <span class="path2"/>
                    <span class="path3"/>
                    <span class="path4"/>
                  </i>
                </BaseChip>
              </template>
            </div>



            <div v-if="clubForceAnalyze && user && user.username === 'TiagoXavi'" class="Cg_BottomModTools Main_AdminLayoutBox" style="margin-top: 30px;">
              <button
                v-if="clubShowSaveOriginalOrder && !clubBlockOriginalButton"
                :class="{ D_Button_Loading: clubLoadingAny }"
                class="D_Button Main_SaveAllButton"
                @click="clubSaveOriginalOrder()">{{ $t("m_saveOriginalOrder") }}</button>
              
              <div class="Main_AdminFields Main_AdminLayout Main_AdminTracksetUuidLayout">
                <div class="Main_AdminFields Main_AdminLayout">
                  <div class="BaseText_Label">Clubs json</div>
                  <textarea
                    v-model="clubJson"
                    rows="3"
                    class="Main_TextArea data-hj-allow"
                    placeholder="Clubs json" />
                  <div style="text-align: center;">
                    <button
                      :class="{ D_Button_Loading: clubLoadingAny }"
                      class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonGreen"
                      @click="clubSubmitCompleteJson()">{{ $t("m_send") }}</button>
                  </div>
                </div>
              </div>
              
            </div>
          </template> <!-- end info -->

          <template v-if="clubTab === 'hands'">
            <BaseEventHandRanking
              :eventBestTeamsConfig="eventBestTeamsConfig"
              :eventBestTeamsTarget="eventBestTeamsTarget"
              :eventBestTeamSameAsBefore="eventBestTeamSameAsBefore"
              :windowWidth="windowWidth"
              :whatTier="whatTier"
              :eventBestTeamsBigArray="eventBestTeamsBigArray"
              :eventBestLastLoadingMsg="eventBestLastLoadingMsg"
              :eventBestTeamsLoading="eventBestTeamsLoading"
              :eventBestTeamsLastCache="eventBestTeamsLastCache"
              :getHandRanking="getHandRanking"
              :handRankingExportClick="handRankingExportClick"
              :handRankingShowTuneDialog="handRankingShowTuneDialog"
            />
          </template> <!-- end hands -->

          
        </template>
        <div v-else-if="clubLoading" class="Cg_MidLoading">
          <BaseContentLoader
            :contents="true"
            :itemWidth="windowWidth < 1200 ? '111px' : '216px'"
            :itemHeight="144"
            style="padding: 10px 10px 10px 20px; width: 100%;"
            type="block"
            count="5" />
        </div>
        <div v-else class="Cg_Offline">
          <i class="ticon-line Main_SearchEmptyAddIcon" aria-hidden="true"/>
        </div>
      </div>
    </div>
    
    <BaseDialog
      :active="kingDialog"
      :transparent="false"
      :disableScroll="true"
      :fixed="kingFixed"
      :max-width="kingFixed ? `200px` : `420px`"
      min-width="150px"
      @close="closeKingOfDialog()">
      <div :class="{ Main_KingFixed: kingFixed }" class="Main_AdvancedDialogBox Main_KingDialogBox">
        <div v-if="!kingFixed" class="Main_KingTabs">
          <button
            v-for="tab in kingTabs"
            :key="tab"
            :class="{ Main_KingTabActive: kingTab === tab }"
            class="D_Button Main_KingTab"
            @click="kingTab = tab">{{ $t(`m_${tab}`) }}</button>
        </div>
        <div class="Main_DialogTitleDual">
          <div class="Main_DialogTitle">{{ $t(`m_${kingTab}`) }}</div>
          <div v-if="whatTier && whatTier <= kingTabTier">
            <button class="D_Button Main_KingPinButton" @click="kingFixed = !kingFixed; kingFixed ? kingAnalyse() : ''">
              <i class="ticon-internal Main_KingPinIcon" aria-hidden="true"/>
            </button>
            <button v-if="kingFixed" class="D_Button Main_KingPinButton" @click="closeKingOfDialog(true)">
              <i class="ticon-close_3 Main_KingPinIcon" aria-hidden="true"/>
            </button>
          </div>
        </div>
        <div class="Main_KingBody">
          <div
            v-if="kingTab === 'metaSeeker'"
            :class="{ Main_KingTracksCountError: !metaSeekerTracksOk }"
            class="Main_KingTrackBox Main_KingTracksCount">{{ $tc("m_tracksSelected", currentTracks.length, { count: currentTracks.length }) }}</div>
          <div v-else :class="{ Main_KingTrackBoxSelected: kingTrack }" class="Main_KingTrackBox">
            <div class="Cg_Track">
              <Row
                v-if="kingTrack"
                :list="[kingTrack]"
                :loggedin="!!user"
                :user="user"
                :cg="true"
                :normalSize="true"
                class="Cg_TrackBox"
                type="tracks" />
              <button
                :class="{ Cg_SelectTrackButtonEdit: kingTrack }"
                class="D_Button Car_AddButton Cg_SelectTrackButton"
                @click="openDialogTrackSearch(false, 'king');">
                <i v-if="kingTrack" class="ticon-pencil Cg_SelectTrackButtonIcon" aria-hidden="true"/>
                <span v-else>{{ $t("m_selectTrack") }}</span>
              </button>
            </div>
          </div>

          <template v-if="kingTab === 'bestOf' || kingTab === 'rqSavers' || kingTab === 'metaSeeker'">
            <BaseFilterDescription
              :filter="kingFilter"
              :loading="kingLoading"
              :user="user"
              :ready="true"
              :isKing="true"
              :asFilterLabel="true"
              class="Main_KingFilter"
              @changeClick="openKingFilterDialog()" />

            
          </template>
          <template v-else-if="kingTab === 'tuneSeeker'">
            <div class="Main_KingCarBox">
              <BaseCarsTeam
                :cars="tuneSeekerCars"
                :pickFunc="openTuneSeekerCarPicker"
                :width="kingFixed ? 180 : 240"
                :fsize="kingFixed ? 10 : 12"
                :canDrag="false"
                prefix="TuneSeeker"
                @delete="tuneSeekerRid = null" />
            </div>

            
          </template>
          <BaseConfigCheckBox
            v-if="!inverted && kingTab !== 'metaSeeker'"
            v-model="kingForceVerticalView"
            class="Main_KingTrackBox Main_KingTrackBoxCheck"
            name="kingForceVerticalView"
            :label="$t('m_kingForceVertical')" />
          <BaseSwitch
            v-if="kingTab === 'bestOf' || kingTab === 'rqSavers' || kingTab === 'metaSeeker'"
            v-model="eventMyGarage"
            :label="`${$t('m_myGarage')}`"
            :horizontal="true"
            style="margin: 8px auto 0 auto;"
            name="eventMyGarage"
          />
        </div>
        <div class="Main_KingFooter">
          <div v-if="kingTab === 'bestOf' && (!whatTier || whatTier > 4) && !kingFixed" style="margin-top: 20px;" class="Main_SaveGalleryGuide">
            <span>{{ $t("p_patronsOnly", { tier: 4 }) }}<br>{{ $t("p_bestOfDescription") }} <a class='D_Link D_LinkUnder D_LinkButton' @click="testBestOf()">{{ $t('m_here') }}</a></span>
          </div>
          <div v-if="kingTab === 'rqSavers' && (!whatTier || whatTier > 3) && !kingFixed" style="margin-top: 20px;" class="Main_SaveGalleryGuide">
            <span>{{ $t("p_patronsOnly", { tier: 3 }) }} {{ $t("p_demonstration") }} <a class='D_Link D_LinkUnder' target='_blank' href='https://youtu.be/YRts7CpP_kc'>Youtube</a></span>
          </div>
          <div v-if="kingTab === 'metaSeeker' && (!whatTier || whatTier > 3) && !kingFixed" style="margin-top: 20px;" class="Main_SaveGalleryGuide">
            <span>{{ $t("p_patronsOnly", { tier: 3 }) }} {{ $t("p_demonstration") }} <a class='D_Link D_LinkUnder' target='_blank' href='https://youtu.be/YRts7CpP_kc'>Youtube</a></span>
          </div>
          <div v-if="kingTab === 'tuneSeeker' && (!whatTier || whatTier > 2) && !kingFixed" style="margin-top: 20px;" class="Main_SaveGalleryGuide">
            <span>{{ $t("p_patronsOnly", { tier: 2 }) }} {{ $t("p_demonstration") }} <a class='D_Link D_LinkUnder' target='_blank' href='https://youtu.be/YRts7CpP_kc'>Youtube</a></span>
          </div>
          <button
            v-if="whatTier && whatTier <= kingTabTier && !kingFixed"
            :class="[`D_ButtonTier${kingTabTier}`, { D_Button_Loading: kingLoading }]"
            :disabled="kingLoading || !kingAnalyseReady"
            class="D_Button D_ButtonDark Main_KingAnalyzeButton"
            @click="kingAnalyse()"><i class="ticon-crown D_ButtonIcon D_ButtonIcon24" aria-hidden="true"/> {{ $t(kingAnalyseLabel) }}</button>
        </div>
      </div>
    </BaseDialog>

    

    <!-- COMPARE -->
    <BaseFilterDialog
      v-model="searchFilterDialog"
      :sortEnabled="true"
      :enableCounters="true"
      :config="{
        garageSwitch: true
      }"
      ref="mainFilterDialog"
      importFilterName="CLASSIC_FILTER_IMPORT"
      refName="MAIN_FILTER_REF"
      @addCar="addCar($event)"
    />

    <BaseFilterDialog
      v-if="librarySearchDialogLoad"
      v-model="librarySearchDialog"
      :config="{
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false
      }"
      :libraryApprove="libraryApprove"
      type="library"
      @addCar="addCar($event)"
      @mutateTemplate="mutateTemplate($event.config, $event.isDelete)"
      @templateClick="decodeTemplateString($event, true)"
    />

    <BaseMemoryDialog
      v-if="memorySearchDialogLoad"
      v-model="memorySearchDialog"
      :memory="memory"
      @addNext="memoryAddNext()"
      @rename="renameMemoryDialogOpen($event.index)"
      @delete="askDeleteMemory($event.index)"
      @replace="askReplaceMemory($event.index)"
      @templateClick="decodeTemplateString($event, true)"
      @import="importMemory($event)"
    />

    <BaseFilterDialog
      v-if="kingFilterDialogLoad"
      v-model="kingFilterDialog"
      :filterOnly="true"
      :config="{
        tunes: true
      }"
      @filterUpdate="updateKingFilter($event)"
      @clearFilterUpdate="kingClearFilter = $event"
    />

    <BaseFilterDialog
      v-if="cgRequirementsDialogLoad"
      v-model="cgRequirementsDialog"
      :filterOnly="true"
      :raceFilter="cgRound.filter"
      :config="{
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false,
        brake: false,
        tcs: true,
        abs: true
      }"
      :initialFilterString="cgRoundFilterString"
      type="cg"
      @filterUpdate="cgUpdateRequirements($event)"
      @clearFilterUpdate="cgRoundFilterToSave = $event"
    />

    <BaseFilterDialog
      v-if="cgFilterDialogLoad"
      v-model="cgFilterDialog"
      :cgAddingOppoCar="cgAddingOppoCar"
      :cgAddingYouCar="cgAddingYouCar"
      :raceFilter="cgRound.filter"
      :config="{
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false,
        brake: false,
        tcs: false,
        abs: false,
        garageSwitch: true
      }"
      :keepMemory="true"
      type="cg"
      @addCar="addCarCg($event)"
      @listRids="cgAnalyseRoundFinish($event);"
      @clearFilterUpdate="cgFilterForAnalyse = $event"
    />

    <BaseFilterDialog
      v-if="eventRequirementsDialogLoad"
      v-model="eventRequirementsDialog"
      :filterOnly="true"
      :requirementFilter="true"
      :raceFilter="event.filter"
      :raceFilter2="event.filter2"
      :raceFilter3="event.filter3"
      :config="{
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false,
        brake: false,
        tcs: false,
        abs: false
      }"
      :initialFilterString="eventFilterString"
      :initialFilterString2="eventFilterString2"
      :initialFilterString3="eventFilterString3"
      :useWhatFilter="eventUseWhatFilter"
      ridsMutationName="EVENT_EXPORT_FILTER"
      type="event"
      @filterUpdate="eventUpdateRequirements($event, eventUseWhatFilter)"
      @clearFilterUpdate="eventClearFilterUpdate($event, eventUseWhatFilter)"
      @dual="eventFilterAddDual()"
      @useFilter="eventUseWhatFilter = $event"
    />

    <BaseFilterDialog
      v-if="clubRequirementsDialogLoad"
      v-model="clubRequirementsDialog"
      :filterOnly="true"
      :requirementFilter="true"
      :raceFilter="clubReqsGroupModel.filter"
      :raceFilter2="clubReqsGroupModel.filter2"
      :raceFilter3="clubReqsGroupModel.filter3"
      :config="{
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false,
        brake: false,
        tcs: false,
        abs: false
      }"
      :initialFilterString="clubCurrentFilterString"
      :initialFilterString2="clubCurrentFilterString2"
      :initialFilterString3="clubCurrentFilterString3"
      :useWhatFilter="clubUseWhatFilter"
      ridsMutationName="CLUBS_EXPORT_FILTER"
      type="event"
      @filterUpdate="eventUpdateRequirements($event, clubUseWhatFilter)"
      @clearFilterUpdate="eventClearFilterUpdate($event, clubUseWhatFilter)"
      @dual="eventFilterAddDual()"
      @useFilter="clubUseWhatFilter = $event"
    />

    <BaseFilterDialog
      v-if="eventKingDialogLoad"
      v-model="eventKingDialog"
      :filterOnly="true"
      :raceFilter="eventFilterForKing"
      :config="eventFilterConfig"
      :cgAddingYouCar="false"
      type="event"
      @close="eventCloseKingFilter()"
      @filterUpdate="eventEventKFilter()"
      @clearFilterUpdate="eventFilterForKing = $event"
      @listRids="eventAnalyseKFilter();"
      @getApplyFilterFunc="eventKingDialogApplyFunc = $event;">
      <template v-if="whatTier && whatTier <= 3" slot="header">
        <div class="Main_FilterHeaderLeft">
          <div class="Main_FilterHeaderLeftBox">
            <BaseSwitch v-model="eventMyGarage" name="eventMyGarage" :label="`${$t('m_myGarage')}`" :horizontal="true" />
            <template v-if="mode === 'events' ? eventPicksList.length > 0 : clubPicksList.length > 0">
              <BaseConfigCheckBox v-model="eventShowOnlyPicks" name="eventShowOnlyPicks" :label="$t('m_eventShowOnlyPicks')" />
              <BaseConfigCheckBox v-model="eventForcePicks" name="eventForcePicks" :label="$t('m_eventForcePicks')" />
            </template>
          </div>
          <div class="Main_FilterHeaderLeftRight">
            <button
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonBig"
              @click="eventFindRqSaversInit()">{{ $t("m_findRqSavers") }}</button>
          </div>
        </div>
      </template>
    </BaseFilterDialog>

    <BaseDialog
      :active="tuneDialogActive"
      :transparent="false"
      :class="mode !== 'compare' ? `BaseDialog_RacePos${tuneDialogCarIndex}` : ''"
      max-width="420px"
      min-width="240px"
      @close="closeTune()">
      <div class="Main_TuneDialog ">
        <div v-if="Vue.utils.R_MedalsLoaded && tuneDialogCarRid && Vue.all_carsObj[tuneDialogCarRid].R_Medals_score !== undefined" class="Main_ShortCutBox">
          <button class="D_Button Main_ShortCutBoxButton" @click="openCarFullDetail(tuneDialogCarConfig)">
            <img
              src="/assets/fire100.png"
              class="Main_ShortCutBoxFire"
            />
            <div class="Main_ShortCutBoxValue">{{ Vue.all_carsObj[tuneDialogCarRid].prize && Vue.all_carsObj[tuneDialogCarRid].R_Medals_score === 0 ? '?' : Vue.all_carsObj[tuneDialogCarRid].R_Medals_score }}</div>
            
          </button>
        </div>

        <div v-if="tuneDialogActive" class="Row_DialogLayout">
          <div
            v-if="mode !== 'events' && mode !== 'clubs'"
            class="Row_OrderBox">
            <div class="Row_OrderBoxLayout">
              <button
                v-if="mode === 'compare' && tuneDialogCarIndex > -1"
                :disabled="tuneDialogCarIndex === 0"
                class="D_Button Row_DialogButtonTune"
                @click="newIndex({ current: tuneDialogCarIndex, new: tuneDialogCarIndex-1 }, true)">
                <i class="ticon-arrow_left_3 Row_ConfigIcon Row_OrderIcon" aria-hidden="true"/>
              </button>
              <button
                v-if="mode === 'compare' && tuneDialogCarIndex > -1"
                :disabled="tuneDialogCarIndex >= carDetailsList.length - 1"
                class="D_Button Row_DialogButtonTune"
                @click="newIndex({ current: tuneDialogCarIndex, new: tuneDialogCarIndex+1 }, true)">
                <i class="ticon-arrow_right_3 Row_ConfigIcon Row_OrderIcon" aria-hidden="true"/>
              </button>
              <button
                :disabled="((needSave && !isRoundEmptyForUser) && (!tuneDialogisOppo || !user || !user.mod)) || (tuneDialogisOppo && (!user || (user && !user.mod && !isRoundEmptyForUser) || (user.mod && !isRoundModAllowedEdit)))"
                class="D_Button Row_DialogButtonTune Row_DialogButtonClose"
                @click="deleteCar(tuneDialogCarIndex)">
                <i class="ticon-trash Row_ConfigIconTrash" aria-hidden="true"/>
              </button>
            </div>
          </div>
          <div v-if="!this.tuneDialogisOppo" class="Row_DialogHeader">
            <button
              v-for="item in tuneDialogTunes"
              :class="{
                Row_DialogButtonTuneActive: tuneDialogCarConfig.selectedTune === item,
                Row_DialogButtonTuneWin: tuneDialogTuneWins.includes(item),
                Row_DialogButtonTuneLose: tuneDialogTuneLose.includes(item)
              }"
              class="D_Button Row_DialogButtonTune Row_DialogButtonTuneRelative"
              @click="changeTuneCar(tuneDialogCarConfig, item)">
              {{ item }}
              <div v-if="Vue.all_carsObj[tuneDialogCarRid].R_Medals_scorePerc?.[item] !== undefined" class="D_ButtonNoteTune">{{ Vue.all_carsObj[tuneDialogCarRid].R_Medals_scorePerc?.[item] }}</div>
            </button>
            <button
              v-if="whatTier && whatTier <= 2 && $store.state.showCustomTunes"
              class="D_Button Row_DialogButtonTune"
              @click="chooseCustomTune(tuneDialogCarConfig)">
              <i class="ticon-plus_1" style="font-size: 18px;" aria-hidden="true"/>
            </button>
          </div>
          <div v-if="
            !tuneDialogisOppo && 
            (
              Vue.all_carsObj[tuneDialogCarRid].class === 'S' ||
              Vue.all_carsObj[tuneDialogCarRid].class === 'A' || 
              Vue.all_carsObj[tuneDialogCarRid].class === 'B'
            )
          " class="Row_DialogHeader">
            <button
              v-for="item in Vue.extraTunes"
              :class="{
                Row_DialogButtonTuneActive: tuneDialogCarConfig.selectedTune === item,
                Row_DialogButtonTuneWin: tuneDialogTuneWins.includes(item),
                Row_DialogButtonTuneLose: tuneDialogTuneLose.includes(item)
              }"
              class="D_Button Row_DialogButtonTune Row_DialogButtonTuneRelative"
              @click="changeTuneCar(tuneDialogCarConfig, item)">
              {{ item }}
              <!-- <div v-if="tunesCount[item]" class="D_ButtonNote">{{ tunesCount[item] }}</div> -->
            </button>
          </div>
          <div class="Row_DialogBody Space_TopPlus">
            <div class="Row_DialogCard">
              <div class="Row_DialogCardLeft">
                <BaseCard
                  :car="Vue.all_carsObj[tuneDialogCarRid]"
                  :selectedTune="tuneDialogCarConfig.selectedTune"
                  :isDialogBox="true"
                  :count="count"
                  :options="false" />
              </div>
              <div v-if="(tuneDialogCarConfig.selectedTune && !tuneDialogCarConfig.selectedTune.includes('Other')) && tuneDialogCarConfig.selectedTune !== '000'" class="Row_DialogCardRight">
                <BaseText
                  :value="Vue.resolveStat(tuneDialogCarRid, 'topSpeed', tuneDialogCarConfig.selectedTune)"
                  :disabled="true"
                  type="topSpeed"
                  :label="$t('c_topSpeed')"
                  class="Space_Bottom Row_FieldStat"
                  placeholder="-"
                  @change="changeStatCar(tuneDialogCarConfig, 'topSpeed', $event)" />
                <BaseText
                  :value="Vue.resolveStat(tuneDialogCarRid, 'acel', tuneDialogCarConfig.selectedTune)"
                  :disabled="true"
                  type="acel"
                  label="0-60mph"
                  class="Space_Bottom Row_FieldStat"
                  placeholder="-"
                  @change="changeStatCar(tuneDialogCarConfig, 'acel', $event)" />
                <BaseText
                  :value="Vue.resolveStat(tuneDialogCarRid, 'hand', tuneDialogCarConfig.selectedTune)"
                  :disabled="true"
                  type="hand"
                  :label="$t('c_handling')"
                  class="Row_FieldStat"
                  placeholder="-"
                  @change="changeStatCar(tuneDialogCarConfig, 'hand', $event)" />
              </div>
              <div v-else class="Row_DialogCardRight">
                <BaseText :value="Vue.resolveStat(tuneDialogCarRid, 'topSpeed')" :label="$t('c_topSpeed')" class="Space_Bottom Row_FieldStat" :disabled="true" />
                <BaseText :value="Vue.resolveStat(tuneDialogCarRid, 'acel')" label="0-60mph" class="Space_Bottom Row_FieldStat" :disabled="true" />
                <BaseText :value="Vue.resolveStat(tuneDialogCarRid, 'hand')" :label="$t('c_handling')" class="Row_FieldStat" :disabled="true" />
              </div>
            </div>
            <div v-if="mode === 'compare' && Vue.utils.statistics[`car_${tuneDialogCarRid}`]" class="Main_ViewsBox">
              <div class="Main_ViewsCountDialog">{{ Vue.utils.statistics[`car_${tuneDialogCarRid}`].c }} views</div>
            </div>
          </div>
          <div v-if="Vue.all_carsObj[tuneDialogCarRid].tags && Vue.all_carsObj[tuneDialogCarRid].tags.length > 0" class="Row_DialogCardTags" style="margin-top: 12px;">
            <BaseGameTag
              v-for="tag in Vue.all_carsObj[tuneDialogCarRid].tags"
              :key="tag"
              :tag="tag" />
          </div>
          <div class="Row_DialogCardDual Space_TopPlus">
            <BaseCarStats :car="Vue.all_carsObj[tuneDialogCarRid]" @mraChanged="carDetailsList.map(x => {
              if (x.rid === tuneDialogCarRid) {
                Vue.set(x, 'mra', $event);
              }
            })" />
          </div>

          <!-- <div v-if="tuneDialogCar.users" class="Row_DialogReviewsBox Space_TopPlus">
            <div class="Row_DialogCardStat">
              <div class="Row_DialogCardStatLabel">{{ $t("m_contributors") }}</div>
              <div class="Row_DialogCardStatValue" style="font-size: 0.9em;">
                <template
                  v-for="(username, i) in tuneDialogCar.users">
                  <template v-if="i > 0">, </template>
                  <span :class="`Main_UserT${Vue.utils.highlightsUsers[username]}`">{{ username }}</span>
                </template>
              </div>
            </div>
          </div> -->

        </div>

      </div>
    </BaseDialog>
    <BaseDialog
      :active="customTuneDialogActive"
      :transparent="false"
      max-width="420px"
      min-width="240px"
      @close="closeCustomTuneDialog()">
      <div class="Main_TuneDialog">
        <BaseText
          v-model="customTuneDialogTune"
          class="BaseText_Big"
          iid="Main_CustomTuneInput"
          type="tune"
          :label="$t('c_tune')"
          placeholder="e.g. 798 or 112" />
      </div>
    </BaseDialog>
    <BaseDialog
      :active="shareDialog"
      :transparent="false"
      max-width="420px"
      min-width="240px"
      @close="shareDialog = false;">
      <div class="Main_ShareDialog">
        <div class="Main_OptionsDual" style="margin-top: 0;">
          <div class="Main_">
            <div class="Main_DialogTitle">{{ $t("m_image") }}</div>
            <div class="Main_ShareDownloadBox">
              <button
                :disabled="pngLoading"
                style="font-size: 16px;"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="sharePrint()">
                <i class="ticon-download D_ButtonIcon" aria-hidden="true"/>
                <span>{{ pngLabel }}</span>
              </button>
            </div>
          </div>
          <div v-if="user && currentTracks.length > 0 && carDetailsList.length > 1 && mode === 'compare'" class="Main_">
            <div class="Main_DialogTitle">{{ $t("m_library") }}</div>
            <div class="Main_ShareDownloadBox">
              <button
                style="font-size: 16px;"
                class="D_Button D_ButtonDark D_ButtonDark2"
                @click="openSaveToGalleryDialog()">
                <i class="ticon-dash D_ButtonIcon" aria-hidden="true"/>
                <span>{{ $t("m_addLibrary") }}</span>
              </button>
            </div>
          </div>
        </div>
        <div class="Main_DialogTitle">{{ $t("m_sharableLink") }}</div>
        <div class="Main_ShareLinkBox">
          <textarea
            v-model="shareUrl"
            id="shareLinkField"
            rows="6"
            class="Main_ShareLinkInput data-hj-allow"
            readonly="readonly" />
          <button
            :class="{ D_Button_Correct: copyUrlSucess }"
            :disabled="copyUrlSucess"
            style="font-size: 16px;"
            class="D_Button D_ButtonDark D_ButtonDark2"
            @click="copyUrl()">{{ $tc("m_copy") }}</button>
        </div>
        <template v-if="mode === 'compare'">
          <div class="Main_DialogTitle">{{ $t("m_listCars") }}</div>
          <div class="Main_ShareLinkBox">
            <textarea
              v-model="shareListCars"
              id="shareListField"
              rows="6"
              class="Main_ShareLinkInput data-hj-allow"
              readonly="readonly" />
            <button
              :class="{ D_Button_Correct: copyListSucess }"
              :disabled="copyListSucess"
              style="font-size: 16px;"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="copyList()">{{ $tc("m_copy") }}</button>
          </div>
        </template>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="saveToGalleryDialog"
      :transparent="false"
      max-width="340px"
      min-width="240px"
      @close="closeSaveToGalleryDialog()">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="saveToGalleryModel.name"
            class="BaseText_Big"
            iid="Main_SaveGalleryName"
            type="normal"
            :label="$t('m_title')"
            placeholder="" />
        </div>
        <div class="Main_SaveGalleryBox">
          <div class="Main_OptionsLabel">{{ $t("m_type") }}</div>
          <div class="Main_FilterChipsFlex" style="justify-content: flex-start;">
            <template v-for="(item, ix) in saveToGalleryModel.types">
              <BaseChip
                v-model="saveToGalleryModel.type"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                required="true"
                :value="item" />
            </template>
          </div>
        </div>

        <div v-if="saveToGalleryModel.class.length < 4" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_class"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_class", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.class.join(", ") }}</div>
          </div>
        </div>

        <div class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_rq"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">RQ</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.minrq }} ~ {{ saveToGalleryModel.maxrq }}</div>
          </div>
        </div>
        <div class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_year"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_year", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.minyear }} ~ {{ saveToGalleryModel.maxyear }}</div>
          </div>
        </div>

        <div v-if="saveToGalleryModel.tyre.length < 4" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_tyre"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_tyre", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.tyre.join(", ") }}</div>
          </div>
        </div>
        <div v-if="saveToGalleryModel.drive.length < 3" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_drive"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_drive", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.drive.join(", ") }}</div>
          </div>
        </div>
        <div v-if="saveToGalleryModel.clearance.length < 3" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_clearance"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_clearance", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.clearance.join(", ") }}</div>
          </div>
        </div>

        <div v-if="saveToGalleryModel.country.length < 4" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_country"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_country", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.country.join(", ") }}</div>
          </div>
        </div>
        <div v-if="saveToGalleryModel.tag.length > 0" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_tag"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_tag", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.tag.join(", ") }}</div>
          </div>
        </div>
        <div v-if="saveToGalleryModel.brand.length < 4" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox
              v-model="saveToGalleryModel.save_brand"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $tc("c_brand", 2) }}</div>
            <div class="Main_SaveGalleryCheckRightValue">{{ saveToGalleryModel.brand.join(", ") }}</div>
          </div>
        </div>

        <div class="Main_SaveGalleryGuide">
          <span v-if="user && !user.mod">{{ $t("p_templateWarning") }} </span>
          <span>{{ $t("m_checkOut") }} </span>
          <a
            href="/templateguide"
            class="D_Link D_LinkUnder"
            target="_blank">{{ $t("m_templateGuide") }}</a>
        </div>

        <button
          :class="{ D_Button_Loading: saveToGalleryLoading, D_Button_Error: saveToGalleryError }"
          :disabled="saveToGalleryLoading || saveToGalleryError"
          class="D_Button Main_SaveAllButton"
          @click="saveToGallery()">{{ user && user.mod ? $t("m_saveToLibrary") : $t("m_submitReview") }}</button>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="optionsDialogComputed"
      :transparent="false"
      max-width="500px"
      @close="updateOptions()">
      <div class="Main_OptionsDialog">
        <!-- <div class="Main_SectionSelectorLayout">
          <div class="Main_SectionSelectorBox">
            <button
              :class="{ D_ButtonChangeModeDisabled: mode === 'compare' }"
              :disabled="mode === 'compare' || cgLoadingAny || cgNeedSave || eventLoadingAny || eventNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonChangeMode"
              @click="changeMode('compare')">
              {{ $t("m_home") }}
            </button>
            <button
              :class="{ D_ButtonChangeModeDisabled: mode === 'challenges' }"
              :disabled="mode === 'challenges' || needSave || eventLoadingAny || eventNeedSave || clubLoadingAny || clubTrackNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonChangeMode"
              @click="changeMode('challenges')">
              {{ $t("m_challenges") }}
            </button>
            <button
              :class="{ D_ButtonChangeModeDisabled: mode === 'events' }"
              :disabled="mode === 'events' || needSave || cgLoadingAny || cgNeedSave || clubLoadingAny || clubTrackNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonChangeMode"
              @click="changeMode('events')">
              {{ $t("m_events") }}
            </button>
            <button
              :class="{ D_ButtonChangeModeDisabled: mode === 'clubs' }"
              :disabled="mode === 'clubs' || needSave || cgLoadingAny || cgNeedSave || eventLoadingAny || eventNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonChangeMode"
              @click="changeMode('clubs')">
              {{ $t("m_clubs") }}
            </button>
          </div>
        </div> -->
        <div v-if="!needSave && mode === 'compare'" class="Main_OptionsItem" style="margin-top: 5px;">
          <div class="Main_OptionsLabel MainClearLabelBox">
            <span>{{ $t("m_trackset") }}</span>
            <div class="Main_ClearButtonsBox">
              <button
                class="D_Button Main_OptionsButton Main_OptionsButtonClear"
                @click="clearAllTracks()">{{ $t("m_clear") }}</button>
              <button
                class="D_Button Main_OptionsButton Main_OptionsButtonClear"
                @click="clearAllCars()">{{ $t("m_clearCars") }}</button>
            </div>
          </div>
          <div class="Main_OptionsTrackset">
            <div
              v-for="(item, index) in tracksButtons"
              class="Main_CustomTrackLayout" :key="item.id">
              <BaseExpandDiv :active="!!item[optionsTrackset]">
                <div class="Main_CustomTrackItem">
                  <div class="Main_CustomTrackLeft">
                    <div class="Main_CustomTrackName">
                      {{ $t(item.dict) + (item.suffix ? item.suffix : "") }}
                      <i v-if="item.bump" class="tdicon-clearance Row_TdIconPerk" aria-hidden="true">
                        <span class="path1"/>
                        <span class="path2"/>
                        <span class="path3"/>
                      </i>
                    </div>
                    
                  </div>
                  <div class="Main_CustomTrackRight" @click="clickTracksetHandle($event, item[optionsTrackset])">
                    <BaseTrackType
                      :circuit="item[optionsTrackset] || []"
                      :isTrackSet="true"
                    />
                  </div>
                </div>
              </BaseExpandDiv>
            </div>
            <div class="Main_OptionsTracksetBox">
              <div class="Main_OptionsTrackset_Left">
                <button
                  v-for="item in tracksButtonsCats"
                  :class="{ D_ButtonActive: optionsTrackset === item }"
                  class="D_Button Main_OptionsButton Main_OptionsTracksetMore"
                  @click="optionsTracksetChange(item)">
                  {{ $t(`m_${item}`) }}
                </button>
              </div>
              <button
                class="D_Button Main_OptionsButton Main_OptionsTracksetMore"
                style="min-width: 110px;"
                @click="openDialogTrackSearch()">
                {{ $t("m_more3dot") }}
              </button>
            </div>
          </div>
        </div>
        <div v-else-if="!!user && needSave && mode === 'compare'" class="Main_OptionsSaveData">
          <button
            :class="{ D_Button_Loading: saveLoading }"
            class="D_Button Main_SaveAllButton"
            @click="saveAll()">{{ $t("m_save") }}</button>
        </div>
        <div v-if="mode === 'compare'" class="Main_OptionsDual">
          <div class="Main_OptionsItem">
            <div class="Main_OptionsLabel">{{ $t("m_display") }}</div>
            <div class="Main_OptionsButtons">
              <button :class="{ D_ButtonActive: !inverted && !compact }" class="D_Button Main_OptionsButton" @click="display('horizontal')">
                <i class="ticon-list Main_OptionsIcon" aria-hidden="true"/>
              </button>
              <button :class="{ D_ButtonActive: !inverted && compact }" class="D_Button Main_OptionsButton" @click="display('horizontal2')">
                <i class="ticon-list Main_OptionsIcon" style="transform: scaleX(0.5);" aria-hidden="true"/>
              </button>
              <button :class="{ D_ButtonActive: inverted }" class="D_Button Main_OptionsButton" @click="display('vertical')">
                <i class="ticon-list Main_OptionsIcon" style="transform: rotate(90deg)" aria-hidden="true"/>
              </button>
            </div>
          </div>
          <div class="Main_OptionsItem">
            <div class="Main_OptionsLabel">{{ $t("m_colors") }}</div>
            <div class="Main_OptionsButtons">
              <button :class="{ D_ButtonActive: !fullColors }" class="D_Button Main_OptionsButton" @click="colorsChange('medals')">
                <div class="Main_cIconBox">
                  <div class="Main_cBall"></div>
                  <div class="Main_cBall"></div>
                  <div class="Main_cBall"></div>
                </div>
              </button>
              <button :class="{ D_ButtonActive: fullColors }" class="D_Button Main_OptionsButton" @click="colorsChange('full')">
                <div class="Main_cIconBox Main_cIconGradient" />
              </button>
            </div>
          </div>
        </div>
        <div v-if="mode === 'compare'" class="Main_OptionsMemory">
          <div class="Main_MemoryLeft">
            <div class="Main_MemoryLine">
              <span class="Main_MemoryLabel">{{ memory.find(x => x !== null ) ? $t("m_load") : $t("m_memory") }}</span>
              <button
                v-for="(m, index) in memory"
                v-if="index < 9"
                :disabled="m === null"
                class="D_Button Main_OptionsButton"
                @click="loadMemory(index, $event)">
                <span>{{ index+1 }}</span>
              </button>
            </div>
            <div class="Main_MemoryLine">
              <span class="Main_MemoryLabel">{{ $t("m_save") }}</span>
              <button
                v-for="(m, index) in memory"
                v-if="index < 9"
                class="D_Button Main_OptionsButton Main_MemorySave"
                @click="saveMemory(index, $event)">
                <span style="pointer-events: none;">{{ index+1 }}</span>
              </button>
            </div>
          </div>
          <div class="Main_MemoryRight" style="margin-right: -15px;">
            <button
              class="D_Button Main_MemorySave"
              @click="openMemoryDialog()">
              <i class="ticon-internal" style="font-size: 22px;" aria-hidden="true"/>
            </button>
          </div>
        </div>
        <div v-if="!needSave && mode === 'compare'" class="Main_OptionsMain">
          <div class="D_Center Main_OptionsFooterButtons">
            <button
              class="D_Button Main_OptionsButton"
              @click="openLibraryDialog()">
              <i class="ticon-dash D_ButtonIcon" style="font-size: 22px;" aria-hidden="true"/>
              <span>{{ $t("m_library") }}</span>
            </button>
            <button
              class="D_Button Main_OptionsButton D_ButtonTier4"
              @click="openKingOfDialog()">
              <i class="ticon-crown D_ButtonIcon" style="font-size: 22px;" aria-hidden="true"/>
              <span>{{ $t("m_bestOf") }}</span>
            </button>
            <BaseSwitch v-if="user && user.mod" v-model="editMode" :label="$t('m_edit')" :horizontal="true" />
          </div>
        </div>
      </div>
    </BaseDialog>
    
    <BaseDialog
      :active="campaignDialog"
      :transparent="false"
      :lazy="true"
      max-width="600px"
      min-width="240px"
      @close="campaignDialog = false;">
      <div style="Main_CampaignBox">
        <div v-for="city in smartCampaign" class="Main_CampaignItem">
          <div class="Main_CampaignName">{{ `${city.name} ${city.imatch+1}` }}</div>
          <div class="Main_CampaignMatch">
            <div
              v-for="track in campaign[city.icity].matches[city.imatch].trackset"
              :class="{ Main_CampaignRaceOff: !city.includes.includes(track) }"
              class="Main_CampaignRace">
              <div class="Main_CampaignTrackName">{{ $t('t_'+(tracksRepo.find(x => x.id === track.substr(0, track.length-4)) || {}).id || "").replace("Z50","") }}</div>
              <div class="Main_CampaignTrackCond">
                <BaseTypeName :type="track.substr(track.length-2)" :showDry="false" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="confirmDelete.dialog"
      :transparent="false"
      :lazy="true"
      zindex="101"
      max-width="420px"
      min-width="240px"
      @close="confirmDelete.dialog = false;">
      <div style="Main_DialogConfirm">
        <div class="Main_DialogMessage">{{ confirmDelete.msg }}</div>
        <div class="Main_DialogBottom">
          <button
            class="D_Button Main_OptionsButton"
            @click="confirmDelete.dialog = false;">
            <span>{{ $t("m_cancel") }}</span>
          </button>
          <button
            :class="`${ confirmDelete.loading ? 'D_Button_Loading ' : '' }`+
                    `${ confirmDelete.classe }`"
            :disabled="confirmDelete.loading"
            class="D_Button Main_OptionsButton"
            @click="confirmDelete.action">
            <span>{{ confirmDelete.actionLabel }}</span>
          </button>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgSeletorDialog"
      :transparent="true"
      :lazy="true"
      max-width="460px"
      min-width="240px"
      class="Cg_SelectorDialog Cg_SelectorDialogListScroll1"
      @close="cgSeletorDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_challenges") }}</div>
          <div v-if="user && user.mod" class="Cg_SelectorDialogRight">
            <button
              v-if="cgCatsConfig && cgCatsNeedSave"
              :class="{ D_Button_Loading: cgCatsSaving }"
              class="D_Button D_ButtonDark D_ButtonDarkSave"
              @click="cgSaveCats()">
              <i class="ticon-correct_2" aria-hidden="true"/>
            </button>
            <button
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="toggleCgCatsConfig()">
              <i class="ticon-gear" aria-hidden="true"/>
            </button>
            <button
              :disabled="cgCatsConfig"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="cgOpenNewCg()">
              <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
              <span>{{ $t("m_new") }}</span>
            </button>
          </div>
        </div>
        <div v-if="!cgCatsConfig" class="Main_SearchMid Cg_SelectorDialogMid">
          <template v-for="item in cgList">
            <BaseEventName
              v-if="(cgPermanentToggle && item.index > 90) || (cgLongToggle && item.index > 40 && item.index < 90) || item.index < 30"
              :item="item"
              :maxLength="42"
              style="min-height: 38px;"
              @click="loadChallengeFull(item.date, undefined, $event)"
              @longTouch="loadChallengeFull(item.date, undefined, { shiftKey: true, ctrlKey: true })" />
          </template>
          <div class="Main_CgListDividerLayout">
            <!-- <BaseSwitch v-model="cgLongToggle" name="cgLongToggle" :label="$t('m_longTerm')" :horizontal="true" @click="afterTogglePermanents('.Cg_SelectorDialogListScroll1 .Cg_SelectorDialogMid')" /> -->
            <BaseSwitch v-model="cgPermanentToggle" name="cgPermanentToggle" :label="$t('m_permanents')" :horizontal="true" @click="afterTogglePermanents('.Cg_SelectorDialogListScroll1 .Cg_SelectorDialogMid')" />
          </div>
        </div>
        <div v-else class="Main_SearchMid Cg_SelectorDialogMid">
          <div
            v-for="(value, key, index) in cgCats"
            :style="`--cor: ${value.color};`"
            class="Cg_CatsItem">
            <div class="Cg_CatsIndex">{{ value.index }}</div>
            <div class="Cg_CatsOrdener">
              <button
                class="D_Button Cg_SelectTrackButton"
                @click="cgCatMoveUp(key)">
                <i class="ticon-arrow_up_3" aria-hidden="true"/>
              </button>
              <!-- <button
                class="D_Button Cg_SelectTrackButton"
                @click="">
                <i class="ticon-keyboard_arrow_down" aria-hidden="true"/>
              </button> -->
            </div>
            <div class="Cg_CatsName">{{ key }}</div>
            <div class="Cg_CatsColor">
              <BaseColorPicker :value="value.color" @change="cgSetColor(key, $event)" />
            </div>
          </div>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgRoundSelectorDialog"
      :transparent="true"
      :lazy="true"
      max-width="520px"
      min-width="240px"
      class="Cg_SelectorDialog"
      @close="cgRoundSelectorDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $tc("m_round", 2) }}</div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid">
          <button
            style="padding-left: 15px; padding-right: 15px; min-height: 40px;"
            class="Main_SearchItem"
            @click="cgChangeTab('dashboard')">
            <div class="Main_SearchItemRight Main_SearchItemDashboard">{{ $t("m_dashboard") }}</div>
            <div v-if="user && user.hasGarage" class="Main_SearchSub">
              <i class="ticon-car" style="font-size: 23px; margin: 0px 5px 0px 0px;" aria-hidden="true"/>
              <span>{{ $t("m_myGarage") }}</span>
            </div>
          </button>
          <template v-for="(item, index) in cg.rounds">
            <button
              style="padding-left: 15px; padding-right: 15px;"
              class="Main_SearchItem"
              @click="loadCgRound(cg.date, index)">
              <div class="Main_SearchItemRight">{{ $tc("m_round", 1) }} {{ index+1+cgCurrentRoundSum }}</div>
              <div v-if="item.lastAnalyze" class="Main_RoundDone">
                <i class="ticon-star Main_RoundDoneIcon" aria-hidden="true"/>
              </div>
              <div v-else-if="item.toApprove && item.toApprove.length > 0" class="Main_RoundDone">
                <i class="ticon-star Main_RoundDoneIcon" style="color: unset;" aria-hidden="true"/>
              </div>
              <div v-else-if="item.preDoneMod" class="Main_RoundDone">
                <i class="ticon-star Main_RoundDoneIcon" style="color: red;" aria-hidden="true"/>
              </div>
              <span v-if="item.creator && item.lastAnalyze" class="Main_RoundDoneCreator">
                <span class="Main_SearchResultUserBy Cg_Creator">{{ $t("m_by") }}&nbsp;</span>
                <span
                  :class="`Main_UserT${Vue.utils.highlightsUsers[item.creator]}`"
                  class="Main_SearchResultUser Cg_Creator">{{ item.creator }}</span>
              </span>
              <div v-if="item.icons" class="Main_RoundIcons">
                <i
                  v-for="icon in item.icons"
                  :class="`tdicon-${icon}`"
                  class="TdIconCond"
                  aria-hidden="true">
                  <span class="path1"/>
                  <span class="path2"/>
                  <span class="path3"/>
                  <span class="path4"/>
                </i>
              </div>
            </button>
          </template>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgNewDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="cgNewDialog = false;">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="cgNewModel.name"
            class="BaseText_Big"
            iid="Cg_NewCgName"
            type="normal"
            :label="$t('m_challengeName')"
            placeholder=""
            @paste="createNewCgByJson($event)"
          />
        </div>
        <BaseText
          v-model="cgNewModel.numberRounds"
          type="integer"
          :label="$t('m_numberRounds')"
          style="max-width: 160px;"
          placeholder="" />
        

        <button
          :class="{ D_Button_Loading: cgNewLoading, D_Button_Error: cgNewError }"
          :disabled="cgNewLoading || cgNewError || cgNewModel.numberRounds < 1 || !cgNewModel.name"
          style="margin-top: 20px;"
          class="D_Button Main_SaveAllButton"
          @click="saveNewChallenge()">{{ $t("m_createNewCg") }}</button>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgRqEditDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="cgCloseRqEdit()">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="cgRqEditModel"
            class="BaseText_Big"
            iid="Cg_EditRq"
            type="integer"
            :label="$t('m_rqLimit')"
            placeholder="" />
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgPointsEditDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="cgClosePointsEdit()">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="cgPointsEditModel"
            class="BaseText_Big"
            iid="Cg_EditPoints"
            type="integer"
            :label="$t('m_points')"
            placeholder="" />
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="eventSelectorDialog"
      :transparent="true"
      :lazy="true"
      max-width="500px"
      min-width="240px"
      class="Cg_SelectorDialog"
      @close="eventSelectorDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_events") }}</div>
          <div v-if="user && user.mod" class="Cg_SelectorDialogRight">
            <button
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="eventOpenNewEvent()">
              <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
              <span>{{ $t("m_new") }}</span>
            </button>
          </div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid">
          <template v-if="eventParsedList && eventParsedList.length > 0">
            <template v-for="item in eventParsedList">
              <BaseEventName
                :item="item"
                contentClass="BaseEventName_Events"
                @click="eventPreviewParsed(item)" />
            </template>
            <div class="Main_EventListDividir">
              <i class="ticon-line" aria-hidden="true"/>
            </div>
          </template>
          <template v-for="item in eventList">
            <BaseEventName
              :item="item"
              contentClass="BaseEventName_Events"
              @click="loadEventFull(item.date, $event)"
              @longTouch="loadEventFull(item.date, { shiftKey: true, ctrlKey: true })"
              @needRefresh="eventRefreshDebounce()" />
          </template>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="eventNewDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="eventNewDialog = false;">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="eventNewName"
            class="BaseText_Big"
            iid="Cg_NewEventName"
            type="normal"
            :label="$t('m_eventName')"
            placeholder=""
            @paste="eventNamePaste($event)" />
        </div>
        <div v-if="user && user.mod && whatTier && whatTier <= 3" class="Main_SaveGalleryBoxCheck">
          <div class="Main_SaveGalleryCheckLeft">
            <BaseCheckBox v-model="eventNewIsHidden"/>
          </div>
          <div class="Main_SaveGalleryCheckRight">
            <div class="Main_OptionsLabel">{{ $t("m_hidden") }}</div>
          </div>
        </div>
              
        <button
          :class="{ D_Button_Loading: eventNewLoading, D_Button_Error: eventNewError }"
          :disabled="eventNewLoading || eventNewError || !eventNewName"
          style="margin-top: 20px;"
          class="D_Button Main_SaveAllButton"
          @click="saveNewEvent()">{{ $t("m_createNewEvent") }}</button>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="memoryRenameDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="renameMemoryDialogClose()">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="memoryRenameNewName"
            class="BaseText_Big"
            iid="Memory_Name"
            type="normal"
            :label="$t('c_name')"
            placeholder=""
            @enter="renameMemoryDialogClose()" />
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="eventRqEditDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="eventCloseRqEdit()">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="eventRqEditModel"
            class="BaseText_Big"
            iid="Event_EditRq"
            type="integer"
            :label="$t('m_rqLimit')"
            placeholder="" />
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="announcementDialog"
      :transparent="false"
      :disableScroll="true"
      :lazy="true"
      max-width="400px"
      @close="announcementDialog = false;">
      <div class="Main_AnnouncementLayout">
        <div class="Main_AnnouncementLogo">
          <BaseLogoSpining />
        </div>
        <div class="Main_AnnouncementBox">
          <div class="Main_AnnouncementTitle">Contest #13</div>
          <div class="Main_AnnouncementSubTitle">Midnight Racers</div>
          <div class="Main_AnnouncementItem">Prizes:</div>
          <div style="display: flex;justify-content: center;text-align: left;margin: 13px 0px 23px 0px;margin-right: -2px;">
            <div>
              <!-- <div class="Main_AnnouncementItem">• Up to <BaseIconSvg type="gold" :useMargin="false" style="width: 1.3em;display: inline-flex;vertical-align: bottom;" /> 2500 in-game</div> -->
              <div class="Main_AnnouncementItem">• 1 month of TDR premium</div>
              <div class="Main_AnnouncementItem">• 🥇 Medal aside of your name</div>
            </div>
          </div>
          <div class="Main_AnnouncementMaybe">9th June ~ 24th June</div>

          <BaseDiscordButton link="https://discord.com/channels/1008569974094311544/1104184336158302259" style="margin-top: 20px;" />
        </div>
      </div>
    </BaseDialog>
    
    <BaseDialog
      :active="eventCompDialog"
      :transparent="false"
      :disableScroll="true"
      :lazy="true"
      max-width="440px"
      @close="eventEditCompClose()">
      <div v-if="eventComp && eventCompIndex !== null" class="Main_AdvancedDialogBox" style="gap: 15px;">
        <div class="Main_DialogTitle">{{ $t("m_race") }} {{ eventCompIndex+1 }}</div>
        <div class="Main_DialogChipBox">
          <div class="Main_OptionsLabel">{{ $t("m_meta") }}</div>
          <div class="Main_FilterChipsFlex" style="justify-content: flex-start;">
            <template v-for="(item, ix) in eventCompTypes.metas">
              <BaseChip
                v-model="eventComp[eventCompIndex].meta"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                :label="$t(`c_${item.toLowerCase()}`)"
                :value="item" />
            </template>
          </div>
        </div>
        <div class="Main_DialogChipBox">
          <div class="Main_OptionsLabel">{{ $tc("c_tyre", 2) }}</div>
          <div class="Main_FilterChipsFlex" style="justify-content: flex-start;">
            <template v-for="(item, ix) in eventCompTypes.tyres">
              <BaseChip
                v-model="eventComp[eventCompIndex].tyres"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                :label="$t(`c_${item.toLowerCase()}`)"
                :value="item" />
            </template>
          </div>
        </div>
        <div class="Main_DialogChipBox">
          <div class="Main_OptionsLabel">{{ $tc("c_drive", 2) }}</div>
          <div class="Main_FilterChipsFlex" style="justify-content: flex-start;">
            <template v-for="(item, ix) in eventCompTypes.drives">
              <BaseChip
                v-model="eventComp[eventCompIndex].drives"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                :value="item" />
            </template>
          </div>
        </div>
        <div class="Main_DialogChipBox">
          <div class="Main_OptionsLabel">{{ $tc("c_clearance", 2) }}</div>
          <div class="Main_FilterChipsFlex" style="justify-content: flex-start;">
            <template v-for="(item, ix) in eventCompTypes.clearances">
              <BaseChip
                v-model="eventComp[eventCompIndex].clearance"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                :label="$t(`c_${item.toLowerCase()}`)"
                :value="item" />
            </template>
          </div>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="clubTracksetDialog"
      :transparent="true"
      :lazy="true"
      max-width="460px"
      min-width="240px"
      @close="clubTracksetDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_tracksets") }} • {{ clubDaySelected }}</div>
          <div v-if="user && user.mod" class="Cg_SelectorDialogRight">
            <button
              :disabled="clubTrackNeedSave || clubDayNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="clubOpenNewTrackset()">
              <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
              <span>{{ $t("m_new") }}</span>
            </button>
          </div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid">
          <template v-for="item in clubTracksGroups">
            <BaseButtonTouch
              style="padding-left: 15px; padding-right: 15px;"
              class="Main_SearchItem"
              @click="clubTracksetSelectorClick(item.date, $event)"
              @longTouch="clubTracksetSelectorClick(item.date, { shiftKey: true, ctrlKey: true })">
              <BaseCheckBox :value="clubTracksGroupsActive.find(x => x.date === item.date)" style="margin-right: 10px"/>
              <div class="Main_SearchItemRight Main_SearchItemList">
                <span>{{ item.name }}</span>
                <template v-if="item.icons && item.icons.length > 0">
                  <span v-for="icon in item.icons">
                    <i
                      :class="`tdicon-${icon}`"
                      class="TdIconCond"
                      aria-hidden="true">
                      <span class="path1"/>
                      <span class="path2"/>
                      <span class="path3"/>
                      <span class="path4"/>
                    </i>
                  </span>
                </template>
                
              </div>
            </BaseButtonTouch>
          </template>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="clubReqsDialog"
      :transparent="true"
      :lazy="true"
      max-width="460px"
      min-width="240px"
      @close="clubReqsDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_reqs") }} • {{ clubDaySelected }}</div>
          <div v-if="user && user.mod" class="Cg_SelectorDialogRight">
            <button
              :disabled="clubTrackNeedSave || clubDayNeedSave"
              class="D_Button D_ButtonDark D_ButtonDark2"
              @click="clubOpenNewReqs()">
              <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
              <span>{{ $t("m_new") }}</span>
            </button>
          </div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid">
          <template v-for="item in clubReqGroups">
            <BaseButtonTouch
              style="padding-left: 15px;"
              class="Main_SearchItem"
              @click="clubReqsSelectorClick(item.date, $event)"
              @longTouch="clubReqsSelectorClick(item.date, { shiftKey: true, ctrlKey: true })">
              <BaseCheckBox :value="clubReqGroupsActive.find(x => x.date === item.date)" style="margin-right: 10px"/>
              <div class="Main_SearchItemRight">{{ item.name }}</div>
            </BaseButtonTouch>
          </template>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="clubNewTracksetDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="clubNewTracksetDialog = false;">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="clubNewTracksetName"
            class="BaseText_Big"
            iid="Club_NewTracksetName"
            type="normal"
            :label="$t('m_tracksetName')"
            placeholder="" />
        </div>              
        <button
          :class="{ D_Button_Loading: clubNewTracksetLoading, D_Button_Error: clubNewTracksetError }"
          :disabled="clubNewTracksetLoading || clubNewTracksetError || !clubNewTracksetName"
          style="margin-top: 20px;"
          class="D_Button Main_SaveAllButton"
          @click="clubSaveNewTrackset()">{{ $t("m_createNewTrackset") }}</button>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="clubNewReqsDialog"
      :transparent="false"
      :lazy="true"
      max-width="340px"
      min-width="240px"
      @close="clubNewReqsDialog = false;">
      <div class="Main_SaveGalleryDialog">
        <div class="Main_SaveGalleryBox">
          <BaseText
            v-model="clubNewReqsName"
            class="BaseText_Big"
            iid="Club_NewReqsName"
            type="normal"
            :label="$t('m_reqsName')"
            placeholder="" />
        </div>              
        <button
          :class="{ D_Button_Loading: clubNewReqsLoading, D_Button_Error: clubNewReqsError }"
          :disabled="clubNewReqsLoading || clubNewReqsError || !clubNewReqsName"
          style="margin-top: 20px;"
          class="D_Button Main_SaveAllButton"
          @click="clubSaveNewReqs()">{{ $t("m_createNewReqs") }}</button>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="clubDayConfigDialog"
      :transparent="true"
      :lazy="true"
      max-width="460px"
      min-width="240px"
      @close="clubDayConfigDialog = false;">
      <div style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $t("m_daySelector") }}</div>
          <div v-if="user && user.mod && (!clubDays[clubServerDateISO] || user.username === 'TiagoXavi')" class="Cg_SelectorDialogRight">
            <button
              class="D_Button D_ButtonDark D_ButtonDark2"
              :class="{ D_Button_Loading: clubLoadingAny }"
              :disabled="clubLoadingAny"
              @click="clubNewDayConfig(clubServerNextDateAvailableISO)">
              <i class="ticon-plus_2 D_ButtonIcon" aria-hidden="true"/>
              <span>{{ clubServerNextDateAvailableISO }}</span>
            </button>
          </div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid">

          <RecycleScroller
            :items="clubArrayClubDays"
            :item-size="38"
            :buffer="800"
            key-field="date"
            key="daySelector"
            listClass=""
            itemClass=""
            class="Main_DarkScroll"
            page-mode>
            <template v-slot="{ item, index, active }">
              <BaseEventName
                :item="item"
                :class="{ Clubs_DaySelectorActive: item.date === clubDaySelected }"
                :customName="`${item.date}${item.date === clubServerDateISO ? ` (${$t('m_current')})` : ''}`"
                @click="clubsLoadDay(item.date, $event)"
                @longTouch="clubsLoadDay(item.date, { shiftKey: true, ctrlKey: true })"
              />
            </template>
          </RecycleScroller>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgDashSolutionsDialog"
      :transparent="true"
      :lazy="true"
      :class="`BaseDialog_RacePos${cgDashSolutionsDialogRace}`"
      max-width="380px"
      min-width="240px"
      @close="cgDashSolutionsDialog = false;">
      <div v-if="cg && cg.rounds && cg.rounds['d'] && cg.rounds['d'].rounds" style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $tc("m_round", 1) }} {{ cgDashSolutionsDialogRound+1 }} - {{ $t("m_race") }} {{ cgDashSolutionsDialogRace+1 }}</div>
        </div>
        <div class="Main_SearchMid Cg_SelectorDialogMid Cg_DialogDashSolutionsList">
          <template v-for="(bankCar, ibank) in cg.rounds['d'].rounds[cgDashSolutionsDialogRound].solutions[cgDashSolutionsDialogRace]">
            <button
              :key="ibank"
              :class="
                `Cg_Points${bankCar.points} ${bankCar.originalTune ? 'Cg_DashBankIsFreePred' : ''} `+
                `${bankCar.isTimePredicted ? 'Cg_DashBankIsTimePredicted' : ''} `+
                `${bankCar.cardRecordId && cg.rounds['d'].rounds[cgDashSolutionsDialogRound].bestSolution.some(x => x.cardRecordId === bankCar.cardRecordId) ? 'Cg_DashBankSelectedAlready' : ''}`
              "
              style="min-height: 42px;"
              class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton"
              @click="cgDashSolutionClick(bankCar, cgDashSolutionsDialogRound, cgDashSolutionsDialogRace, ibank, $event);">
              <BaseCardMini
                :car="Vue.all_carsObj[bankCar.rid]"
                :tuneText="bankCar.tune"
              />
              <div v-if="bankCar.originalTune" class="Cg_BankToUpgrade" style="min-width: 40px;">
                <span class="Cg_BankToUpgradeCurrent">{{ bankCar.originalTune }}</span>
                <div class="Cg_BankToUpgradeBox">
                  <span class="Cg_BankToUpgradeFinal">{{ bankCar.tune }}</span>
                  <i class="ticon-arrow_up_3 Cg_BankToUpgradeArrow" aria-hidden="true"/>
                </div>
              </div>
              <div v-else class="Cg_BankTuneNew" style="min-width: 40px; text-align: left;">{{ bankCar.tune }}</div>
              <div class="Cg_BankResult">
                <span class="Cg_BankPoints">{{ bankCar.points }}</span>
              </div>
            </button>
          </template>
        </div>
      </div>
    </BaseDialog>
    <BaseDialog
      :active="cgDashNewDialog"
      :transparent="true"
      :lazy="true"
      :class="`BaseDialog_RacePos${cgDashSolutionsDialogRace}`"
      max-width="380px"
      min-width="240px"
      @close="cgDashNewDialog = false;">
      <div v-if="cg && cg.rounds && cg.rounds['d'] && cg.rounds['d'].rounds && cg.rounds['d'].rounds[cgDashSolutionsDialogRound]" style="Cg_SelectorDialogBox">
        <div class="Cg_SelectorDialogHeader">
          <div class="Cg_SelectorDialogTitle Main_DialogTitle">{{ $tc("m_round", 1) }} {{ cgDashSolutionsDialogRound+1 }} - {{ $t("m_race") }} {{ cgDashSolutionsDialogRace+1 }} - {{ $t("m_new") }}</div>
        </div>
        <!-- a car not in the garage: added as a garage edit with the tune of the solution -->
        <div class="Main_SearchMid Cg_SelectorDialogMid Cg_DialogDashSolutionsList">
          <template v-for="newCar in cgDashNewSolutions(cg.rounds['d'].rounds[cgDashSolutionsDialogRound], cgDashSolutionsDialogRace)">
            <button
              :key="newCar.rid"
              :class="`Cg_Points${newCar.points}`"
              style="min-height: 42px;"
              class="D_Button D_ButtonDark D_ButtonDark2 Cg_BankButton"
              @click="cgDashSolutionClick(newCar, cgDashSolutionsDialogRound, cgDashSolutionsDialogRace);">
              <BaseCardMini
                :car="Vue.all_carsObj[newCar.rid]"
                :tuneText="newCar.tune"
              />
              <div class="Cg_BankTuneNew" style="min-width: 40px; text-align: left;">{{ newCar.tune }}</div>
              <div class="Cg_BankResult">
                <span class="Cg_BankPoints">{{ newCar.points }}</span>
              </div>
            </button>
          </template>
        </div>
      </div>
    </BaseDialog>


      




  </div>
</template>

<script>
import Car from './Car.vue'
import Row from './Row.vue'
import BaseText from './BaseText.vue';
import BaseCard from './BaseCard.vue';
import Loading from './Loading.vue'
import BaseDialog from './BaseDialog.vue'
import BaseFilterDialog from './BaseFilterDialog.vue'
import BaseMemoryDialog from './BaseMemoryDialog.vue'
import BaseTypeName from './BaseTypeName.vue'
import BaseAvatar from './BaseAvatar.vue'
import BaseChip from './BaseChip.vue'
import BaseGameTag from './BaseGameTag.vue'
import BaseCheckBox from './BaseCheckBox.vue'
import BaseConfigCheckBox from './BaseConfigCheckBox.vue'
import BaseDiscordButton from './BaseDiscordButton.vue'
import BaseUserCard from './BaseUserCard.vue'
import BaseContentLoader from './BaseContentLoader.vue'
import BaseCompItem from './BaseCompItem.vue'
import BaseTrackType from './BaseTrackType.vue'
import BaseFilterDescription from './BaseFilterDescription.vue'
import BaseEventTrackbox from './BaseEventTrackbox.vue'
import BaseButtonTouch from './BaseButtonTouch.vue'
import BaseCorner from './BaseCorner.vue'
import BaseSwitch from './BaseSwitch.vue'
import BaseIconSvg from './BaseIconSvg.vue'
import BaseEventName from './BaseEventName.vue'
import campaign from '../database/campaign.json'
import tracksRepo from '../database/tracks_repo.json'
import BaseCarsTeam from './BaseCarsTeam.vue'
import BaseExpandDiv from './BaseExpandDiv.vue'
import BaseCarList from './BaseCarList.vue'
import BaseCardMini from './BaseCardMini.vue'
import BaseCarsTuneTime from './BaseCarsTuneTime.vue'
import BaseCarsPoints from './BaseCarsPoints.vue'
import BaseSelectNew from './BaseSelectNew.vue'
import BaseCarStats from './BaseCarStats.vue'
import BaseCover from './BaseCover.vue'
import BaseTimeCell from './BaseTimeCell.vue'
import BaseCarsTuneSelector from './BaseCarsTuneSelector.vue'
import BaseGarageEditCars from './BaseGarageEditCars.vue'
import garageEdits from '@/mixins/garageEdits.js';

import { tdrStore } from '@/tdrStore.js';

export default {
  name: 'Main',
  mixins: [garageEdits],
  components: {
    Car,
    Row,
    BaseDialog,
    Loading,
    BaseAvatar,
    BaseChip,
    BaseGameTag,
    BaseCheckBox,
    BaseContentLoader,
    BaseTrackType,
    BaseText,
    BaseCard,
    BaseTypeName,
    BaseFilterDescription,
    BaseDiscordButton,
    BaseLogoSpining: () => import('@/components/BaseLogoSpining.vue'),
    BaseCompItem,
    BaseConfigCheckBox,
    BaseFilterDialog,
    BaseUserCard,
    BaseEventTrackbox,
    BaseButtonTouch,
    BaseCorner,
    BaseSwitch,
    BaseIconSvg,
    BaseMemoryDialog,
    BasePrizeBoard: () => import('@/components/BasePrizeBoard.vue'),
    BaseEventName,
    BaseCarsTeam,
    BaseExpandDiv,
    BaseMonoSlider: () => import('@/components/BaseMonoSlider.vue'),
    BaseCarList,
    BaseCardMini,
    BaseCarsTuneTime,
    BaseCarsPoints,
    BaseSelectNew,
    BaseColorPicker: () => import('@/components/BaseColorPicker.vue'),
    BaseCarStats,
    BaseCover,
    BaseRewards: () => import('@/components/BaseRewards.vue'),
    BaseEventHandRanking: () => import('@/components/BaseEventHandRanking.vue'),
    BaseChallengeInfos: () => import('@/components/BaseChallengeInfos.vue'),
    BaseTimeCell,
    BaseCarsTuneSelector,
    BaseGarageEditCars
  },
  props: {
    phantomCar: {
      type: Object,
      default() {
        return {}
      }
    },
    isImport: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      T_S: tdrStore(),
      firstLoad: true,
      unsubscribe: null,
      inverted: false,
      compact: false,
      fullColors: false,
      windowWidth: 0,
      tempWindowWidth: 0,
      isMobile: false,
      isPrinting: false,
      announcementDialog: false,
      usedToMod: false,
      searchInputT: '',
      searchFilterDialog: false,
      librarySearchDialog: false,
      librarySearchDialogLoad: false,
      libraryApprove: false,
      memorySearchDialog: false,
      memorySearchDialogLoad: false,
      userloaded: false,
      Vue: Vue,
      editMode: false,

      showReviews: false,
      isReviewing: false,
      reviewUrl: {},
      isFilteringT: false,
      nextId: 0,
      countTimesPerTrack: {},
      debounceCgSaveBank: null,
      // searchLoading: false,
      searchLoadingT: false,
      searchLoadingT2: false,
      maxTrackNumber: 50,
      shareDialog: false,
      pngLoading: false,
      tuneDialogActive: false,
      tuneDialogCarRid: null,
      tuneDialogCarConfig: null, // selected tune, TCode
      tuneDialogCarIndex: null,
      tuneDialogRace: null,
      tuneDialogisOppo: false,
      tuneDialogTuneWins: [],
      tuneDialogTuneLose: [],
      customTuneDialogActive: false,
      customTuneDialogCar: null,
      customTuneDialogTune: null,
      memoryFirstTimeLoaded: false,
      optionsDialogActive: false,
      printImageDialog: false,
      lastestLoading: false,
      optionsTrackset: "expanded",
      
      currentViewport: null,
      voteLoading: false,
      successVote: false,
      saveToGalleryDialog: false,
      saveToGalleryModel: {},
      saveToGalleryLoading: false,
      saveToGalleryError: false,
      confirmDelete: {
        dialog: false,
        msg: "Confirm delete?",
        actionLabel: "Delete",
        action: null,
        loading: false,
        classe: ""
      },
      containPredictedTimes: false,
      memory: [],
      backToOptionsDialog: true,
      hoverIndex: -1,
      gameVersion: "Game v33.0",
      showPoints: false,
      pointsResolved: [],
      carHoverIndex: -1,
      cgLoading: false,
      cgCurrentRound: 0,
      cgCurrentRoundSum: 0,
      cgRoundsNumber: 1,
      cgCurrentId: null,
      cgCurrentName: null,
      cgList: [],
      cgRaceSelected: 0,
      cgAddingYouCar: false,
      cgAddingOppoCar: false,
      cgRound: {},
      cgRoundToSave: [],
      cgBankToSave: [],
      cgRoundFilterString: null,
      cgRoundFilterToSave: null,
      cgBankToSaveLoading: false,
      cgDialog: false,
      cgDialogNew: true,
      cg: {},
      cgLastKey: undefined,
      cgSaveLoading: false,
      cgRequirementsDialog: false,
      cgRequirementsDialogLoad: false,
      cgFilterDialog: false,
      cgFilterDialogLoad: false,
      cgFilterForAddCar: {},
      cgSeletorDialog: false,
      cgRoundSelectorDialog: false,
      cgNewDialog: false,
      cgNewModel: {
        name: null,
        numberRounds: 10
      },
      cgNewLoading: false,
      cgNewError: false,
      cgRqEditDialog: false,
      cgRqEditModel: null,
      cgRqEditString: null,
      cgRqNeedToSave: false,
      cgAnalyseLoading: false,
      cgIsApproving: false,
      cgApprovingIndex: 0,
      cgApprovingLength: 0,
      cgNewSubmitByMod: false,
      cgNewSubmitByModTemplate: null,
      cgLoadedAssets: [],
      cgSentForReview: false,
      cgPointsEditDialog: false,
      cgPointsEditModel: null,
      cgPointsEditString: null,
      cgPointsEditRace: null,
      cgPointsIsDraw: false,
      cgShowResetSavedHand: false,
      cgFilterForAnalyse: {},
      cgCompleteJson: "",
      cgRoundResultJson: "",
      cgRoundResultJsonErrorTxt: "",
      cgPermanentToggle: true,
      cgLongToggle: true,
      cgJsonDownloadRids: [],
      cgRidsToDownload: [],
      cgWatchDownloadCache: null,
      cgHideLosersInSolutions: false,
      cgDashUseMyGarage: false,
      cgDashShowOpponents: false,
      cgDashShowTrackset: false,
      cgDashShowOpponentsTimes: false,
      cgDashShowBestSolution: true,
      cgDashCompact: false,
      cgDashShowSolutionsCount: 6,
      cgDashSolutionsDialog: false,
      cgDashSolutionsDialogRound: 0,
      cgDashSolutionsDialogRace: 0,
      cgDashNewDialog: false,
      cgDashLoaded: false,
      cgDashRetainCars: false,
      cgDashAvoidCars: [], // rids the dashboard solvers act as if they are not in the garage
      cgReloadIndex: -1,
      cgCats: {},
      cgCatsLastSave: null,
      cgCatsConfig: false,
      cgCatsSaving: false,
      cgRaw: null,
      forceShowAnalyse: false,
      event: {},
      eventCurrentId: null,
      eventCurrentName: null,
      eventCurrentIsHidden: false,
      eventCacheCars: [],
      eventList: [],
      eventLoading: false,
      eventAnalyseLoading: false,
      eventKingDialogApplyFunc: null,
      eventKingIsRqSavers: false,
      eventSelectorDialog: false,
      eventNewDialog: false,
      eventNewName: null,
      eventNewIsHidden: false,
      eventNewLoading: false,
      eventNewError: false,
      eventRqEditDialog: false,
      eventRqEditModel: null,
      eventRqEditString: null,
      eventIcons: null,
      eventRequirementsDialog: false,
      eventRequirementsDialogLoad: false,
      eventKingDialog: false,
      eventKingDialogLoad: false,
      eventCheckFilterCodePre: null,
      eventCheckFilterCode: null,
      eventKingTracks: [],
      // eventAddCarDialog: false,
      // eventAddCarDialogLoad: false,
      eventFilterToSave: null,
      eventFilterToSave2: null,
      eventFilterToSave3: null,
      eventFilterString: null,
      eventFilterString2: null,
      eventFilterString3: null,
      eventFilterForKing: {},
      eventFilterForKingLast: "",
      eventTracksetString: null,
      eventCompString: null,
      eventCompDialog: false,
      eventCompIndex: null,
      eventCompTypes: {
        metas: ["Dragster", "Speedster", "Twister"],
        tyres: ["Performance", "Standard", "All-surface", "Off-road", "Slick"],
        drives: ["2WD", "4WD"],
        clearances: ["Low", "Mid", "High"],
      },
      eventShowResetSavedHand: false,
      eventForceAnalyze: false,
      eventBlockAddTrackset: false,
      eventTracksetSelected: 0,
      eventRaceSelected: 0,
      eventResponse: [],
      eventPointsReference: [{}, {}, {}, {}, {}],
      eventPicksList: [],
      eventShowOnlyPicks: false,
      eventForcePicks: false,
      eventMyGarage: false,
      eventEnablePicks: true,
      eventScoreType: "saverScore3",
      eventScoreList: ["saverScore1", "saverScore2", "saverScore3"],
      eventUseWhatFilter: 0,
      eventBestPerTrack: {},
      eventHasPrizeBoard: false,
      eventParsedList: [],
      eventBestTeamsLoading: false,
      eventBestTeamsDialog: false,
      eventBestTeamsBigArray: [],
      eventBestTeamsLastCache: null,
      eventBestTeamsLastId: null,
      eventBestTeamsConfig: {
        myGarage: false,
        forceCarsBool: false,
        forceOppoBool: false,
        blackListBool: false,
        repeatCars: true,
        uniqueHands: false,
        prizeCars: true,
        neverAwardedCars: true,
        balanced: false,
        garageUpgrade: false,
        garageUpgradeRange: [10, 120],
        forceCars: [{}, {}, {}, {}, {}],
        forceOppoCars: [{}, {}, {}, {}, {}],
        blackList: [],
      },
      eventBestTeamsTarget: {},
      eventBestLastLoadingMsg: null,
      eventRefreshDebounce: null,
      eventRefreshResting: false,
      eventTabs: ["trackset", "hands", "info"],
      eventTab: "trackset",
      eventRaw: null,
      cgTabs: ["round", "dashboard", "info"],
      cgTab: "round",
      cgTabRoundMemory: null,
      clubTabs: ["trackset", "hands"], // info later (map)
      clubTab: "trackset",
      club: {},
      clubLoading: false,
      clubNewLoading: false,
      clubAnalyseLoading: false,
      clubFirstLoading: true,
      clubServerDate: null, 
      clubServerDateISO: null, 
      clubServerNextDateAvailableISO: null, 
      clubTracksGroupModel: {},
      clubReqsGroupModel: {},
      clubTracksGroups: [],
      clubTracksGroupsActive: [],
      clubReqGroups: [],
      clubReqGroupsActive: [],
      clubCompilation: [],
      clubCurrentTracksetString: null,
      clubCurrentCompString: null,
      clubCurrentTracksetIcons: null,
      clubCurrentName: null,
      clubRequirementsDialog: false,
      clubRequirementsDialogLoad: false,
      clubsIconsList: [
        'asphalt',
        'roll',
        'clearance',
        'rain',
        'dirt',
        'grass',
        'gravel',
        'ice',
        'sand',
        'snow'
      ],
      clubDays: {},
      clubDayConfigDialog: false,
      clubDaySelected: null,
      clubDaySelectedObj: {},
      clubDayCurrentTracksetStrig: null,
      clubDayCurrentReqStrig: null,
      clubCheckFilterCodePre: null,
      clubCheckFilterCode: null,
      clubForceAnalyze: false,
      clubTracksetSelected: 0,
      clubBlockAddTrackset: false,
      clubPicksList: [],
      clubShowOnlyPicks: false,
      clubShowAnalyse: false,
      clubForcePicks: false,
      clubEnablePicks: true,
      clubPointsReference: [{}, {}, {}, {}, {}],
      clubScoreType: "saverScore3",
      clubTracksetDialog: false,
      clubReqsDialog: false,
      clubNewTracksetDialog: false,
      clubNewTracksetName: "",
      clubNewTracksetLoading: false,
      clubNewTracksetError: false,
      clubNewReqsDialog: false,
      clubNewReqsName: "",
      clubNewReqsLoading: false,
      clubNewReqsError: false,
      clubCurrentFilterString: null,
      clubCurrentFilterString2: null,
      clubCurrentFilterString3: null,
      clubCurrentFilterToSave: null,
      clubCurrentFilterToSave2: null,
      clubCurrentFilterToSave3: null,
      clubCurrentFilterForKing: {},
      clubCurrentCriteriaNameString: null,
      clubCurrentKingDialog: false,
      clubCurrentKingFilterCodePre: null,
      clubCurrentKingFilterCode: null,
      clubIsShowingOriginal: false,
      clubBlockOriginalButton: false,
      clubUseWhatFilter: 0,
      clubBestPerTrack: {},
      clubJson: "",
      kingDialog: false,
      kingFilterDialog: false,
      kingFilterDialogLoad: false,
      kingTrack: false,
      kingFilter: {},
      kingIsFiltering: false,
      kingFilterCount: 0,
      kingLoading: false,
      kingShowDownvoted: false,
      kingMyGarage: false,
      kingFixed: false,
      kingAddindTrack: false,
      kingForceVerticalView: true,
      kingClearFilter: {},
      kingTabs: ["bestOf", "rqSavers", "metaSeeker", "tuneSeeker"],
      kingTab: "bestOf",
      tuneSeekerRid: null,
      memoryRenameDialog: false,
      memoryRenameNewName: null,
      memoryRenameNewNameIndex: 0,
      trackTimes: null,
      user: null,
      showCarsFix: true,
      needSave: false,
      saveLoading: false,
      downloadLoading: false,
      shareUrl: null,
      shareListCars: null,
      copyUrlSucess: false,
      copyListSucess: false,
      filterCountT: 0,
      filterCountCg: 0,
      lastestContributionsResolved: [],
      // carDetailsList: default_cars,
      campaign,
      smartCampaign: [],
      campaignDialog: false,
      carDetailsList: [],
      // all_cars: data_cars,
      toLoadTrackSet: null,
      currentTracks: [],
      currentTracksSetsNames: [],
      ignore50points: false,
      pasteInputModel: null,
      tracksButtonsCats: ['campaign', 'expanded'],
      tracksButtons: [
        {
          id: "sTwisty",
          dict: "m_twisty",
          suffix: " (S)",
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["slalom_a00","slalomr_a00","mtSlalom_a00","townSlalom_a00","miSlalom_a00","mojSlalom_a00","rosSlalom_a00","carPark_a00","gForce_a00","gForcer_a00","nwGforce_a00","jpGforce_a00","mnGforce_a00","tokyoGforce_a00","indoorKart_a00","dockKart_a00","kart_a00","mnCityNarrow_a00","mtTwisty_a00","tRoad_a00",]
            },
            {
              type: "01",
              active: false,
              tracks: ["slalom_a01","mtSlalom_a01","townSlalom_a01","miSlalom_a01","mojSlalom_a01","rosSlalom_a01","carPark_a01","gForce_a01","nwGforce_a01","mnGforce_a01","tokyoGforce_a01","dockKart_a01","kart_a01","mnCityNarrow_a01","mtTwisty_a01","tRoad_a01",]
            },
            {
              type: "01",
              active: false,
              customSufix: "2",
              tracks: ["figureEight_a01","kartZ50_aA1","mtSlalomZ50_aA1","tokyoGforceZ50_aA1","mtTwistyZ50_aA1","kartZ50_aB1","tokyoGforceZ50_aB1","mtSlalomZ50_aB1","mtTwistyZ50_aB1","tRoadZ50_aB1",]
            },
            {
              type: "10",
              customLabel: "Off",
              active: false,
              customLabel: "Off",
              tracks: ["slalom_a20","forestSlalom_a20","gForce_a20","tRoad_a20","figureEight_ab0","slalom_a10","mtSlalom_a10","forestSlalom_a10","airplaneSlalom_a10","gForce_a10","tRoad_a10","mtTwisty_a10","kartZ50_aE0","mtSlalomZ50_aE0","mtTwistyZ50_aE0","tRoadZ50_aE0",]
            },
            {
              type: "10",
              active: false,
              customLabel: "Off",
              customSufix: "2",
              tracks: ["figureEight_ac0","kartZ50_aC0","mtSlalomZ50_aC0","mtTwistyZ50_aC0","tRoadZ50_aC0","kartZ50_aD0","mtSlalomZ50_aD0","tokyoGforceZ50_aD0","mtTwistyZ50_aD0","tRoadZ50_aD0","figureEight_ad0","cross_af0","fieldSlalom_af0",]
            },
            {
              type: "50",
              active: false,
              customLabel: "Off",
              tracks: ["slalom_a11","mtSlalom_a11","forestSlalom_a11","airplaneSlalom_a11","gForce_a11","tRoad_a11","mtTwisty_a11","slalom_a50","gForce_a50","tRoad_a50","slalom_a60","mtSlalom_a60","townSlalom_a60","gForce_a60","nwGforce_a60","tRoad_a60","mtTwisty_a60","frozenLake_ad0","fieldSlalom_a70","forestSlalom_a70","forestSlalom_a71","slalom_a30","forestSlalom_a30","frozenRivSla_a30","gForce_a30","tRoad_a30","forest_a30","riverSprint_ag0",]
            },
          ],
        },
        {
          id: "twisty",
          dict: "m_twisty",
          campaign: [
            {
              type: "00",
              active: false,
              tracks: ["carPark_a00","gForce_a00","gForcer_a00","hairpin_a00","indoorKart_a00","kart_a00","slalom_a00","slalomr_a00","tCircuit_a00","tCircuitr_a00","tRoad_a00","fast_a00","fastr_a00","canyonTour_a00","laguna_a00"]
            },
            {
              type: "00",
              active: false,
              customSufix: "2",
              tracks: ["forest_a00","townSlalom_a00","townSprint_a00","mnGforce_a00","mnHairpin_a00","mnCityNarrow_a00","mnCity_a00","mnCityLong_a00","tokyoLoop_a00","tokyoOffRamp_a00","tokyoOverpass_a00","nwGforce_a00","nwCircuit_a00","nwSlalom_a00","nwCathedral_a00","nwLoop_a00","nwTour_a00","northloop1_a00","northloop2_a00","northloop4_a00"]
            },
            {
              type: "01",
              active: false,
              tracks: ["carPark_a01","gForce_a01","hairpin_a01","kart_a01","slalom_a01","tCircuit_a01","tCircuitr_a01","tRoad_a01","fast_a01","laguna_a01","townSprint_a01","forest_a01","mnGforce_a01","mnHairpin_a01","canyonTour_a01","nwCathedral_a01"]
            },
            {
              type: "10",
              active: false,
              tracks: ["gForce_a10","hairpin_a10","tRoad_a10","tCircuit_a10","slalom_a10","moto_a10","rallySmall_a40","rallyMed_a40","mnHairpin_a40","airplaneSlalom_a10"]
            },
            {
              type: "11",
              active: false,
              tracks: ["gForce_a11","tRoad_a11","slalom_a11","rallySmall_a41","moto_a11","mnHairpin_a41","mtHairpin_a11"]
            },
            {
              type: "20",
              active: false,
              tracks: ["gForce_a20","hairpin_a20","tRoad_a20","slalom_a20","figureEight_ab0"]
            },
            {
              type: "30",
              active: false,
              tracks: ["gForce_a30","slalom_a30"]
            },
            {
              type: "50",
              active: false,
              tracks: ["gForce_a50","hairpin_a50","tRoad_a50","slalom_a50","oceanSlalom_ac0"]
            },
            {
              type: "60",
              active: false,
              tracks: ["gForce_a60","hairpin_a60","tRoad_a60","tCircuit_a60","frozenLake_ad0","slalom_a60","forest_a60"]
            },
          ],
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["hairpin_a00","mtHairpin_a00","oceanParking_a00","nwCircuit_a00","nwTour_a00","nwLoop_a00","nwSlalom_a00","miStreets1_a00","miGforce_a00","tCircuit_a00","tCircuitr_a00","jpCircuit_a00","lumberTwisty_a40","mnHairpin_a00","mnCityLong_a00","mnCity_a00","forest_a00","dealsGap_a00","dockCirc_a00","canyonTour_a00","townTour_a00",]
            },
            {
              type: "01",
              active: false,
              tracks: ["hairpin_a01","mtHairpin_a01","oceanParking_a01","airplaneHangars_a01","dockCirc_a01","nwCircuit_a01","nwLoop_a01","nwCathedral_a01","nwSlalom_a01","tCircuit_a01","tCircuitr_a01","miCircuit_a01","mnHairpin_a01","mnCityLong_a01","mnCity_a01","forest_a01","dealsGap_a01","canyonTour_a01","townTour_a01","mtIncline_a01"]
            },
            {
              type: "01",
              active: false,
              customSufix: "2",
              tracks: ["mtHairpinZ50_aA1","tCircuitZ50_aA1","oceanParkingZ50_aA1","mtHairpinZ50_aB1","tCircuitZ50_aB1","oceanParkingZ50_aB1","lumberTwisty_a41","damView_a41","damRun_a41","damTwisty_a41","damTwisty2_a41",]
            },
            {
              type: "10",
              customLabel: "Off",
              active: false,
              customLabel: "Off",
              tracks: ["hairpin_a20","forestRiver_ab0","hairpin_a10","mtHairpin_a10","tCircuit_a10","lookout_a10","lumberRiver_a10","rosRoute5_a10","damExtended_a40","rallySmall_a40","rallyMed_a40","butte_a40","dtRoad_a40","mnHairpin_a40","damRally_a40","mojCross_a40","mojSmall_a40","mojSmallDesert_a40","palCircuit_a40","lumberForest_a40","valTour_a40","forestRiver_a40","desertSmall_a40","desertBig_a40",]
            },
            {
              type: "10",
              active: false,
              customLabel: "Off",
              customSufix: "2",
              tracks: ["mnHairpin_a41","forestRiver_a41","dealsGapBack_a41","rallySmall_a41","rallyMed_a41","canyonButte_a41","canyonDtRoad_a41","damExtended_a41","damRally_a41","damValley_a41","lumberForest_a41","mojSmall_a41","palCircuit_a41",]
            },
            {
              type: "50",
              customLabel: "Off",
              active: false,
              tracks: ["mtHairpin_a11","forest_a11","canyonLookout_a11","lumberRiver_a11","mtIncline_a11","maliHairpin_ae0","maliHairpin_ae1","hairpin_a50","canyonDtRoad_ae0","canyonButte_ae0","hairpin_a60","mtHairpin_a60","tCircuit_a60","forest_a60","townTour_a60","mtIncline_a60","lumberTwisty_ah1","lumberForest_ah1",]
            },
          ],
        },
        {
          id: "fast",
          dict: "m_fast",
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["fast_a00","fastr_a00","mtIncline_a00","oceanHighway_a00","tokyoLoop_a00","tokyoOffRamp_a00","tokyoOverpass_a00","laguna_a00","miCause_a00","rosRoute1_a00","runwayDragSlalom_a00","mojOver_a00","tokyoBridge_a00","miBridge_a00","mtTour_a00","dockGforceDrag_a00","dockUdrag_a00","mtHill_a00","northloop_a00","northloop5_a00",]
            },
            {
              type: "01",
              active: false,
              tracks: ["fast_a01","fastr_a01","oceanHighway_a01","tokyoLoop_a01","tokyoOffRamp_a01","tokyoOverpass_a01","laguna_a01","miCause_a01","rosRoute1_a01","runwayDragSlalom_a01","runwayLoop_a01","tokyoBridge_a01","miBridge_a01","mtTour_a01","mojAround_a01","dockGforceDrag_a01","dockUdrag_a01","mtHill_a01","northloop_a01","northloop5_a01"]
            },
            {
              type: "01",
              active: false,
              customSufix: "2",
              tracks: ["fastZ50_aA1", "oceanHighwayZ50_aA1", "tokyoLoopZ50_aA1", "tokyoOffRampZ50_aA1", "tokyoOverpassZ50_aA1", "mtInclineZ50_aA1", "tokyoBridgeZ50_aA1", "mtTourZ50_aA1", "mtHillZ50_aA1", "fastZ50_aB1", "oceanHighwayZ50_aB1", "tokyoLoopZ50_aB1", "tokyoOffRampZ50_aB1", "tokyoOverpassZ50_aB1", "tokyoBridgeZ50_aB1", "mtInclineZ50_aB1", "mtTourZ50_aB1", "mtHillZ50_aB1",]
            },
            {
              type: "10",
              customLabel: "Off",
              active: false,
              span: 2,
              tracks: ["fastZ50_aE0","oceanHighwayZ50_aE0","mtInclineZ50_aE0","mtTourZ50_aE0","mtHillZ50_aE0","oceanSlalom_ac0","palFinish_ac0","dockAltCirc_ac0","fastZ50_aC0","oceanHighwayZ50_aC0","mtInclineZ50_aC0","mtTourZ50_aC0","mtHillZ50_aC0","miUdrag_ac0","miUdrag_ac1","fastZ50_aD0","tokyoLoopZ50_aD0","tokyoOffRampZ50_aD0","tokyoOverpassZ50_aD0","mtInclineZ50_aD0","tokyoBridgeZ50_aD0",]
            },
            {
              type: "50",
              customLabel: "Off",
              active: false,
              tracks: ["mtTour_a11","mtHill_a11","rosRoute5_a11","fast60_aj0","canyonLookout_a50","canyonTour_a50","maliTour_a50","maliFast_a50","palUDrag_a50","palside_ae0","palside2_ae0","palside_ae1","palside2_ae1","northloop_a60","northloop1_a60","northloop2_a60","northloop3_a60","northloop4_a60","northloop5_a60","mtTour_a60","mtHill_a60",]
            },
            
          ]
        },
        {
          id: "drag",
          dict: "m_drag",
          campaign: [
            {
              type: "00",
              active: false,
              tracks: ["mile4_a00","mile2_a00","mile1_a00","drag100_a00","drag120_a00","drag150_a00","drag170_a00","hClimb_a00","testBowl_a00"]
            },
            {
              type: "00",
              active: false,
              customSufix: "2",
              tracks: ["waterDrag_a00","nwDrag_a00","mile4r_a00","mile1r_a00","drag100b_a00","drag150b_a00","drag30130_a00","drag50150_a00","drag75125_a00","testBowlr_a00"]
            },
            {
              type: "01",
              active: false,
              tracks: ["drag100_a01","drag100b_a01","drag150_a01","mile4_a01","mile2_a01","mile1_a01","nwDrag_a01","testBowlr_a01"]
            },
            {
              type: "10",
              active: false,
              tracks: ["drag100_a10","drag100b_a10","drag150_a10","mile1_a10","hClimb_a10","testBowl_a10"]
            },
            {
              type: "11",
              active: false,
              tracks: ["mile4_a11","mile2_a11","hClimb_a11"]
            },
            {
              type: "20",
              active: false,
              tracks: ["drag100_a20","drag120_a20","mile4_a20","mile2_a20","mile1_a20","hClimb_a20","testBowlr_a20"]
            },
            {
              type: "30",
              active: false,
              tracks: ["mile4_a30"]
            },
            {
              type: "50",
              active: false,
              tracks: ["drag60_a50","mile4_a50","mile2_a50","mile1_a50","hClimb_a50"]
            },
            {
              type: "60",
              active: false,
              tracks: ["mile4_a60","mile2_a60","mile1_a60","testBowlr_a60"]
            },
          ],
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["jpDrag_a00","oceanShortDrag_a00","mile4_a00","mile4r_a00","oceanLongDrag_a00","mile2_a00","tokyoDrag_a00","mile1_a00","mile1r_a00","draglshape_a00","hClimb_a00","drag100_a00","drag100b_a00","drag120_a00","drag75125_a00","drag30130_a00","drag150_a00","drag50150_a00","drag100150_a00","drag170_a00","drag200_a00","testBowl_a00",]
            },
            {
              type: "01",
              span: 2,
              active: false,
              tracks: ["drag60_a01","drag100_a01","drag100b_a01","oceanShortDrag_a01","waterDrag_a01","mile4_a01","oceanLongDrag_a01","tokyoDrag_a01","mile2_a01","runwayDrag_a01","mile1_a01","draglshape_a01","drag75125_a01","drag150_a01","testBowlr_a01","mile2Z50_aA1","mile1Z50_aA1","mile2Z50_aB1","mile1Z50_aB1",]
            },
            {
              type: "10",
              customLabel: "Off",
              span: 2,
              active: false,
              tracks: ["drag60_a20","drag60b_a20","drag100_a20","mile4_a20","mile2_a20","mile1_a20","drag120_a20","hClimb_a20","testBowlr_a20","drag100_a10","drag100b_a10","mile1_a10","mixedDrag_a40","hClimb_a10","drag150_a10","hClimbr_a10","testBowl_a10","mile2Z50_aE0","mile1Z50_aE0","mile2Z50_aC0","mile1Z50_aC0","mile2Z50_aD0","mile1Z50_aD0",]
            },
            {
              type: "50",
              customLabel: "Off",
              active: false,
              tracks: ["mile4_a11","mile2_a11","mixedDrag_a41","mileOne50_aj0","mileOne60_aj0","hClimb_a11","drag60_a50","mile4_a50","miBeachDrag_a50","mile2_a50","mile1_a50","hClimb_a50","nwDrag_a60","mile4_a60","mile2_a60","mile1_a60","hClimb_a60","testBowlr_a60","mile4_a30",]
            },
            
          ]
        },
        {
          id: "bumpTwisty",
          dict: "m_twisty",
          bump: true,
          campaign: [
            {
              type: "00",
              active: false,
              tracks: ["csSmall_a00","csMed_a00"]
            },
            {
              type: "01",
              active: false,
              tracks: ["csSmall_a01","csMed_a01"]
            },
            {
              type: "50",
              active: false,
              tracks: ["csSmall_a50"]
            },
            {
              type: "60",
              active: false,
              tracks: ["csSmall_a60","csMed_a60"]
            },
          ],
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["csSmall_a00","csMed_a00","miStreets2_a00","dockCity_a00","oceanCity_a00","mojFreeway_a00","mojExtended_a40","tusBump_a00"]
            },
            {
              type: "01",
              span: 2,
              active: false,
              tracks: ["csSmall_a01","csMed_a01","miStreets2_a01","dockCity_a01","oceanCity_a01","mojFreeway_a01","tusBump_a01","csSmallZ50_aA1","csMedZ50_aA1","oceanCityZ50_aA1","csSmallZ50_aB1","csMedZ50_aB1","oceanCityZ50_aB1","mojExtended_a41",]
            },
            {
              type: "10",
              span: 3,
              customLabel: "Off",
              active: false,
              tracks: ["moto_a10","moto_a11","csSmall_a50","csSmall_a60","csMed_a60","desertRallyDirt_a40","desertRallyDirt_a41","desertHill_a40","desertHill_a41","csSmallZ50_aE0","csMedZ50_aE0","oceanCityZ50_aE0","csSmallZ50_aC0","csMedZ50_aC0","oceanCityZ50_aC0","csSmallZ50_aD0","csMedZ50_aD0",]
            },

            
          ]
        },
        {
          id: "bumpDrag",
          dict: "m_drag",
          bump: true,
          expanded: [
            {
              type: "00",
              active: false,
              tracks: ["speedbump14km_a00","speedbump12km_a00","speedbump1km_a00","mojMile2Bump_a00",]
            },
            {
              type: "01",
              span: 2,
              active: false,
              tracks: ["speedbump14km_a01","speedbump12km_a01","speedbump1km_a01","mojMile2Bump_a01",]
            },
            {
              type: "10",
              span: 3,
              customLabel: "Off",
              active: false,
              tracks: ["speedbump12km_a20","speedbump1km_a20","speedbump12km_a60","speedbump1km_a60",]
            },
            
          ]
        }
      ],
      tracksRepo,
      

      carList: [],
      //          0         1         2         3           4           5       6       7             b                c              d              e
      surfaces: ["Asphalt", "Dirt", "Gravel", "Ice", "Asphalt/Dirt", "Sand", "Snow", "Grass", "Asphalt/Gravel", "Asphalt/Sand", "Asphalt/Snow", "Sand/Dirt"],
      conds: ["Dry", "Wet"],
      //      0       1      2      3
      tunes: ["332", "233", "323", "111"],
      count: 0
    }
  },
  watch: {
    "$route.path": function() {
      let r = this.$route.path;
      if (r === "/" || r === "/compare" || r === "/challenges" || r === "/events" || r === "/clubs") {
        this.optionsDialogActive = false;
        this.kingDialog = false;
        this.kingFixed = false;
        this.showPoints = false;

        setTimeout(() => {
          window.localStorage.setItem('mode', this.mode);
          this.changedMode();
        }, 100);
      }
    },
    "$route.query": function() {
      if (this.$route.name === "Records") {
        this.loadParams();
      }
    },
    cgDashRetainCars: function() {
      if (this.cgCurrentRound !== 'd' || !this.cg.rounds || !this.cg.rounds['d']) return;
      this.cgInitDash(this.cgDashUseMyGarage);
    },
    cgNeedSave: function() {
      if (this.cgNeedSave) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    eventNeedSave: function() {
      if (this.eventNeedSave) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    clubTrackNeedSave: function() {
      if (this.clubTrackNeedSave || this.clubDayNeedSave || this.clubReqNeedSave) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    clubDayNeedSave: function() {
      if (this.clubTrackNeedSave || this.clubDayNeedSave || this.clubReqNeedSave) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    clubReqNeedSave: function() {
      if (this.clubTrackNeedSave || this.clubDayNeedSave || this.clubReqNeedSave) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    "Vue.utils.d_.downloadCount": function () {
      // console.log(this.count);
      this.count++;
      if (this.mode === 'challenges') {
        this.cgCheckRoundTimes();
      }
    }
  },
  beforeMount() {
    this.isMobile = Vue.options.filters.isMobile();
    // garage edits are saved 6s after the last change (see garageEditChanged), not one request each
    this.garageEditSaveSoon = Vue.debounce(() => {
      this.garageEditSave(this.$t("m_saveSuccess"));
    }, 6000);
    this.clearSaveToGallery();
    this.cgGetLocalStorage();
    this.eventGetLocalStorage();
    let _md = window.localStorage.getItem("_md");
    if (_md) {
      this.usedToMod = true;
    }



    // let mode = window.localStorage.getItem("mode");
    // if (mode && mode !== 'cg') {
    //   if (this.$route.path === '/') {
    //     this.mode = mode;
    //   }
    // }

    // if (this.$route.query && this.$route.query.approve) {
    //   this.mode = 'compare';
    //   this.libraryApprove = true;
    //   setTimeout(() => {
    //     this.openLibraryDialog();
    //   }, 100);
    // }

    // let cgLocalShowPermanentCgs = window.localStorage.getItem("cgLocalShowPermanentCgs");
    // if (cgLocalShowPermanentCgs) {
    //   cgLocalShowPermanentCgs = JSON.parse(cgLocalShowPermanentCgs);
    //   this.cgPermanentToggle = cgLocalShowPermanentCgs;
    // }

    // let cgLocalShowLongCgs = window.localStorage.getItem("cgLocalShowLongCgs");
    // if (cgLocalShowLongCgs) {
    //   cgLocalShowLongCgs = JSON.parse(cgLocalShowLongCgs);
    //   this.cgLongToggle = cgLocalShowLongCgs;
    // }


    



    let cars = window.localStorage.getItem("cars");
    if (!cars) {
      window.localStorage.setItem('_dt', JSON.stringify(new Date().getTime()));
    }

    let display = window.localStorage.getItem("display");
    if (display) {
      this.display(display);
    }
    let colors = window.localStorage.getItem("colors");
    if (colors) {
      this.colorsChange(colors);
    }
    let optionsTrackset = window.localStorage.getItem("optionsTrackset");
    if (optionsTrackset) {
      this.optionsTracksetChange(optionsTrackset);
    }
    
    let cgDashUseMyGarage = window.localStorage.getItem("cgDashUseMyGarage");
    if (cgDashUseMyGarage) {
      cgDashUseMyGarage = JSON.parse(cgDashUseMyGarage);
      this.cgDashUseMyGarage = cgDashUseMyGarage;
    }
    try {
      let cgDashAvoidCars = JSON.parse(window.localStorage.getItem("cgDashAvoidCars"));
      if (Array.isArray(cgDashAvoidCars)) this.cgDashAvoidCars = cgDashAvoidCars;
    } catch (e) {}
    

    

    this.handleResize();
    



    
  },
  mounted() {
    let vm = this;
    
    this.debounceCgSaveBank = Vue.debounce(this.cgSaveBank, 2000);
    this.eventRefreshDebounce = Vue.debounce(this.autoFireLoadEvents, 100);

    // this.getLastest();
    this.getStatistics();
    this.user = this.$store.state.user;
    if (this.user) {
      this.userloaded = true;
    }

    this.loadQueryParams();
  },
  activated() {
    let vm = this;



    vm.unsubscribe = vm.$store.subscribe(mutation => {

      if (mutation.type == "CHANGE_TIME") {
        let car = vm.carDetailsList.find(x => x.softId === mutation.payload.car.softId);
        let NEW = mutation.payload.item;
        let number = mutation.payload.number;

        this.resolveChangeTime(car, NEW, number, car.selectedTune);
      }

      if (mutation.type == "DELETE_TIME") {
        let car = vm.carDetailsList.find(x => x.softId === mutation.payload.car.softId);
        let NEW = mutation.payload.item;
        let tune = car.selectedTune;
        let track = `${NEW.id}_a${NEW.surface}${NEW.cond}`;
        let trackname = vm.$t(`t_${NEW.id}`);

        let action = function() {
          vm.confirmDelete.loading = true;
          vm.saveLoading = true;

          axios.post(Vue.preUrl + "/deleteTime", {
            rid: car.rid,
            tune: tune,
            track: track,
          })
          .then(res => {
            vm.confirmDelete.dialog = false;
            Vue.set(car.data[tune].times, track, undefined);

            // vm.showCarsFix = false;
            // vm.$nextTick().then(() => {
            //   vm.showCarsFix = true;
            // })

            vm.$store.commit("DEFINE_SNACK", {
              active: true,
              correct: true,
              text: vm.$t('m_deleteSuccess')
            });
          })
          .catch(error => {
            console.log(error);
            vm.$store.commit("DEFINE_SNACK", {
              active: true,
              error: true,
              text: error,
              type: "error"
            });
            if ((error.response || {}).status === 401) {
              vm.$store.commit('OPEN_LOGIN');
            }
          })
          .then(() => {
            vm.confirmDelete.loading = false;
            vm.saveLoading = false;
          });
        }

        this.confirmDelete = {
          dialog: true,
          msg: `Delete '${trackname}' time of ${car.name}?`,
          actionLabel: `Delete`,
          action: action,
          loading: false,
          classe: `D_ButtonRed`
        }
      }

      if (mutation.type == "DELETE_TRACK") {
        vm.currentTracks.splice(mutation.payload.track, 1);
        vm.verifyActiveButtons();
        vm.updateOptions();
      }

      if (mutation.type == "CHANGE_TUNE") {
        let car;
        if (vm.mode === 'compare') {
          car = vm.carDetailsList.find(x => x.softId === mutation.payload.car.softId);
        }

        vm.changeTuneCar(car, mutation.payload.tune, true)
      }

      if (mutation.type == "CHANGE_STAT") {
        let car = vm.carDetailsList.find(x => x.softId === mutation.payload.car.softId);

        vm.changeStatCar(car, mutation.payload.type, mutation.payload.value)
      }

      if (mutation.type == "SHOW_TUNE") {
        let indexCar = vm.carDetailsList.findIndex(x => x.softId === mutation.payload.car.softId);
        let car = vm.carDetailsList[indexCar];

        if (car) {
          vm.tuneDialogCarRid = car.rid;
          vm.tuneDialogCarConfig = car;
          vm.tuneDialogCarIndex = indexCar;
          vm.tuneDialogActive = mutation.payload.active;
          vm.tuneDialogisOppo = false;
          Vue.carsCompile("R_Medals");
        }
      }

      if (mutation.type == "HOVER_INDEX") {
        if (mutation.payload) {
          if (!document.querySelector("[class*='_DraggingParent']")) {
            vm.hoverIndex = mutation.payload - 1;
          }
        }
      }

      if (mutation.type == "CHANGE_USER") {
        vm.user = mutation.payload.user;
        vm.userloaded = true;
        // vm.carDetailsList.map(x => {
        //   Vue.set(x, "mra", Vue.all_carsObj[x.rid]?.mra || x.mra);
        // })
      }

      if (mutation.type == "LOGOUT") {
        vm.user = null;
      }

    })

    if (this.firstLoad === false) {
      if (this.T_S.mainParams) {
        this.changeMode('compare');
        this.loadParams();
      }
    }
    this.firstLoad = false;

    
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
  },
  deactivated() {
    // console.log('MyCachedComponent Deactivated!');
    // Clean up or save state when component is deactivated
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeydown);
    window.removeEventListener('keyup', this.handleKeyUp);
    if (this.unsubscribe) this.unsubscribe();
  },
  beforeDestroy() {
  },
  computed: {
    mode: {
      get: function () {
        if (this.$route.path === "/" || this.$route.path === "/compare") return "compare";
        if (this.$route.path === "/challenges") return "challenges";
        if (this.$route.path === "/events") return "events";
        if (this.$route.path === "/clubs") return "clubs";
      },
      set: function (newValue) {
        if (this.$route.path.includes(newValue)) return;
        
        if (newValue === "compare") this.$router.push({ path: "/compare", params: { isClearQuery: true } });
        if (newValue === "challenges") this.$router.push({ path: "/challenges", params: { isClearQuery: true } });
        if (newValue === "events") this.$router.push({ path: "/events", params: { isClearQuery: true } });
        if (newValue === "clubs") this.$router.push({ path: "/clubs", params: { isClearQuery: true } });
      },
    },
    maxCarNumber() {
      if (this.currentTracks.length < 2) return 30;
      return 15;
    },
    kingTabTier() {
      // max tier allowed to use the selected tab, 0 for nobody
      if (this.kingTab === "bestOf") return 4;
      if (this.kingTab === "rqSavers") return 3;
      if (this.kingTab === "metaSeeker") return 3;
      if (this.kingTab === "tuneSeeker") return 2;
      return 0;
    },
    metaSeekerTracksOk() {
      // the backend takes 2 to 50 tracks
      return this.currentTracks.length >= 2 && this.currentTracks.length <= 50;
    },
    tuneSeekerCars() {
      // BaseCarsTeam with a single slot, empty ({}) until a car is picked
      return [this.tuneSeekerRid ? { rid: this.tuneSeekerRid } : {}];
    },
    kingAnalyseLabel() {
      // i18n key of the run button of the selected tab
      if (this.kingTab === "rqSavers") return "m_findRqSavers";
      if (this.kingTab === "metaSeeker") return "m_seekMeta";
      if (this.kingTab === "tuneSeeker") return "m_seekTunes";
      return "m_findBest";
    },
    kingAnalyseReady() {
      // what the selected tab needs before it can run
      if (this.kingTab === "metaSeeker") return this.metaSeekerTracksOk;
      if (this.kingTab === "tuneSeeker") return !!this.kingTrack && !!this.tuneSeekerRid;
      return !!this.kingTrack;
    },
    optionsDialogComputed() {
      if (this.T_S._g_track.dialog) return false;
      if (this.librarySearchDialog) return false;
      if (this.memorySearchDialog) return false;
      if (this.searchFilterDialog) return false;
      if (this.kingDialog) return false;
      if (this.kingFixed) return false;
      return this.optionsDialogActive;
    },
    highlights() {
      let vm = this;
      let result = [];
      let sortedByTracks = {};
      vm.countTimesPerTrack = {};
      Vue.utils.d_.downloadCount;


      // result length = number of cars
      this.carDetailsList.map(x => {
        result.push({});
      });

      let trackCodes = this.currentTracks.map(x => `${x.id}_a${x.surface}${x.cond}`);

      // insert every type of track in both result && sortedByTracks
      trackCodes.forEach(trCode => {
        vm.countTimesPerTrack[trCode] = 0;
        sortedByTracks[trCode] = [];
        result.map(y => {
          y[trCode] = null;
        })
      });
      
      // insere os times de cada carro em suas respectivas trCode
      let val;
      this.carDetailsList.map(car => {
        if ( car.selectedTune ) {
          trackCodes.forEach(trCode => {
            val = Vue.getTimeFromCache(car.rid, car.selectedTune, trCode);
            if (val) {
              sortedByTracks[trCode].push(Vue.getTimeFromCache(car.rid, car.selectedTune, trCode));
              vm.countTimesPerTrack[trCode] = vm.countTimesPerTrack[trCode] + 1;
            }
          });
        }
      });
      // console.log(vm.countTimesPerTrack);

      // dá sort nos times e remove duplicates
      Object.keys( sortedByTracks ).forEach(function (trCode) {
        if (sortedByTracks[trCode].length === 1) {
          sortedByTracks[trCode] = [];
        } else {
          sortedByTracks[trCode].sort(function(a, b) {
            if (trCode.includes('testBowl')) return b - a;
            if (a === 0 || a === null) return 9999999;
            if (b === 0 || b === null) return -9999999;
            if (a < 0 && b > 0) return 9999999;
            if (a > 0 && b < 0) return -9999999;
            return a - b;
          });
          sortedByTracks[trCode] = [...new Set(sortedByTracks[trCode])];
        }
      });

      // preenche result com seus respectivos ranking
      let tempValue;
      result.map((x, ix) => {
        let rid = vm.carDetailsList[ix].rid;
        Object.keys( x ).forEach(function (trCode) {
          if (Vue.getTimeFromCache(rid, vm.carDetailsList[ix].selectedTune, trCode) !== undefined) {
            tempValue = Vue.getTimeFromCache(rid, vm.carDetailsList[ix].selectedTune, trCode);
            x[trCode] = sortedByTracks[trCode].indexOf(tempValue);
          }
        });
      })

      // console.log(result);
      // console.log(sortedByTracks);
      // debugger;

      return result;
    },
    contributorsList() {
      let vm = this;
      let contritrs = [];
      this.carDetailsList.map(car => {
        // if (x.users && x.users.length > 0) {
        //   contritrs.push(...x.users);
        // }
        if (car.data && car.selectedTune && car.data[car.selectedTune]) {
          Object.keys( car.data[car.selectedTune] ).forEach(function ( type ) {
            Object.keys( car.data[car.selectedTune][type] ).forEach(function ( item ) {
              if (vm.currentTracks.find(track => item.includes(track.code))) {
                if ((car.data[car.selectedTune][type][item] || {}).u) {
                  contritrs.push((car.data[car.selectedTune][type][item] || {}).u)
                }
              }
            });
          });
        }
      });

      var map = contritrs.reduce(function(p, c) {
        p[c] = (p[c] || 0) + 1;
        return p;
      }, {});

      contritrs = Object.keys(map).sort(function(a, b) {
        return map[b] - map[a];
      });

      return contritrs
    },
    tuneDialogTunes() {
      if (!this.tuneDialogCarRid) return [];
      let result = ["332", "323", "233", "111", "000"];
      if (this.tuneDialogCarConfig.forceTune && !result.includes(this.tuneDialogCarConfig.forceTune)) {
        result.push(this.tuneDialogCarConfig.forceTune);
      }
      return result;


      // let result = ["332", "323", "233"];
      if (this.tuneDialogCar.data && this.$store.state.showCustomTunes) {
        Object.keys( this.tuneDialogCar.data ).forEach(tune => {
          if (typeof tune !== 'string') return;
          if (tune === "000") return;
          if (tune[0] === "v") return;
          if (result.includes(tune)) return;
          if (tune.startsWith("Other")) return;

          if (tune[0] !== "v" && !result.includes(tune)) {
            result.push(tune);
          }
        })
      };
      if (this.tuneDialogCar.forceTune && !result.includes(this.tuneDialogCar.forceTune)) {
        result.push(this.tuneDialogCar.forceTune);
      }

      if ((this.tuneDialogCar.class === "S" || this.tuneDialogCar.class === "A") && !result.includes("111")) result.push("111");

      if (this.mode === 'compare' && this.tuneDialogCar.data && this.$store.state.showDataFromPast) {
        Object.keys( this.tuneDialogCar.data ).forEach(tune => {
          if (tune[0] === "v") {
            result.push(tune);
          }
        })
      };
      return result;
    },
    tunesCount() {
      return {};
      if (!this.tuneDialogCar.data) return {};
      let result = {};
      this.tuneDialogTunes.map(tune => {
        if (this.tuneDialogCar.data[tune]) {
          if (this.tuneDialogCar.data[tune].times) {
            result[tune] = Object.keys(this.tuneDialogCar.data[tune].times).filter(key => this.tuneDialogCar.data[tune].times[key] && this.tuneDialogCar.data[tune].times[key].t !== 0).length;
          }
        }
      })
      return result;
    },
    cgNeedSave() {
      if (!this.user) return false;
      if (this.cgNewSubmitByMod) return false;
      return this.cgRoundToSave.length > 0 || this.needSave || this.cgRoundFilterToSave || this.cgRqNeedToSave;
    },
    showAnalyse() {
      if (this.mode !== 'challenges') return false;
      if (!this.user || !this.user.mod) return false;
      if (this.cgNeedSave) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cgRound) return false;
      if (this.cgNewSubmitByMod) return false;
      if (this.cgNewSubmitByModTemplate) return false;
      let show = true;
      if (this.forceShowAnalyse) return true;
      if (!this.cgRound.races) return false;
      this.cgRound.races.find(race => {
        if (!race.rid || !race.tune) {
          show = false;
          return true;
        }
        if (!race.track) {
          show = false;
          return true;
        }
        if (race.cars && race.cars.length > 4) {
          show = false;
          return true;
        }
      })
      return show;
    },
    isRoundEmptyForUser() {
      if (this.mode !== 'challenges') return false;
      if (!this.user) return false;
      if (this.user.mod) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cgRound) return false;
      if (!this.cgRound.lastAnalyze) {
        return true
      }
    },
    isRoundEmptyForModders() {
      if (this.mode !== 'challenges') return false;
      if (!this.user) return false;
      if (!this.user.mod) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cg.date || !this.cg.rounds[this.cgCurrentRound]) return false;
      if (this.cg.rounds[this.cgCurrentRound].reservedTo) return false;
      if (this.cg.rounds[this.cgCurrentRound].creator) return false;
      if (!this.cg.rounds[this.cgCurrentRound].lastAnalyze) return true;
      if (this.cgNewSubmitByMod) return true;
    },
    isRoundReadyForSaveUser() {
      if (!this.isRoundEmptyForUser) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      let ready = true;
      this.cgRound.races.map(race => {
        if (!race.rid || race.time === undefined || race.time === null) ready = false;
        if (!race.track) ready = false;
        if (race.cars && race.cars.length > 4 && !this.cgRound.isPreview) ready = false;
      })
      // console.log( this.cgRound.races.map(race => race.time) )
      return ready;
    },
    isRoundComplete() {
      if (this.mode !== 'challenges') return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cgRound) return false;
      if (!this.cgRound.date) return false;
      if (!Array.isArray(this.cgRound.races)) return false;
      let isComplete = true;
      this.cgRound.races.find(race => {
        if (!race.rid || !race.track || !race.tune || (!race.time && race.time !== 0) ) {
          isComplete = false;
          return true;
        }
      })
      return isComplete;
    },
    isRoundReadyForPreview() {
      if (this.mode !== 'challenges') return false;
      if (!this.user) return false;
      if (!this.cgRound.date) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (this.cgRound.lastAnalyze) return false;
      if (this.cgRound.isPreview) return false;
      if (this.cgNewSubmitByMod) return false;
      if (this.showAnalyse && !this.cgIsApproving) return false;
      let isReady = true;
      this.cgRound.races.find(race => {
        if (!race.rid || !race.track || !race.tune) {
          isReady = false;
          return true;
        }
      })
      return isReady;
    },
    isRoundModAllowedEdit() {
      if (this.mode !== 'challenges') return false;
      if (!this.user) return false;
      if (!this.user.mod) return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cgRound.date) return false;
      if (this.cgRound.reservedTo === this.user.username) return true;
      if (this.cgRound.lastAnalyze) return true;
    },
    cgBlockDownloadAssets() {
      if (this.mode !== 'challenges') return false;
      if (this.cgCurrentRound === 'd') return false;
      if (this.cgCurrentRound === 'i') return false;
      if (!this.cgRound || !this.cgRound.races) return true;
      let isEmpty = true;
      this.cgRound.races.find(race => {
        if (race.rid) {
          isEmpty = false;
          return true;
        }
      })
      return isEmpty;
    },
    cgLoadingAny() {
      if (this.mode !== 'challenges') return false;
      return this.downloadLoading || this.cgLoading || this.cgSaveLoading || this.cgNewLoading || this.saveLoading || this.cgBankToSaveLoading || this.cgAnalyseLoading;
    },
    eventLoadingAny() {
      if (this.mode !== 'events') return false;
      return this.downloadLoading || this.eventLoading || this.eventNewLoading || this.saveLoading || this.eventAnalyseLoading;
    },
    clubLoadingAny() {
      if (this.mode !== 'clubs') return false;
      return this.downloadLoading || this.clubLoading || this.clubNewLoading || this.saveLoading || this.eventAnalyseLoading;
    },
    isEvents() {
      return this.mode === 'events';
    },
    isClubs() {
      return this.mode === 'clubs';
    },
    eventComp() {
      if (this.isEvents) return this.event.comp;
      else return this.clubTracksGroupModel.comp;
    },
    pngLabel() {
      return this.pngLoading ? this.$t("m_pleaseWait3dot") : this.$t("m_downloadPng")
    },
    cgCatsNeedSave() {
      if (this.mode !== 'challenges') return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (this.cgLoadingAny) return false;
      if (this.cgCatsLastSave === null) return false;
      if (this.cgCatsLastSave !== JSON.stringify(this.cgCats)) {
        // console.log(this.cgCatsLastSave, JSON.stringify(this.cgCats));
        return true;
      };
      return false;
    },
    eventNeedSave() {
      if (this.mode !== 'events') return false;
      if (!this.eventCurrentId) return false;
      if (this.eventCurrentId === "_preview_") return false;
      if (this.eventCurrentId === "_readonly_") return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (this.event.noAccess) return false;
      if (this.eventFilterToSave && JSON.stringify(this.eventFilterToSave) !== this.eventFilterString) return true;
      if (this.eventFilterToSave2 && JSON.stringify(this.eventFilterToSave2) !== this.eventFilterString2) return true;
      if (this.eventFilterToSave3 && JSON.stringify(this.eventFilterToSave3) !== this.eventFilterString3) return true;
      if (this.eventCompString !== JSON.stringify(this.event.comp)) return true;
      if (this.eventRqEditString !== JSON.stringify(this.event.rqLimit)) return true;
      if (this.eventIcons !== JSON.stringify(this.event.icons)) return true;
      // if (this.eventTracksetString !== JSON.stringify(this.event.trackset)) return true;
      if (this.eventNeedSaveTrackset) return true;
      return false;
    },
    eventNeedSaveTrackset() {
      if (this.eventTracksetString === JSON.stringify(this.event.trackset)) return false;
      let localTracks = JSON.parse(this.eventTracksetString);
      let areEqual = false;
      if ((!this.event.trackset)) return false;
      if (localTracks.length !== this.event.trackset.length) return true;
      // areEqual = localTracks.every((trackset, itrackset) => {
      //   return trackset.every(a => this.event.trackset[itrackset].every(b => a === b));
      // })
      areEqual = this.eventCheckTracksetBeforeLocal(localTracks);
      return !areEqual;
    },
    clubTrackNeedSave() {
      if (this.mode !== 'clubs') return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (this.clubFirstLoading) return false;
      if (this.clubCurrentTracksetString !== JSON.stringify(this.clubTracksGroupModel.trackset)) return true;
      if (this.clubCurrentCompString !== JSON.stringify(this.clubTracksGroupModel.comp)) return true;
      if (this.clubCurrentTracksetIcons !== JSON.stringify(this.clubTracksGroupModel.icons)) return true;
      if (this.clubCurrentName !== JSON.stringify(this.clubTracksGroupModel.name)) return true;
      return false;
    },
    clubReqNeedSave() {
      if (this.mode !== 'clubs') return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (!this.clubReqsGroupModel.name) return false;
      if (this.clubFirstLoading) return false;
      if (this.clubCurrentFilterToSave && JSON.stringify(this.clubCurrentFilterToSave) !== this.clubCurrentFilterString) return true;
      if (this.clubCurrentFilterToSave2 && JSON.stringify(this.clubCurrentFilterToSave2) !== this.clubCurrentFilterString2) return true;
      if (this.clubCurrentFilterToSave3 && JSON.stringify(this.clubCurrentFilterToSave3) !== this.clubCurrentFilterString3) return true;
      if (this.clubCurrentCriteriaNameString !== JSON.stringify(this.clubReqsGroupModel.name)) return true;
      return false;
    },
    clubDayNeedSave() {
      if (this.mode !== 'clubs') return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (this.clubFirstLoading) return false;
      if (this.clubDayCurrentTracksetStrig !== JSON.stringify(this.clubDaySelectedObj.tracksetGroups)) return true;
      if (this.clubDayCurrentReqStrig !== JSON.stringify(this.clubDaySelectedObj.criterias)) return true;
      return false;
    },
    clubArrayClubDays() {
      let result = [];
      Object.keys(this.clubDays).map(key => {
        result.push(this.clubDays[key]);
      })
      result.sort(function(a, b) {
        return a.date.localeCompare(b.date);
      })
      return result;
    },
    clubShowSaveOriginalOrder() {
      if (this.mode !== 'clubs') return false;
      if (!this.user || (this.user && !this.user.mod)) return false;
      if (this.clubFirstLoading) return false;
      let arr = JSON.parse(this.clubCurrentTracksetString);
      let isValid = Array.isArray(arr) && Array.isArray(arr[0]) && arr[0].length > 0;
      if (!isValid) return false;
      if (this.clubCurrentTracksetString !== JSON.stringify(this.clubTracksGroupModel.trackset)) return true;
      return false;
    },
    clubHasOriginalOrder() {
      if (this.mode !== 'clubs') return false;
      if (this.clubFirstLoading) return false;
      if (!this.clubTracksGroupModel.tracksetOriginal) return false;
      let arr = this.clubTracksGroupModel.tracksetOriginal;
      let isValid = Array.isArray(arr) && Array.isArray(arr[0]) && arr[0].length > 0;
      if (isValid) return true;
    },
    eventFilterConfig() {
      if (this.whatTier && this.whatTier <= 3) {
        return {
          topSpeed: false,
          acel: false,
          hand: false,
          weight: false,
          ola: false,
          hill: false,
          tunes: true
        };
      }

      return {
        topSpeed: false,
        acel: false,
        hand: false,
        weight: false,
        ola: false,
        hill: false,
        rq: false,
        year: false,
        tyres: false,
        drives: false,
        clearances: false,
        countrys: false,
        seats: false,
        prizes: false,
        bodyTypes: false,
        fuel: false,
        engine: false,
        tags: false,
        brands: false
      }
    },
    whatTier() {
      let result = 0;
      if (!this.user) return 0;
      if (this.user.tier) result = this.user.tier;
      if (this.mode === "clubs" && this.user.mod && (result > 3 || result === 0)) {
        result = 3;
        // this.$store.commit("START_LOGROCKET", {});
      }
      return result;
    },
    // cgPermanentToggle: {
    //   get: function () {
    //     return this.cgLocalShowPermanentCgs;
    //   },
    //   set: function (newValue) {
    //     this.cgLocalShowPermanentCgs = newValue;
    //     window.localStorage.setItem('cgLocalShowPermanentCgs', newValue);
    //     this.$store.commit("CHANGE_PERMANENT_CGS", newValue);
    //   }
    // },
    // cgLongToggle: {
    //   get: function () {
    //     return this.cgLocalShowLongCgs;
    //   },
    //   set: function (newValue) {
    //     this.cgLocalShowLongCgs = newValue;
    //     window.localStorage.setItem('cgLocalShowLongCgs', newValue);
    //     this.$store.commit("CHANGE_LONG_CGS", newValue);
    //   }
    // },
    eventBestTeamSameAsBefore() {
      if (!import.meta.env.PROD) return false;
      if (!this.eventBestTeamsLastCache) return false;
      if (JSON.stringify( {...this.eventBestTeamsTarget, ...this.eventBestTeamsConfig} ) === this.eventBestTeamsLastCache) return true;
      return false;
    },
    cgDashItemHeight() {
      if (this.mode !== 'challenges') return 0;
      let sum = 86;
      if (this.cgDashShowOpponents) sum += 140;
      if (this.cgDashShowTrackset) sum += 35;
      if (this.cgDashShowOpponentsTimes) sum += 35;
      sum += this.cgSolutionsHeight;
      // if (this.cgDashCompactResult) sum -= 40;
      return sum;
    },
    cgSolutionsHeight() {
      if (this.mode !== 'challenges') return 0;
      let sum = 35;
      if (this.cgDashShowSolutionsCount-1) sum += 10; // padding
      sum += 42 * (this.cgDashShowSolutionsCount-1);
      if (this.cgDashCompactResult) sum += 42;
      else sum += 140;
      if (this.cgDashShowOpponentsTimes) sum += (35 + 50);
      if (this.cgDashCompactResult) sum -= 5;
      return sum;
    },
    cgDashCompactResult() {
      if (this.cgDashShowOpponents) return false;
      if (this.cgDashShowTrackset) return false;
      if (this.cgDashShowOpponentsTimes) return false;
      return this.cgDashCompact;
    }
  },
  methods: {
    pushTrackSet(trackset) {
      let index;
      trackset.map(x => {
        index = this.indexOfTrack(x);
        if (index === -1) {
          this.currentTracks.push(...this.validateTracks([x]))
        }
      })
      this.verifyActiveButtons();
      this.compareLimitProtection();
    },
    removeTrackSet(trackset) {
      let index;
      trackset.map(x => {
        index = this.indexOfTrack(x);
        if (index > -1) {
          this.currentTracks.splice(index, 1);
        }
      })
      this.verifyActiveButtons();
    },
    pushTrack(track, group = false) {
      let index = this.indexOfTrack(track);
      if (index === -1 && !group) {
        this.currentTracks.push(...this.validateTracks([track]))
      } else if (group) {
        this.validateTracks([track], group)
      }
      this.compareLimitProtection();
    },
    removeTrack(track, group = false) {
      let index = this.indexOfTrack(track);
      if (index > -1 && !group) {
        this.currentTracks.splice(index, 1);
      } else if (group) {
        this.validateTracks([track], group)
      }
    },
    optionsTracksetChange(type) {
      if (!this.tracksButtonsCats.includes(type)) return;
      this.optionsTrackset = type;
      window.localStorage.setItem('optionsTrackset', type);
    },
    clickTracksetHandle(e, list) {
      if (
        e.target &&
        typeof e.target.className === "string" &&
        e.target.className.startsWith("BaseTrackType_Button")
      ) {
        let itype = e.target.attributes.getNamedItem("dataitype").value;
        this.toggleTrackSet(list[itype].tracks);
      }
    },
    toggleTrackSet(trackset) {
      let incluedesAll = this.includeAllTracks(trackset);
      
      if (incluedesAll && this.currentTracks.length >= trackset.length) {
        this.removeTrackSet(trackset);
      } else {
        this.removeTrackSet(trackset);
        this.pushTrackSet(trackset);
      }
    },
    toggleTrack( { track, e = {} } ) {
      if (this.mode === 'challenges') {
        Vue.set(this.cgRound.races[this.cgRaceSelected], "track", track);
        this.resolveTrack(this.cgRound.races[this.cgRaceSelected]);
        this.closeDialogTrackSearch();
        this.cgRoundToSave.push({
          type: "track",
          track: track,
          raceIndex: this.cgRaceSelected
        })
        return;
      }
      if (this.mode === 'events') {
        Vue.set(this.event.trackset[this.eventTracksetSelected], this.eventRaceSelected, track);
        this.eventResolveTrackset(true)
        this.closeDialogTrackSearch();
        return;
      }
      if (this.mode === 'clubs') {
        Vue.set(this.clubTracksGroupModel.trackset[this.eventTracksetSelected], this.eventRaceSelected, track);
        this.clubsResolveTrackGroup()
        this.closeDialogTrackSearch();
        return;
      }
      if (this.kingAddindTrack) {
        this.kingAddindTrack = false;
        this.kingTrack = track;
        this.kingTrack = this.resolveTrack({ track }, false, false)
        this.closeDialogTrackSearch();
        if (this.kingFixed) this.kingAnalyse();
        return;
      }

      let index = this.currentTracks.findIndex(y => {
        if (track === `${y.id}_a${y.surface}${y.cond}`) {
          return true
        }
      });
      
      if (index === -1) {
        this.pushTrack(track, (e.ctrlKey || e.metaKey));
      } else {
        this.removeTrack(track, (e.ctrlKey || e.metaKey));
      }      
      this.verifyActiveButtons();
    },
    stringToggleTrackSet(str) {
      this.toggleTrackSet(this[str])
    },    
    validateTracks(tracks, group = false) {
      let tracksClear = [];
      let groupName;
      let groupType;
      let tracksetGroup = [];

      tracks.map(x => {
        this.tracksRepo.find(circuit => {
          if (x.slice(0,-4) !== circuit.id) return false;
          return circuit.types.find(type => {
            if (x === `${circuit.id}_a${type}`) {
              if (group && circuit.group) {
                groupName = circuit.group;
                groupType = type;
              } else {
                tracksClear.push( { name: circuit.name, id: circuit.id, surface: type[0], cond: type[1], code: `${circuit.id}_a${type}` } );
              }
              return true;
            }
          })
        })
      })
      if (!group) {
        return tracksClear;
      } else {
        // repeat
        this.tracksRepo.map(circuit => {
          if (groupName === circuit.group && circuit.types.includes(groupType)) {
            tracksetGroup.push(`${circuit.id}_a${groupType}`)
          }
        })
        this.toggleTrackSet(tracksetGroup);
      }
    },
    moreTracksCar(tracksIds) {
      tracksIds = this.orderTracksIds(tracksIds);
      
      tracksIds.map(x => {
        this.toggleTrack({ track: x });
      })
    },
    orderTracksIds(tracksIds) {
      let typeOrder = ["00", "01", "c1", "10", "11", "40", "41", "20", "b0", "30", "g0", "50", "e0", "c0", "60", "d0", "h0", "h1", "70", "71"]
      let forPush = [];

      tracksIds.map(x => {
        this.tracksRepo.find((circuit, icir) => {
          return circuit.types.find((type, itype) => {
            if ( `${circuit.id}_a${type}` === x ) {
              forPush.push({
                icir,
                itype: typeOrder.indexOf(type),
                code: x
              });
              return true;
            }
          })
        })
      })

      forPush.sort(function(a, b) {
        if (a.itype === b.itype) {
          return a.icir - b.icir
        } else {
          return a.itype - b.itype
        }
      })

      return forPush.map(x => x.code);
    },
    indexOfTrack(x) {
      return this.currentTracks.findIndex(y => {
        if (x === `${y.id}_a${y.surface}${y.cond}`) {
          return true
        }
      });
    },
    includeAllTracks(trackset) {
      let incluedesAll = true;
      let index;
      if (!trackset) return false;
      trackset.find(x => {
        index = this.currentTracks.findIndex(y => x === y.code);
        if (index === -1) {
          incluedesAll = false;
          return true;
        }
      })
      return incluedesAll;
    },
    clearAllTracks() {
      this.currentTracks = [];
      this.verifyActiveButtons();
    },
    clearAllCars() {
      this.carDetailsList = [];
      // this.showCarsFix = false;
      // this.$nextTick().then(() => {
      //   this.showCarsFix = true;
      // })
      this.updateCarLocalStorage();
    },
    pushCpSuggest(obj) {
      if (obj.e && (obj.e.ctrlKey || obj.e.metaKey)) {
        this.clearAllTracks();
        this.closeDialogTrackSearch();
      }
      this.toggleTrackSet(obj.list.map(x => x.code));
    },
    verifyActiveButtons() {
      this.tracksButtons.map(group => {
        this.tracksButtonsCats.map(optionsTrackset => {
          if (!group[optionsTrackset]) return;
          group[optionsTrackset].map(x => {
            if (this.includeAllTracks(x.tracks)) {
              x.active = true;
            } else {
              x.active = false;
            }
          })
        });

      })

      this.tracksRepo.map(circuit => {
        circuit.types.find(type => {

          let index = this.currentTracks.findIndex(y => {
            if (`${circuit.id}_a${type}` === `${y.id}_a${y.surface}${y.cond}`) {
              return true;
            }
          });


          if (index === -1) {
            Vue.set(circuit, type, false);
          } else {
            Vue.set(circuit, type, true);
          }

        })
      })

      let currentCodes = this.currentTracks.map(x => `${x.id}_a${x.surface}${x.cond}`);

      // list all options
      let currentTracksOptions = [];
      this.currentTracks.map((x, ix) => {
        let options = [];
        let tcode = `${x.id}_a${x.surface}${x.cond}`
        this.campaign.map((city, icity) => {
          city.matches.map((match, imatch) => {
            if (match.trackset.includes(tcode)) {
              options.push({
                city: city.name,
                icity,
                imatch,
                irace: match.trackset.findIndex(track => track === tcode),
                code: `${icity}${imatch}`
              })
            }
          })
        })
        currentTracksOptions.push(options);
      })

      // delivery best option
      this.currentTracks.map((x, ix) => {
        let bestOption;
        currentTracksOptions[ix].map(y => {
          if (
            !bestOption ||
            this.isChamp(bestOption.city) && !this.isChamp(y.city) ||
            y.irace < bestOption.irace && !this.isChamp(y.city) ||
            (y.irace <= bestOption.irace && y.icity > bestOption.icity) ||
            (y.irace <= bestOption.irace && y.imatch > bestOption.imatch)
          ) {
            bestOption = y;
          }
        })
        if (bestOption) {
          x.campaign = `${bestOption.city} ${bestOption.imatch+1}`;
          if (!this.isChamp(bestOption.city)) {
            x.campaignNum = bestOption.irace+1;
          }
        } else {
          x.campaign = `Not in campaign`;
        }
      })

      // smart guide
      let matchesScore = [];
      this.campaign.map((city, icity) => {
        if (city.name.startsWith("SN") || city.name.startsWith("YB")) return;
        city.matches.map((match, imatch) => {
          let includes = [];
          let indexSum = 0;
          
          match.trackset.map((track, itrack) => {
            if (currentCodes.includes(track)) {
              includes.push(track)
              indexSum += itrack
            }
          })
          matchesScore.push({
            name: city.name,
            icity,
            imatch,
            indexSum,
            includes
          })
        })
      })


      matchesScore.sort(function(a, b) {
        if (b.includes.length !== a.includes.length) {
          return b.includes.length - a.includes.length;
        } else {
          return a.indexSum - b.indexSum;
        }
      });

      let currentCodes2 = JSON.parse(JSON.stringify(currentCodes));
      let clearMatches = [];
      matchesScore.map((x, ix) => {
        if (currentCodes2.length > 0);
        let found = x.includes.find(y => {
          if (currentCodes2.includes(y)) {
            return true;
          }
        })
        if (found) {
          clearMatches.push(x);
          x.includes.map (y => {
            currentCodes2 = currentCodes2.filter(z => z !== y);
          })
        }
      })

      // console.log(clearMatches);
      this.smartCampaign = clearMatches;

      // this.showCarsFix = false;
      // this.$nextTick().then(() => {
      //   this.showCarsFix = true;
      // })

    },
    updateOptions() {
      this.optionsDialogActive = false;
      window.localStorage.setItem('tracks', JSON.stringify(this.currentTracks));
    },
    toggleSize() {
      this.inverted = !this.inverted;
      return
      if (this.carDetailsList.length > 2) {
        this.carDetailsList = this.carDetailsList.filter((x, ix) => ix < 2)
      } else {
        Array.from(Array(10)).map((_, i) => {
          this.carDetailsList.push(this.carDetailsList[1]);
        });
      }
    },
    deleteCar(index) {
      if (this.mode === 'challenges') {
        // only via dialog
        if (this.cgCurrentRound === 'd') {
          this.cgDashSolutionClick(null, this.cgDashSolutionsDialogRound, this.tuneDialogCarIndex);
          this.tuneDialogActive = false;
          return;
        } else if (this.tuneDialogisOppo) {
          this.tuneDialogRace.car = undefined;
          this.tuneDialogRace.rid = undefined;
          this.calcRaceResult(this.tuneDialogRace);
        } else {
          this.tuneDialogRace.carIndex = undefined;
        }
        this.tuneDialogActive = false;
        // this.showCarsFix = false;
        // this.$nextTick().then(() => {
        //   this.showCarsFix = true;
        // })
        return;
      }
      this.isReviewing = false;
      let carToDel = this.carDetailsList.find((x, ix) => ix === index);
      if (carToDel.dataToSave) {
        // propt before?
      }

      this.carDetailsList = this.carDetailsList.filter((x, ix) => ix !== index);

      // this.showCarsFix = false;
      // this.$nextTick().then(() => {
      //   this.showCarsFix = true;
      // })
      this.updateCarLocalStorage();
      this.tuneDialogActive = false;
    },
    openDialogTrackSearch(backToOptions = true, type) {
      this.T_S._g_track.dialog = true;
      this.T_S._g_track.mode = this.mode;
      this.T_S._g_track.close = this.closeDialogTrackSearch;
      this.T_S._g_track.toggleTrack = this.toggleTrack;
      this.T_S._g_track.pushCpSuggest = this.pushCpSuggest;

      this.optionsDialogActive = false;
      this.backToOptionsDialog = backToOptions;
      if (type === 'king') this.kingAddindTrack = true;
    },
    closeDialogTrackSearch() {
      this.kingAddindTrack = false;
      this.T_S._g_track.dialog = false;
      if (this.backToOptionsDialog) this.openMainDialog();
      this.updateOptions();
    },
    closeTune() {
      if (this.isReviewing) return;
      this.tuneDialogActive = false;
      this.mraEditing = false;
      this.mraEditInput = null;
      // this.$store.commit("SHOW_TUNE", false);
      
    },
    addCar(newCar) {
      if (this.carDetailsList.length < this.maxCarNumber) {
        newCar.softId = this.nextId;
        newCar.TCode = Vue.getTCod(newCar.rid, newCar.selectedTune);
        newCar.class = Vue.all_carsObj[newCar.rid].class;
        newCar.rq = Vue.all_carsObj[newCar.rid].rq;
        newCar.rn = Vue.rn_to_rid.indexOf(newCar.rid);
        this.carDetailsList.push(newCar);
        this.nextId++;

        if (this.carDetailsList.length >= this.maxCarNumber) {
          this.searchFilterDialog = false;
        }

        this.updateCarLocalStorage();
      }
    },
    addCarCg(newCar, isFromJson = false) {
      let race = this.cgRound.races[this.cgRaceSelected];
      this.cgFilterDialog = false;


      // this.cgResolveIfDownloadRidOrNot(newCar.rid, null, null, this.cgAddingOppoCar);
      // let found = Vue.all_cacheObj[newCar.rid];
      // if (!found) {
      //   if (isFromJson) console.log(`!found`);
      //   Vue.all_cacheObj[newCar.rid] = { rid: newCar.rid };
      // }

      if (this.cgAddingOppoCar) {
        // adding oppo
        Vue.set(race, "rid", newCar.rid);
        Vue.set(race, "car", newCar);
        if (isFromJson) console.log(`this.cgAddingOppoCar`);
      } else if (this.cgAddingYouCar) {
        let found = race.cars.findIndex(x => x.rid === (race.cars[race.carIndex] || {}).rid && x.selectedTune === undefined);
        if (found > -1) {
          race.carIndex = found;
          if (isFromJson) console.log(`race.carIndex ${race.carIndex} ${(race.cars[race.carIndex] || {}).rid}`);
        } else {
          if (isFromJson) console.log(`found`);
          race.cars.push( { rid: newCar.rid, isFront: true } );
          race.carIndex = race.cars.length-1;
          // Vue.set(race.cars[race.carIndex], "photo", Vue.carPhoto(newCar));
          // Vue.set(race.cars[race.carIndex], "car", JSON.parse(JSON.stringify(newCar)));
          // Vue.set(race.cars[race.carIndex], "color", Vue.resolveClass(race.cars[race.carIndex].car.rq, race.cars[race.carIndex].car.class, "color"));
          if (isFromJson) console.log(race.cars[race.carIndex]);
        }
      }
      // if (!isFromJson || !found) {
      //   this.downloadCar(newCar.rid, true);
      // }
      this.cgSaveRoundHand();
    },
    display(type, save = true) {
      if (type === "vertical") {
        this.inverted = true;
        this.compact = false;
      }
      if (type === "horizontal") {
        this.inverted = false;
        this.compact = false;
      }
      if (type === "horizontal2") {
        this.inverted = false;
        this.compact = true;
      }
      if (save) {
        window.localStorage.setItem('display', type);
      }
    },
    colorsChange(type, save = true) {
      if (type === "medals") {
        this.fullColors = false;
      }
      if (type === "full") {
        this.fullColors = true;
      }
      if (save) {
        window.localStorage.setItem('colors', type);
      }
    },
    changeMode(mode, save = true) {
      this.optionsDialogActive = false;
      this.kingDialog = false;
      this.kingFixed = false;
      this.showPoints = false;
      Vue.set(this.cgRound, "rqFill", 0);

      setTimeout(() => {
        this.mode = mode;
        if (save) {
          window.localStorage.setItem('mode', mode);
        }
        // this.changedMode();
      }, 100);
    },
    changedMode() {
      if (this.mode === "compare" && this.currentTracks.length === 0) {
        // from local storage
        let tracks = window.localStorage.getItem("tracks");
        if (tracks) {
          tracks = JSON.parse(tracks);
          if (typeof tracks === 'object') {
            tracks = tracks.map(x => `${x.id}_a${x.surface}${x.cond}`)
          }
          this.pushTrackSet(tracks);
        }
        if (this.currentTracks.length === 0) {
          this.pushTrackSet(this.tracksButtons[1].campaign[0].tracks);
        }

        let cars = window.localStorage.getItem("cars");
        if (cars) {
          Vue.set(this, "carDetailsList", []);
          this.prepareCars(JSON.parse(cars));
        }

      }
      if (this.mode === "compare") {
        this.searchFilterDialog = false;
      }

      if (this.mode === "challenges") {
        if (this.cgList.length === 0) {
          this.loadChallenges();
        }
      }
      if (this.mode === "events") {
        if (this.eventList.length === 0) {
          this.loadEvents();
        }
        if (this.eventTab === "hands") {
          this.openHandRankingDialog();
        }
      }
      if (this.mode === "clubs") {
        if (this.clubTracksGroups.length === 0) {
          this.loadClubs();
        }
        if (this.clubTab === "hands") {
          this.openHandRankingDialog();
        }
      }
    },
    newIndex(obj, isDialog = false, isTrack = false) {
      obj.current;
      obj.new;
      // this.closeTune();
      let arrName = "carDetailsList";
      if (isTrack) arrName = "currentTracks";

      while (obj.current < 0) {
        obj.current += this[arrName].length;
      }
      while (obj.new < 0) {
        obj.new = 0;
      }
      if (obj.new > this[arrName].length) {
        obj.new = this[arrName].length;
      }

      // Here element of 'obj.current' is removed and
      // pushed at 'obj.new' index
      this[arrName].splice(obj.new, 0, this[arrName].splice(obj.current, 1)[0]);
      if (isDialog) {
        this.tuneDialogCarIndex = obj.new;

        let width = Number(getComputedStyle(document.body).getPropertyValue("--cell-width").trim().slice(0,-2));
        if (this.compact) width = Number(getComputedStyle(document.querySelector(".Main_Compact")).getPropertyValue("--cell-width").trim().slice(0,-2));
        let height = 0;
        if (this.inverted) height = Number(getComputedStyle(document.querySelector(".Main_2")).getPropertyValue("--cell-height").trim().slice(0,-2));
        let dragN = obj.new < obj.current ? -1 : 1;
        let indexDiff = (obj.current + dragN) - obj.current;

        obj.pos = { dragLeft: 0, dragTop: 0 };
        obj.posOther = { dragLeft: 0, dragTop: 0 };
        if (this.inverted) {
          obj.pos.dragTop = (height * indexDiff * -1)
          obj.posOther.dragTop = (height * indexDiff * 1)
        } else {
          obj.pos.dragLeft = (width * indexDiff * -1)
          obj.posOther.dragLeft = (width * indexDiff * 1)
        }
      }
      
      this.updateCarLocalStorage();
      this.updateOptions();

      

      this.showCarsFix = false;
      this.$nextTick().then(() => {
        this.showCarsFix = true;

        if (obj.pos) {
          this.$nextTick().then(() => {
            let elmnt = document.querySelector('#Car_Layout'+obj.new);
            let elmntOther = document.querySelector('#Car_Layout'+obj.current);
            if (elmnt) {
              elmnt.style.setProperty("--drag-left", obj.pos.dragLeft );
              elmnt.style.setProperty("--drag-top", obj.pos.dragTop );
              if (obj.posOther) {
                elmntOther.style.setProperty("--drag-left", obj.posOther.dragLeft );
                elmntOther.style.setProperty("--drag-top", obj.posOther.dragTop );
              }
              setTimeout(() => {
                  elmnt.style.setProperty("--drag-left", 0 );
                  elmnt.style.setProperty("--drag-top", 0 );
                  if (obj.posOther) {
                    elmntOther.style.setProperty("--drag-left", 0 );
                    elmntOther.style.setProperty("--drag-top", 0 );
                  }
              }, 1);
              // this.$nextTick().then(() => {
              //   elmnt.style.setProperty("--drag-left", 0 );
              //   elmnt.style.setProperty("--drag-top", 0 );
              // })
            }
          })
        }
      })
    },
    getStatistics() {
      this.statisticsLoading = true;

      axios.get(Vue.preUrlCharlie + "/statisticsC")
      .then(res => {
        this.statisticsLoading = false;
        Vue.set(Vue.utils, "statistics", {
          ...Vue.utils.statistics,
          ...res.data
        });
      })
      .catch(error => {
        this.statisticsLoading = false;
        console.log(error);
      });

      return;

      axios.get(Vue.preUrl + "/statistics")
      .then(res => {
        Vue.utils.statistics = {
          ...Vue.utils.statistics,
          ...res.data
        };
      })
      .catch(error => {
        this.statisticsLoading = false;
        console.log(error);
      });
    },
    getLastest() {
      this.lastestLoading = true;

      // lastest cars
      axios.get(Vue.preUrl + "/lastest")
      .then(res => {
        this.lastestLoading = false;
        
        // Vue.utils.highlightsUsers = Vue.resolveHighlightsUsers(res.data);

        // this.lastestList = res.data.find(x => x.id === 'lastestcars').value;

        // let incomingCars = res.data.find(x => x.id === 'newCars').value;
        // if (incomingCars && incomingCars.length > 0) {
        //   let rids = Vue.all_carsArr.map(x => x.rid);

        //   incomingCars.map(car => {
        //     if (!!(car.photoId && car.rq && car.onlyName && car.brand && car.country && car.year && car.clearance && car.topSpeed && car.hand && car.drive && car.tyres && car.weight && car.tags && car.bodyTypes && car.fuel && car.seats && car.engine)) {
        //       if (!rids.includes(car.rid)) {
        //         this.all_cars.push(car);
        //       }
        //     }
        //   })

        //   // this.all_cars = this.all_cars.filter((value, index, self) =>
        //   //   index === self.findIndex((t) => (
        //   //     t.rid === value.rid
        //   //   ))
        //   // )
        //   this.all_cars.sort((a,b) => {
        //     return b.rq - a.rq;
        //   })

        //   this.recheckCarDetailsList();
        // }

        let mraData = res.data.find(x => x.id === 'mra').value;
        Vue.all_carsArr.map(x => {
          Vue.set(x, "mra", mraData[x.rid] || x.mra);
        })
        this.carDetailsList.map(x => {
          Vue.set(x, "mra", mraData[x.rid] || x.mra);
        })



      })
      .catch(error => {
        this.lastestLoading = false;
        console.log(error);
      });

    },
    updateCarLocalStorage() {
      let toSave = this.carDetailsList.map(x => { 
        return {
          rid: x.rid,
          selectedTune: x.selectedTune
        }
      })

      window.localStorage.setItem('cars', JSON.stringify(toSave));
    },
    prepareCars(cars) {
      // let result = [];
      if (cars && cars.length > 0) {
        Vue.set(this, "carDetailsList", []);
        
        cars.map(y => {
          let found = Vue.all_carsObj[y.rid];
          if (found) {
            this.addCar({ rid: y.rid, selectedTune: y.selectedTune });
          }
          // } else {
          //   result.push({
          //     rid: y.rid,
          //     selectedTune: y.selectedTune,
          //     class: "?",
          //     rq: null,
          //     onlyName: "",
          //     brand: "",
          //     year: null,
          //     abs: true,
          //     tcs: true,
          //     clearance: null,
          //     country: null,
          //     topSpeed: null,
          //     acel: null,
          //     hand: null,
          //     drive: null,
          //     tyres: null,
          //     mra: null,
          //     weight: 1000,
          //     name: "",
          //     tags: [],
          //     prize: false,
          //     bodyTypes: [],
          //     fuel: "Petrol",
          //     seats: "1",
          //     engine: "Mid",
          //     brake: null
          //   });
          //   result[result.length-1].softId = this.nextId;
          //   this.nextId++;
          // }
        })
        
      }
      // Vue.set(this, "carDetailsList", result);
      // this.downloadDataCars(true);
    },
    recheckCarDetailsList() {
      this.carDetailsList.map((car, index) => {
        if (car.clearance === null) {
          let found = Vue.all_carsObj[car.rid];
          Vue.set(this.carDetailsList, index, {
            ...car,
            ...(JSON.parse(JSON.stringify(found)))
          })
        }
      })
      if (this.carDetailsList.length > 0) {
        // this.showCarsFix = false;
        // this.$nextTick().then(() => {
        //   this.showCarsFix = true;
        // })
      }
    },
    saveAll(saveBankAfter = false) {
      return;
      this.saveLoading = true;


      let simplifiedCars = [];
      if (this.mode === 'challenges') {
        Object.keys(Vue.all_cacheObj).map(rid => {
          if (Vue.all_cacheObj[rid].dataToSave) {
            simplifiedCars.push({
              rid: rid,
              data: Vue.all_cacheObj[rid].dataToSave
            });
          }
        })
      } else {
        this.carDetailsList.map(x => {
          if (x.dataToSave) {
            simplifiedCars.push({
              rid: x.rid,
              data: x.dataToSave
            });
          }
        });

      };

      if (simplifiedCars.length === 0) {
        if (saveBankAfter) {
          this.cgSaveBank();
        }
        this.saveLoading = false;
        return;
      };

      axios.post(Vue.preUrl + "/update", simplifiedCars)
      .then(res => {
        this.needSaveChange(false);
        this.clearDataToSave();
        if (this.mode === 'compare') {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            correct: true,
            text: this.$t('m_saveSuccess')
          });
        }
        if (saveBankAfter) {
          this.cgSaveBank();
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.saveLoading = false;
      });

    },
    saveImport() {
      this.saveLoading = true;
      let simplifiedCars = [];
      
      simplifiedCars.push({
        rid: this.carDetailsList[0].rid,
        data: this.carDetailsList[0].data
      });

      simplifiedCars = JSON.parse(JSON.stringify(simplifiedCars));
      Object.keys( simplifiedCars[0].data[Object.keys( simplifiedCars[0].data )[0]].times ).forEach(function (track) {
        
        if (track.substr(track.length -4, 2) !== "_a" ) {
          delete simplifiedCars[0].data[Object.keys( simplifiedCars[0].data )[0]].times[track];
        }

      })


      axios.post(Vue.preUrl + "/import", simplifiedCars)
      .then(res => {
        this.needSaveChange(false);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: this.$t('m_saveSuccess')
        });
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.saveLoading = false;
      });

    },
    downloadDataCars(forceClassic = false, predict = false) {
      return;
      this.downloadLoading = true;
      let simplifiedCars = [];
      let origMode = this.mode;

      if (this.mode === 'compare' || forceClassic) {
        this.carDetailsList.map(x => {
          simplifiedCars.push(x.rid);
        });
      } else if (this.mode === 'challenges') {
        this.cgRidsToDownload;
        // Object.keys(Vue.all_cacheObj).map(rid => {
        //   if (Vue.all_cacheObj[rid].rid && !Vue.all_cacheObj[rid].data) {
        //     simplifiedCars.push(rid);
        //   }
        // })
      }
      simplifiedCars = [...new Set(simplifiedCars)];
      simplifiedCars = simplifiedCars.map(x => { return { rid: x } });

      if (simplifiedCars.length === 0) {
        this.downloadLoading = false;
        this.checkAnnouncement();
        if (this.mode === 'challenges') {
          setTimeout(() => {
            this.cgResolveRqFill();
          }, 100);
        }
        return;
      }

      let url = Vue.preUrl + "/cars";
      url = this.finalizeUrl(url);

      if (predict) {
        let rids = JSON.parse(JSON.stringify(simplifiedCars));
        simplifiedCars = {
          rids: rids,
          predictObj: {
            tracks: this.currentTracks.map(x => x.code),
            cars: this.carDetailsList.map(x => {
              return {
                rid: x.rid,
                selectedTune: x.selectedTune
              }
            })
          },
        }
        if (predict === "force") {
          simplifiedCars.predictObj.force = true;
        }
      }

      axios.post(url, simplifiedCars)
      .then(res => {        
        this.applyNewData(res.data, this.mode === 'challenges', origMode);
        if (predict) {
          this.containPredictedTimes = true;
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.downloadLoading = false;
        this.checkAnnouncement();
      });
    },
    downloadCar(rid, isJson = false) {
      return;
      this.downloadLoading = true;
      let origMode = this.mode;

      let url = Vue.preUrl + "/car/" + rid;
      url = this.finalizeUrl(url);
      if (isJson) {
        this.cgJsonDownloadRids.push(rid);
      }

      axios.get(url)
      .then(res => {
        if (isJson) {
          this.cgJsonDownloadRids = this.cgJsonDownloadRids.filter(x => x !== rid);
        }
        if (this.mode === 'compare') {
          if (
              res.data === "" ||
              !res.data.data ||
              (!res.data.data["233"] && !res.data.data["323"] && !res.data.data["332"] && !res.data.data["111"]) ||
              (
                (!res.data.data["233"] || !res.data.data["233"].times) &&
                (!res.data.data["323"] || !res.data.data["323"].times) &&
                (!res.data.data["332"] || !res.data.data["332"].times) &&
                (!res.data.data["111"] || !res.data.data["111"].times)
              )
          ) {
            let car = this.carDetailsList.find(x => {
              return x.rid === rid
            });
            Vue.set(car, "isEmpty", true);
            if (res && res.data) {
              this.applyNewData([res.data], false, origMode);
            }
          } else {
            this.applyNewData([res.data], false, origMode);
          }
        } else {
          this.applyNewData([res.data], false, origMode);
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.downloadLoading = false;
      });
    },
    applyNewData(newData, isCgInitial = false, origMode) {
      return;
      let needReload = false;
      if (origMode === 'challenges') {
        newData.map(y => {
          if (y.data) Vue.set(Vue.all_cacheObj[y.rid], "data", y.data);
          if (y.users) Vue.set(Vue.all_cacheObj[y.rid], "users", y.users);
          if (y.reviews) Vue.set(Vue.all_cacheObj[y.rid], "reviews", y.reviews);
        })
      } else {
        this.carDetailsList.map(x => {
          newData.map(y => {
            if (x.rid === y.rid) {
              if (y.data && !x.data) Vue.set(x, "data", y.data);
              if (y.data && x.data) {
                Vue.set(x, "data", window._merge(x.data, y.data));
                needReload = true;
              }
              if (y.users) Vue.set(x, "users", y.users);
              if (y.reviews) Vue.set(x, "reviews", y.reviews);
            }
          })
        });
        if (needReload) {
          this.carDetailsList.splice();
          // this.showCarsFix = false;
          // this.$nextTick().then(() => {
          //   this.showCarsFix = true;
          // })
        }
      }


      if (this.mode === 'challenges' && this.cgRound.date) {
        this.downloadLoading = false;
        this.cgRound.races.map(race => {
          this.calcRaceResult(race, isCgInitial);
        })
      }
    },
    sharePrint() {
      this.tempWindowWidth = this.windowWidth;
      this.windowWidth = 1300;
      this.pngLoading = true;
      window.scrollTo({ top: 0 });
      let vm = this;
      let _width;
      let _height;
      let c_container = document.querySelector('#App_PrintContainer');
      let currentCanvas = document.querySelector('#printCanvas');

      let boxName = ".Main_Body";
      if (this.mode === 'challenges' || this.mode === 'events' || this.mode === 'clubs') boxName = ".Cg_Layout";

      document.querySelector(".App_Layout").classList.add("App_isPrinting");
      let pose = document.querySelector(boxName);
      pose.classList.add("Main_BodyPrint");

      if (this.mode === 'compare') {
        c_container.classList.add("App_PrintContainerShow");
        let mainLayout = document.querySelector(".Main_Layout");
        let reduceWidth = 0;
        let reduceHeight = 0;
        let carlistContainer = document.querySelector(".Main_CarList");
        let credits = document.querySelector(".Main_PrintCreditsBottom");
        let backTopContainer = document.querySelector(".Main_Backtop");
        if (!mainLayout.classList.contains("Main_2")) {
          reduceHeight = pose.clientHeight - carlistContainer.clientHeight - credits.clientHeight;
        } else {
          reduceHeight = pose.clientHeight - backTopContainer.clientHeight - carlistContainer.clientHeight - credits.clientHeight;
        }
        _width = (pose.clientWidth - reduceWidth) * 1.3;
        _height = (pose.clientHeight - reduceHeight) * 1.3;

      } else if (this.mode === 'challenges') {
        _width = (pose.clientWidth) * 1.3;
        _height = (pose.clientHeight) * 1.3;
      } else if (this.mode === 'events' || this.mode === 'clubs') {
        let reduceHeight = 0;
        let box1 = document.querySelector(".Cg_Header");
        let box2;
        if (this.mode === 'events') box2 = document.querySelector(".Cg_Mid");
        if (this.mode === 'clubs') box2 = document.querySelector(".Clubs_Mid");
        reduceHeight = pose.clientHeight - box1.clientHeight - box2.clientHeight;
        _width = (pose.clientWidth) * 1.3;
        _height = (pose.clientHeight - reduceHeight) * 1.3;
      }
      
      let options = {
        backgroundColor: "#333",
        canvas: currentCanvas,
        scale: 1.3,
        width: _width,
        height: _height,
        windowWidth: _width,
        windowHeight: _height,
      }

      currentCanvas.setAttribute("width", `${_width}`);
      currentCanvas.setAttribute("height", `${_height}`);

      setTimeout(() => {
        this.runSharePrint(pose, options, c_container, currentCanvas, boxName);
      }, 10);
      
    },
    runSharePrint(pose, options, c_container, currentCanvas, boxName) {
      let vm = this;

      import('html2canvas').then(html2canvas => {

        html2canvas.default(pose, options).then(function(canvas) {

          if (window.ReImg) {
            vm.afterRunSharePrint(c_container, currentCanvas, boxName);
          } else {
            window.importReimg();
            window.importReimgPromise.then(res => {
              vm.afterRunSharePrint(c_container, currentCanvas, boxName);
            })
          }

        });

      }).catch(e => {console.log("load html2canvas failed", e)})
    },
    afterRunSharePrint(c_container, currentCanvas, boxName) {
      window.ReImg.fromCanvas(currentCanvas).downloadPng(`TDR_${new Date().toISOString().slice(0,-5)}.png`)

      c_container.classList.remove("App_PrintContainerShow");
      document.querySelector(".App_Layout").classList.remove("App_isPrinting");
      document.querySelector(boxName).classList.remove("Main_BodyPrint");
      this.windowWidth = this.tempWindowWidth;
      this.pngLoading = false;
    },
    generateUrl(isForTemplate = false) {
      let result = `${window.location.origin}?`;
      if (isForTemplate) result = '';

      if (this.mode === 'compare') {
        result += `share=`;
        this.currentTracks.map(x => {
          result += `~K${x.id}_a${x.surface}${x.cond}`
        });
        this.carDetailsList.map(x => {
          result += `~C${x.rid}${x.selectedTune ? '~T'+x.selectedTune : '' }`
        });
      } else if (this.mode === 'challenges') {
        result += `cg=`;
        result += `~G${this.cg.date}~R${this.cgCurrentRound+1}`
      } else if (this.mode === 'events') {
        result += `event=`;
        result += `~G${this.eventCurrentId}`
      } else if (this.mode === 'clubs') {
        result += `clubs`;
      }

      if (result.length > 2045) {
        // não dá
      }

      if (isForTemplate) {
        return result
      } else {
        this.shareUrl = result.replaceAll("+", "%2B").replaceAll("&", "%26");
      }

    },
    copyUrl() {
      var copyText = document.getElementById("shareLinkField");
      copyText.select();
      copyText.setSelectionRange(0, 99999); /* For mobile devices */
      navigator.clipboard.writeText(copyText.value);
      this.copyUrlSucess = true;
      setTimeout(() => { this.copyUrlSucess = false}, 1500);
    },
    generateCarsList() {
      let result = "";
      let list = [];
      this.carDetailsList.map(x => {
        list.push(`RQ${x.rq} ${Vue.all_carsObj[x.rid].name}`)
      });
      list = [...new Set(list)];

      this.shareListCars = list.join("\n");
    },
    copyList() {
      var copyText = document.getElementById("shareListField");
      copyText.select();
      copyText.setSelectionRange(0, 99999); /* For mobile devices */
      navigator.clipboard.writeText(copyText.value);
      this.copyListSucess = true;
      setTimeout(() => { this.copyListSucess = false}, 1500);
    },
    decodeTemplateString(template, pushToWork = false) {

      let decoded = Vue.decodeTdr(template)

      let carsFromQuery = decoded.cars;
      let tracksFromQuery = decoded.tracks;

      if (this.$route.query && this.$route.query.share) {
        this.$router.replace({ query: null });
      }

      if (pushToWork) {
        if (tracksFromQuery.length > 0) {
          this.clearAllTracks()
          this.pushTrackSet(tracksFromQuery);
        }
        Vue.set(this, "carDetailsList", []);
        this.prepareCars(carsFromQuery);
        this.updateOptions();
        this.updateCarLocalStorage();

      }

      // this.showCarsFix = false;
      // this.$nextTick().then(() => {
      //   this.showCarsFix = true;
      // });

    },
    finalizeUrl(url) {
      let auth = window.localStorage.getItem("auth");
      let dt = window.localStorage.getItem("_dt");
      
      if (dt) {
        dt = Number(dt) + (60*60*1000) > new Date().getTime()
      }
      if (auth || dt) {
        return url + `?auth=${auth || new Date().getTime()}`
      } else {
        return url;
      }
    },
    needSaveChange(val) {
      this.needSave = val;

      if (val) {
        window.onbeforeunload = function(){
          return 'Are you sure you want to leave?';
        };
      } else {
        window.onbeforeunload = null;
      }
      this.$store.commit('BEFOREUNLOAD_TOUCH');
    },
    outsideClick() {
      this.$store.commit("HIDE_DETAIL");
      if (this.mode !== "events" && this.mode !== "clubs") {
        this.showPoints = false;
      }
    },
    resolveChangeTime(car, NEW, number, tune) {
      if (!car) return;

      let vm = this;
      let track = `${NEW.id}_a${NEW.surface}${NEW.cond}`;

      if (!car.data) Vue.set(car, "data", {});
      if (!car.data[tune]) Vue.set(car.data, tune, {});
      if (!car.data[tune].times) Vue.set(car.data[tune], "times", {});
      if (!car.data[tune].times[track]) Vue.set(car.data[tune].times, track, {});
      /**/ if (!car.dataToSave) Vue.set(car, "dataToSave", {});
      /**/ if (!car.dataToSave[tune]) Vue.set(car.dataToSave, tune, {});
      /**/ if (!car.dataToSave[tune].times) Vue.set(car.dataToSave[tune], "times", {});
      /**/ if (!car.dataToSave[tune].times[track]) Vue.set(car.dataToSave[tune].times, track, {});

      Vue.set(car.data[tune].times[track], "t", number);
      Vue.set(car.data[tune].times[track], "u", vm.user.username);
      Vue.set(car.data[tune].times[track], "down", []);
      Vue.set(car.data[tune].times[track], "up", []);
      delete car.data[tune].times[track].isTimePredicted;
      /**/ Vue.set(car.dataToSave[tune].times[track], "t", number);

      if (!car.users || !car.users.includes(vm.user.username)) {
        Vue.set(car, "users", car.users && car.users.length > 0 ? [...car.users, vm.user.username] : [vm.user.username]);
      }
      vm.needSaveChange(true);
    },
    changeTuneCar(car, newTune, fromRow = false) {

      if (newTune === car.selectedTune) {
        newTune = undefined
      }

      if (this.mode === 'challenges' && this.tuneDialogActive) {
        this.cgChangeTuneYou(this.tuneDialogRace, newTune);
      } else {
        Vue.set(car, "selectedTune", newTune);
        Vue.set(car, "TCode", Vue.getTCod(car.rid, newTune));
        if (!fromRow) {
          // this.showCarsFix = false;
          // this.$nextTick().then(() => {
          //   this.showCarsFix = true;
          // })
        }
        this.updateCarLocalStorage();
        this.showPoints = false;
      }

    },
    changeStatCar(car, type, value) {
      return;
      let selectedTune = car.selectedTune;

      if (this.mode === 'challenges')  {
        car = Vue.all_cacheObj[car.rid];
      }

      if (!car.data) Vue.set(car, "data", {});
      if (!car.data[selectedTune]) Vue.set(car.data, selectedTune, {});
      if (!car.data[selectedTune].info) Vue.set(car.data[selectedTune], "info", {});
      if (!car.data[selectedTune].info[type]) Vue.set(car.data[selectedTune].info, type, {});
      /**/ if (!car.dataToSave) Vue.set(car, "dataToSave", {});
      /**/ if (!car.dataToSave[selectedTune]) Vue.set(car.dataToSave, selectedTune, {});
      /**/ if (!car.dataToSave[selectedTune].info) Vue.set(car.dataToSave[selectedTune], "info", {});
      /**/ if (!car.dataToSave[selectedTune].info[type]) Vue.set(car.dataToSave[selectedTune].info, type, {});

      Vue.set(car.data[selectedTune].info[type], "t", value);
      Vue.set(car.data[selectedTune].info[type], "u", this.user.username);
      /**/ Vue.set(car.dataToSave[selectedTune].info[type], "t", value);
      this.needSaveChange(true);

    },
    changedTune(car) {
      this.updateCarLocalStorage();
      this.showPoints = false;
    },
    openSaveToGalleryDialog() {
      this.clearSaveToGallery();
      this.computeTemplateToSave();
      this.saveToGalleryDialog = true;
      this.shareDialog = false;
      setTimeout(() => {
        try {
          document.querySelector("#Main_SaveGalleryName").focus();  
        } catch (error) {}
      }, 10);
    },
    closeSaveToGalleryDialog() {
      this.saveToGalleryDialog = false;
    },
    clearSaveToGallery() {
      Vue.set(this, "saveToGalleryModel", {
        name: null,
        type: "Other",
        types: [
          "Best of",
          // "Trackset",
          "Event",
          "Other",
        ],
        minrq: null,
        maxrq: null,
        save_rq: true,
        minyear: null,
        maxyear: null,
        save_year: true,
        drive: [],
        save_drive: false,
        brand: [],
        save_brand: false,
        country: [],
        save_country: false,
        class: [],
        save_class: true,
        clearance: [],
        save_clearance: false,
        tyre: [],
        save_tyre: false,
        tag: [],
        save_tag: false
      });
    },
    computeTemplateToSave() {
      let t = this.saveToGalleryModel;
      let taaag = {};
      let rids = [];
      this.carDetailsList.map((car, icar) => {
        rids.push(car.rid);
        if (!t.minrq || car.rq < t.minrq) t.minrq = car.rq;
        if (!t.maxrq || car.rq > t.maxrq) t.maxrq = car.rq;
        if (!t.minyear || Vue.all_carsObj[car.rid].year < t.minyear) t.minyear = Vue.all_carsObj[car.rid].year;
        if (!t.maxyear || Vue.all_carsObj[car.rid].year > t.maxyear) t.maxyear = Vue.all_carsObj[car.rid].year;
        t.drive.push(Vue.all_carsObj[car.rid].drive);
        t.brand.push(Vue.all_carsObj[car.rid].brand);
        t.country.push(Vue.all_carsObj[car.rid].country);
        t.class.push(Vue.all_carsObj[car.rid].class);
        t.clearance.push(Vue.all_carsObj[car.rid].clearance);
        t.tyre.push(Vue.all_carsObj[car.rid].tyres);
        Vue.all_carsObj[car.rid].tags.map(y => {
          if (!taaag[y]) taaag[y] = 0;
          taaag[y] += 1;
        })
      })

      


      Object.keys(taaag).forEach(key => {
        if (taaag[key] === this.carDetailsList.length) {
          t.tag.push(key);
        }
      })
      Object.keys(t).forEach(key => {
        if (Array.isArray(t[key])) {
          if (key !== "types") {
            t[key] = [...new Set(t[key])]
            if (t[key].length > 0 && t[key].length < 3) {
              t[`save_${key}`] = true
            }
          }
        }
      })

      if (t.class.length === 1 &&
          t.drive.length < 3 &&
          t.clearance.length < 3 &&
          t.tyre.length < 3)
      {
        t.type = "Best of";
      }
      rids = [...new Set(rids)]
      if (rids.length === 1) {
        t.type = "Other";
        t.name = this.carDetailsList[0].name
      }
    },
    saveToGallery() {
      let t = this.saveToGalleryModel;
      if (!t.name || t.name.length < 3) {
        this.putSaveToGalleryError("Type a title");
        return;
      }


      let vm = this;
      let body = {
        name: t.name,
        type: t.type,
        template: vm.generateUrl(true)
      };
      Object.keys( t ).forEach( key => {
        if (key.includes("save_")) {
          if (t[key] === true) {
            if (key !== "save_rq" && key !== "save_year") {
              body[key.substr(5)] = t[key.substr(5)]
            } else {
              body[`min${key.substr(5)}`] = t[`min${key.substr(5)}`];
              body[`max${key.substr(5)}`] = t[`max${key.substr(5)}`];
              // rq or year
            }
          }
        }
      })

      this.saveToGalleryLoading = true;
      // console.log(body);

      axios.post(Vue.preUrl + "/saveTemplate", body)
      .then(res => {
        this.closeSaveToGalleryDialog();
        vm.$store.commit("LIBRARY_NEW_DIALOG", {});
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: this.$t('m_saveSuccess')
        });
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.saveToGalleryLoading = false;
      });

    },
    putSaveToGalleryError(msg) {
      this.$store.commit("DEFINE_SNACK", {
        error: true,
        text: msg
      });
      this.saveToGalleryError = true;
      setTimeout(() => { this.saveToGalleryError = false}, 1500);
    },
    mutateTemplate(config, isDelete) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;

        axios.post(Vue.preUrl + `/${isDelete ? "delete" : "approve" }Template`, config)
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.$store.commit("REFRESH_LIBRARY", {});
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            correct: true,
            text: isDelete ? vm.$t('m_deleteSuccess') : vm.$t('m_approveSuccess')
          });
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
          if ((error.response || {}).status === 401) {
            vm.$store.commit('OPEN_LOGIN');
          }
        })
        .then(() => {
          vm.confirmDelete.loading = false;
        });

      }

      this.confirmDelete = {
        dialog: true,
        msg: `${isDelete ? "Deleting" : "Approving" } template "${config.name}" by ${config.user}. Are you sure?`,
        actionLabel: `${isDelete ? "Delete" : "Approve" }`,
        action: action,
        loading: false,
        classe: `${isDelete ? "D_ButtonRed" : "D_ButtonGreen" }`
      }
    },
    checkMemoryFromStorage() {
      Array.from(Array(50)).map((_, i) => {
        this.memory.push(null);
      });
      this.memory = this.memory.map((m, index) => {
        let found = window.localStorage.getItem(`m${index}`);
        if (found) {
          if (found.startsWith("share")) {
            // old version
            return {
              template: found,
              name: `Memory #${index+1}`,
              ...Vue.decodeTdr(found)
            };
          } else if (found.startsWith("{")) {
            let obj = JSON.parse(found);
            return {
              ...obj
            }
          } else {
            return null;
          }
        } else {
          return null;
        }
      })

    },
    loadMemory(index, e) {
      if (e.shiftKey) {
        // delete
        localStorage.removeItem(`m${index}`);
        Vue.set(this.memory, index, null);
      } else {
        this.decodeTemplateString(this.memory[index].template, true);
        this.updateOptions();
      }
    },
    saveMemory(index, e, keepName) {
      this.clearSaveToGallery();
      this.computeTemplateToSave();

      let name = `Memory #${index+1}`;
      if (this.memory[index] && this.memory[index].name && keepName) name = this.memory[index].name;

      let temp = {
        template: this.generateUrl(true),
        name: name,
        brand: this.saveToGalleryModel.brand,
        class: this.saveToGalleryModel.class,
        clearance: this.saveToGalleryModel.clearance,
        country: this.saveToGalleryModel.country,
        drive: this.saveToGalleryModel.drive,
        maxrq: this.saveToGalleryModel.maxrq,
        maxyear: this.saveToGalleryModel.maxyear,
        minrq: this.saveToGalleryModel.minrq,
        minyear: this.saveToGalleryModel.minyear,
        tag: this.saveToGalleryModel.tag,
        tyre: this.saveToGalleryModel.tyre
      }
      

      let colors = [];
      if (temp.class) {
        temp.class.map(c => {
          colors.push(Vue.resolveClass(0, c, "color"))
        })
      }

      temp = {
        ...temp,
        ...Vue.decodeTdr(temp.template),
        classesColors: colors
      }
      
      Vue.set(this.memory, index, temp);
      window.localStorage.setItem(`m${index}`, JSON.stringify(temp));

      if (e) {
        e.srcElement.classList.add("D_Button_Correct");
        setTimeout(() => {
          e.srcElement.classList.remove("D_Button_Correct");
        }, 1500);
      }
    },
    memoryAddNext() {
      let nextIndex = 0;
      nextIndex = this.memory.findIndex((m, index) => {
        if (m === null) return true;
      })
      this.saveMemory(nextIndex);
    },
    importMemory(json) {
      if (Array.isArray(json) && json.length === 50) {
        this.memory = json;
        json.map((item, index) => {
          if (item !== null) {
            window.localStorage.setItem(`m${index}`, JSON.stringify(item));
          }
        })
      }
    },
    renameMemoryDialogOpen(index) {
      this.memoryRenameDialog = true;
      this.memoryRenameNewNameIndex = index;
      this.memoryRenameNewName = `${(this.memory[index] || {}).name || ''}`;
      setTimeout(() => {
        try {
          document.querySelector("#Memory_Name").focus();  
          document.querySelector("#Memory_Name").select();
        } catch (error) {}
      }, 10);
    },
    renameMemoryDialogClose() {
      this.memoryRenameDialog = false;
      Vue.set(this.memory[this.memoryRenameNewNameIndex], "name", this.memoryRenameNewName);

      let found = window.localStorage.getItem(`m${this.memoryRenameNewNameIndex}`);
      if (found) {
        let obj = JSON.parse(found);
        obj.name = this.memoryRenameNewName;
        window.localStorage.setItem(`m${this.memoryRenameNewNameIndex}`, JSON.stringify(obj));
      }
    },
    askDeleteMemory(index) {
      let vm = this;

      let action = function() {
        vm.loadMemory(index, { shiftKey: true });
        vm.confirmDelete.dialog = false;
      }

      console.log(index);
      console.log(this.memory[index]);
      let name = `Memory #${index+1}`
      if (this.memory[index].name) name = this.memory[index].name;

      this.confirmDelete = {
        dialog: true,
        msg: `Delete memory '${name}'?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
    },
    askReplaceMemory(index) {
      let vm = this;

      let action = function() {
        vm.saveMemory(index, null, true);
        vm.confirmDelete.dialog = false;
      }

      console.log(index);
      console.log(this.memory[index]);
      let name = `Memory #${index+1}`
      if (this.memory[index].name) name = this.memory[index].name;

      this.confirmDelete = {
        dialog: true,
        msg: `Replace memory '${name}'?`,
        actionLabel: `Replace`,
        action: action,
        loading: false,
        classe: `D_ButtonGreen`
      }
    },
    clearDataToSave() {
      return;
      if (this.mode === 'challenges') {
        Object.keys(Vue.all_cacheObj).map(rid => {
          delete Vue.all_cacheObj[rid].dataToSave;
        })
      } else {
        this.carDetailsList.map(x => {
          delete x.dataToSave;
        });
      };
    },
    loadChallenges(resolveInitial = true) {
      this.cgLoading = true;

      axios.get(Vue.preUrlCharlie + "/searchCg")
      .then(res => {
        this.cgList = res.data.value;

        if ((this.user && this.user.mod) || this.usedToMod || import.meta.env.DEV) {
          this.cgList.push({
            "date": "proving_grounds_test",
            "name": "Proving Grounds: test"
          })
        }
        // if (this.user && this.user.mod && this.user.username === 'TiagoXavi') {
        //   this.cgList.push({
        //     "date": "a1",
        //     "name": "Proving Grounds: a1"
        //   })
        //   this.cgList.push({
        //     "date": "a2",
        //     "name": "Proving Grounds: a2"
        //   })
        //   this.cgList.push({
        //     "date": "a3",
        //     "name": "Proving Grounds: a3"
        //   })
        //   this.cgList.push({
        //     "date": "a4",
        //     "name": "Proving Grounds: a4"
        //   })
        // }

        this.styleCgList();
        this.cgBkpCat();
        if (resolveInitial && this.cgCurrentId && this.cgList.find(x => x.date === this.cgCurrentId)) {
          this.loadChallengeFull(this.cgCurrentId, this.cgCurrentRound);
        } else {
          this.cgLoading = false;
          this.cgCurrentRound = 0;
        }
      })
      .catch(error => {
        this.cgLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
    },
    loadChallengeFull(date, round, e) {
      if (e && e.shiftKey && this.user && this.user.canDelete && this.user.mod) {
        this.cgAskDelete(date);
        return;
      }
      this.cgLoading = true;
      this.cgSeletorDialog = false;
      this.cgSentForReview = false;

      axios.post(Vue.preUrl + "/getCgById", {
        date: date
      })
      .then(res => {
        this.cgLoadedAssets = [];
        let cg = this.cgList.find(x => x.date === date);
        Vue.updateInventory(res.data.inventory);
        Vue.updatePacks(res.data.packs);

        this.lookForChangedCars(res.data);
        if (cg.date === res.data.date) {
          Vue.set(cg, "rounds", res.data.rounds);
          Vue.set(cg, "info", res.data.info);
          this.cgNormalizeFormat(cg);
          this.cgCurrentRoundSum = res.data.startNumer || 0;
          Vue.set(cg, "startNumer", res.data.startNumer || 0);
          this.cgLoading = false;
          this.cgTabRoundMemory = null;
          this.loadCgRound(date, round);
          if (this.user && this.user.mod) {
            this.cgRaw = {
              name: cg.name,
              date: cg.date,
              info: cg.info
            };
            this.cgRaw = JSON.stringify(this.cgRaw, null, 2);
          }
        }
        this.cgResolveIcons();
        this.checkPreDoneRounds(res.data);
      })
      .catch(error => {
        console.log(error);
        this.cgLoading = false;
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
    },
    loadCgRound(id, round) {
      if (round === undefined) {
        let lastRound = window.localStorage.getItem(`cg_${id}`);
        if (lastRound) {
          if (lastRound === "d") round = "d";
          else round = Number(lastRound);
        }
      }
      if (isNaN(round) && round !== "d" && round !== "i") round = 0;

      this.cgSeletorDialog = false;
      this.cgRoundSelectorDialog = false;
      let cg = this.cgList.find(x => x.date === id);
      if (!cg) {
        return;
      }

      window.localStorage.setItem(`cg_${id}`, round);
      this.cg = cg;
      Vue.importDumbTimesFromCg(cg);

      this.cgTab = "round";
      if (round === "d") this.cgTab = "dashboard";

      if (round === "d" && !cg.rounds["d"]) {
        this.cgInitDashDefault();
      }
      if (round === "i") {
        this.cgTab = "info";
        this.cgInitInfo();
      }
      window.scrollTo({ top: 0 });
      this.cgCurrentId = cg.date;
      this.cgCurrentName = cg.name;
      if (!cg.rounds[round]) round = 0;
      this.cgCurrentRound = round;
      this.cgRound = cg.rounds[this.cgCurrentRound];
      if (this.cgRound.filter) {
        // fix different saved default 
        if (this.cgRound.filter.yearModel && this.cgRound.filter.yearModel[0] === 1930) {
          this.cgRound.filter.yearModel[0] = 1910;
        }
        if (this.cgRound.filter.yearModel && this.cgRound.filter.yearModel[1] === 2022) {
          this.cgRound.filter.yearModel[1] = 2026;
        }
        // if (this.cgRound.filter.yearModel && this.cgRound.filter.yearModel[1] === 2024) {
        //   this.cgRound.filter.yearModel[1] = 2025;
        // }
        if (this.cgRound.filter.rqModel && (this.cgRound.filter.rqModel[1] === 114 || this.cgRound.filter.rqModel[1] === 100 || this.cgRound.filter.rqModel[1] === 119)) {
          this.cgRound.filter.rqModel[1] = 120;
        }
        if (this.cgRound.filter.topSpeedModel && this.cgRound.filter.topSpeedModel[0] === 50) {
          this.cgRound.filter.topSpeedModel[0] = 25;
        }
      }

      this.cgRoundsNumber = cg.rounds.length;
      this.generateUrl();

      if (Array.isArray(this.cgRound.toApprove) && this.cgRound.toApprove.length > 0 && !this.cgRound.reservedTo && !this.cgRound.creator && !this.cgRound.lastAnalyze) {
        this.cgViewSubmit();
      } else {
        this.cgIsApproving = false;
      }
      if (this.cgNewSubmitByModTemplate) {
        this.cgRound = JSON.parse(JSON.stringify(this.cgNewSubmitByModTemplate));
      }
      this.cgNewSubmitByMod = false;
      this.cgApprovingIndex = 0;

      this.cgResolveFilter();
      this.cgUpdateLocalStorage();

      this.cgResolveRoundCars(false);
      this.checkRaceTimesNull();
      if (this.cgIsApproving) {
        this.loadCgRoundAsset(id, round);
      } else {
        this.pingAssetStatistic(id, round);
        this.cgResolveRoundCars();
      }
      setTimeout(() => {
        this.cgResolveRqFill();
      }, 100);

      this.lookForDeprecatedTracksInner();
    },
    cgResolveIfDownloadRidOrNot(rid, tune, track, isOppo) {
      if (tune === null || track === null) {
        // need full downloaded
      }
      // this.cgRidsToDownload.push(rid);

      // return if need download or not

      // debounce to downloadDataCars
      let result = Vue.timeCell(rid, tune, track);
      if (result === "!data") {
        if (!this.cgWatchDownloadCache) {
          const vm = this;
          vm.cgWatchDownloadCache = vm.$watch('Vue.utils.cacheLoading', (newValue, oldValue) => {
            // console.log(`cgWatchDownloadCache changed from ${oldValue} to ${newValue}`);
            if (newValue === false) {
              // after debouce?
              vm.cgRound.races.map(race => {
                vm.calcRaceResult(race, false);
              })
              vm.cgWatchDownloadCache();
              vm.cgWatchDownloadCache = null;
            }
          });
        }
        return false;
      }
      return true;
    },
    checkRaceTimesNull() {
      return;
      if (this.cgCurrentRound === 'd') return false;
      this.cgRound.races.map(race => {
        if (race.time !== null) return;
        if (!race.car || !race.car.selectedTune || !race.track) {
          race.time = null
          return;
        }

        let oppo = Vue.all_cacheObj[race.car.rid];
        let tryoppotime;
        try {
          tryoppotime = oppo.data[race.car.selectedTune].times[race.track].t
        } catch (error) {
          // nada
        }
        if (tryoppotime || tryoppotime <= 0) {
          if (race.time && race.time !== tryoppotime && this.cgRoundToSave.length > 0) {
            // commit the change to database
            this.cgRoundToSave.push({
              type: "oppoTime",
              time: tryoppotime,
              raceIndex: this.cgRound.races.indexOf(race)
            })
          }
          race.time = tryoppotime;
        }
      })
    },
    checkPreDoneRounds(data) {
      if (!this.user || !this.user.mod) return;
      data.rounds.map((round, iround) => {
        if (round.lastAnalyze) return;
        if (round.creator) return;
        let isPreDone = true; 
        round.races.find((race, irace) => {
          if (!race.rid || !race.track || !race.tune || (!race.time && race.time !== 0) ) {
            isPreDone = false;
            return true;
          }
        })
        if (isPreDone) {
          Vue.set(round, 'preDoneMod', true);
        }
      })
    },
    loadCgRoundAsset(id, round) {
      let roundId = `${id}_${round}`;
      if (this.cgLoadedAssets.includes(roundId)) return;
      if (this.cgBlockDownloadAssets) return;
      this.cgLoading = true;

      axios.get(Vue.preUrlCharlie + `/asset/${roundId}`)
      .then(res => {
        // load asset
        let votes = res.data.filter(x => x.sort.includes("votes_"));
        if (votes) {
          let realCgRound = this.cg.rounds[this.cgCurrentRound];
          if (Array.isArray(realCgRound.toApprove) && realCgRound.toApprove.length > 0) {
            votes.map(item => {
              let index = item.sort.substr(6);
              if (!index.includes("_")) return;
              index = index.split("_")[0];
              let username = item.sort.substr(6 + index.length + 1);
              if (realCgRound.toApprove[index] && realCgRound.toApprove[index].creator === username) {
                realCgRound.toApprove[index].downList = item.value.down;
                realCgRound.toApprove[index].upList = item.value.up;
              }
            })
          }
        }
        let assetCars = res.data.find(x => x.sort === 'cars');
        if (assetCars && Array.isArray(assetCars.value)) {
          assetCars.value.map((arrOfCars, ix) => {
            this.cgRound.races[ix].cars = arrOfCars;
          })
        }

        this.cgLoading = false;
        this.cgResolveRoundCars();
        this.cgLoadedAssets.push(roundId);
      })
      .catch(error => {
        this.cgLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.cgLoading = false;
      });

    },
    pingAssetStatistic(id, round) {
      let roundId = `${id}_${round}`;
      if (this.cgLoadedAssets.includes(roundId)) return;
      if (this.cgBlockDownloadAssets) return;

      axios.post(Vue.preUrlCharlie + `/pingStatistics`, {
        type: "cg",
        suffix: roundId
      })
      .then(res => {
        this.cgLoadedAssets.push(roundId);
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
      });

    },
    cgResolveRoundCars(download = true, retry = 0) {
      if (this.cgCurrentRound === "d") return;
      if (this.cgCurrentRound === "i") return;
      if (Vue.utils.lastestcars.length === 0) {
        if (retry > 20) return;
        console.log("retry", retry);
        setTimeout(() => {
          this.cgResolveRoundCars(download, retry+1)
        }, 500);
        return;
      }
      // let listRids = [];
      // let minCars = [];
      // let ridToPhotoId = {};


      this.cgRound.races.map(race => {
        this.cgResolveIfDownloadRidOrNot(race.rid, race.tune, race.track, true);
        // let found = Vue.all_cacheObj[race.rid];
        // if (!found) {
        //   Vue.all_cacheObj[race.rid] = { rid: race.rid };
        // }
      })


      // this.cgRound.races.map(race => {
      //   listRids.push(race.rid);
      //   let found = Vue.all_cacheObj[race.rid];
      //   if (!found) {
      //     Vue.all_cacheObj[race.rid] = { rid: race.rid };
      //   }
      //   race.cars.map(car => {
      //     listRids.push(car.rid)
      //   })
      // })
      // listRids = [...new Set(listRids)];
      // Vue.all_carsArr.map(x => {
      //   if (listRids.includes(x.rid)) {
      //     minCars.push(x)
      //   }
      //   if (x.photoId) {
      //     ridToPhotoId[x.rid] = x.photoId
      //   }
      // })

      this.cgRound.races.map(race => {
        let foundOppo = Vue.all_carsObj[race.rid];
        if (foundOppo) foundOppo = JSON.parse(JSON.stringify(foundOppo));
        Vue.set(race, "car", foundOppo);
        if (race.tune) Vue.set(race.car, "selectedTune", race.tune);

        race.cars.map((car, icar) => {
          // Vue.set(car, "photo", Vue.all_carsObj[car.rid].photo);
          // Vue.set(car, "car", JSON.parse(JSON.stringify(Vue.all_carsObj[car.rid])));
          // Vue.set(car, "color", Vue.all_carsObj[car.rid].color);
          // Vue.set(car.car, "selectedTune", car.tune);
        })

        // tracks
        this.resolveTrack(race, false);
        this.cgSortBankCars(race);

      })
      this.cgRemoveDuplicateSolution();
      // if (download) {
      //   this.downloadDataCars();
      // }
    },
    cgViewSubmit() {
      let realCgRound = this.cg.rounds[this.cgCurrentRound];
      if (!realCgRound.toApprove) return;
      this.cgIsApproving = true;

      if (Array.isArray(realCgRound.toApprove) && realCgRound.toApprove.length > 0) {
        if (!realCgRound.toApprove[this.cgApprovingIndex]) {
          // index not found
          this.cgApprovingIndex = 0;
        }
        this.cgApprovingLength = realCgRound.toApprove.length;
        this.cgRound = realCgRound.toApprove[this.cgApprovingIndex];
      }
    },
    cgChangeSubmit(factor) {
      this.cgApprovingIndex += factor;
      this.cgViewSubmit();
      Vue.set(this.cgRound, "rqFill", 0);
      this.cgResolveFilter();
      this.cgUpdateLocalStorage();
      this.cgResolveRoundCars(false);
    },
    resolveTrack(race, calcResult = true, isRace = true) {
      if (race.track) {
        let resolveds;
        if (isRace) {
          Vue.set(race, "resolvedTracks", this.validateTracks([race.track]));
          resolveds = race.resolvedTracks;
        } else {
          resolveds = this.validateTracks([race.track]);
        }

        // list all options
        let currentTracksOptions = [];
        let options = [];
        this.campaign.map((city, icity) => {
          city.matches.map((match, imatch) => {
            if (match.trackset.includes(race.track)) {
              options.push({
                city: city.name,
                icity,
                imatch,
                irace: match.trackset.findIndex(track => track === race.track),
                code: `${icity}${imatch}`
              })
            }
          })
        })
        currentTracksOptions.push(options);

        // delivery best option
        resolveds.map((x, ix) => {
          let bestOption;
          currentTracksOptions[ix].map(y => {
            if (
              !bestOption ||
              this.isChamp(bestOption.city) && !this.isChamp(y.city) ||
              y.irace < bestOption.irace && !this.isChamp(y.city) ||
              (y.irace <= bestOption.irace && y.icity > bestOption.icity) ||
              (y.irace <= bestOption.irace && y.imatch > bestOption.imatch)
            ) {
              bestOption = y;
            }
          })
          if (bestOption) {
            x.campaign = `${bestOption.city} ${bestOption.imatch+1}`;
            if (!this.isChamp(bestOption.city)) {
              x.campaignNum = bestOption.irace+1;
            }
          } else {
            x.campaign = `Not in campaign`;
          }
        })

        if (calcResult) {
          this.calcRaceResult(race);
        }
        if (!isRace) {
          return resolveds[0];
        }
      }
    },
    cgDialogCustomOppoTune(race) {
      let vm = this;

      let action = function() {
        vm.cgChangeTuneOppo(vm.$store.state.confirmDialog.advanced.text.trim(), race);
        vm.$store.commit("DEFINE_DIALOG", {
          active: false
        });
      }

      vm.$store.commit("DEFINE_DIALOG", {
        active: true,
        title: vm.$t("c_tune"),
        actionLabel: vm.$t("m_done"),
        cancelLabel: vm.$t("m_cancel"),
        actionColor: "green",
        minWidth: "240px",
        error: false,
        disabled: false,
        action: action,
        loading: false,
        maxWidth: "420px",
        advanced: {
          type: "text",
          text: "",
          placeholder: "e.g. 798 or 112",
          typeText: "tune",
          class: "BaseText_Big",
        }
      });
    },
    cgChangeTuneOppo(tune, race) {
      Vue.set(race, "tune", tune);

      if (tune === undefined) {
        race.time = null;
      } else {
        this.cgRoundToSave.push({
          type: "oppoCar",
          rid: race.rid,
          tune: tune,
          raceIndex: this.cgRound.races.indexOf(race)
        })
        this.calcRaceResult(race);
      }
    },
    cgChangeTuneYou(race, newTune) {
      if (typeof newTune === "object") {
        newTune = newTune.selectedTune;
      }
      // Vue.set(car, "selectedTune", tune);

      //chaged tune of you car
      let found = race.cars.findIndex(x => x.rid === race.cars[race.carIndex].rid && x.selectedTune === newTune);
      if (found > -1) {
        race.carIndex = found;
      } else {
        race.cars.push( JSON.parse(JSON.stringify( race.cars[race.carIndex] )) );
        race.carIndex = race.cars.length-1;
        // race.cars[race.carIndex].tune = newTune;
        race.cars[race.carIndex].selectedTune = newTune;
        debugger;
        race.cars[race.carIndex].points = this.cgTryGetPointsFromCache(race);

      }

      this.tuneDialogCarRid = race.cars[race.carIndex].rid;
      this.tuneDialogCarConfig = race.cars[race.carIndex];
      this.calcRaceResult(race);
      this.cgSaveRoundHand();
    },
    cgTryGetPointsFromCache(race) {
      let youRid = race.cars[race.carIndex].rid;
      let youTune = race.cars[race.carIndex].selectedTune;
      let points = undefined;
      let time = Vue.getTimeFromCache(youRid, youTune, race.track);
      if (time === undefined) return points;
      points = (Vue.userPoints(time, race.time, race.track) || { v: 1000 }).v;
      return points;
    },
    cgShowTuneDialog(race, isOppo = false, irace) {
      if (Vue.utils.cacheLoading) return;

      this.tuneDialogCarRid = race.rid;
      race.selectedTune = race.tune;
      this.tuneDialogCarConfig = race;
      if (!isOppo) {
        this.tuneDialogCarRid = race.cars[race.carIndex].rid;
        this.tuneDialogCarConfig = race.cars[race.carIndex];
      }
      this.tuneDialogCarIndex = irace;
      this.tuneDialogisOppo = isOppo;
      this.tuneDialogActive = true;
      this.tuneDialogTuneWins = [];
      this.tuneDialogTuneLose = [];
      if (!isOppo) {
        this.cgLoadYouTimesTuneAll(race, irace);
      }
      this.tuneDialogRace = race;
      Vue.carsCompile("R_Medals");
    },
    cgLoadYouTimesTuneAll(race, irace) {
      let tunes = ["332", "323", "233", "111", "000"];
      if (
        Vue.all_carsObj[this.tuneDialogCarRid].class === 'S' ||
        Vue.all_carsObj[this.tuneDialogCarRid].class === 'A' || 
        Vue.all_carsObj[this.tuneDialogCarRid].class === 'B'
      ) {
        tunes = [
          ...tunes,
          ...Vue.extraTunes
        ]
      }
      // a custom tune is listed in the dialog too (tuneDialogTunes), so it gets the same win/lose color
      let forceTune = this.tuneDialogCarConfig && this.tuneDialogCarConfig.forceTune;
      if (forceTune && !tunes.includes(forceTune)) tunes.push(forceTune);


      tunes.forEach(tune => {
        let time = Vue.timeCell(this.tuneDialogCarRid, tune, race.track);
        if (time === null || time === "!loading") return;
        if (Vue.timeIsBest(time, race.time, race.track)) {
          this.tuneDialogTuneWins.push(tune);
        } else {
          this.tuneDialogTuneLose.push(tune);
        }
      });
    },
    cgLoadYouTimesAfter() {
      this.cgLoadYouTimesTuneAll(this.tuneDialogRace, this.tuneDialogCarIndex);
    },
    calcRaceResult(race, isCgInitial) {
      setTimeout(() => {
        this.cgResolveRqFill();
      }, 100);
      return;
      // this.showCarsFix = false;
      // this.$nextTick().then(() => {
      //   this.showCarsFix = true;
      // })
      let irace = this.cgRound.races.indexOf(race);

      
      // if (!race.car || !race.car.selectedTune || !race.track) {
      //   race.time = null
      //   return;
      // }

      // let oppo = Vue.all_cacheObj[race.car.rid];
      // let tryoppotime;
      // try {
      //   tryoppotime = oppo.data[race.car.selectedTune].times[race.track].t
      // } catch (error) {
      //   // nada
      // }
      // if (tryoppotime || tryoppotime <= 0) {
      //   if (race.time && race.time !== tryoppotime && this.cgRoundToSave.length > 0) {
      //     // commit the change to database
      //     this.cgRoundToSave.push({
      //       type: "oppoTime",
      //       time: tryoppotime,
      //       raceIndex: this.cgRound.races.indexOf(race)
      //     })
      //   }
      //   race.time = tryoppotime;
      // }


      if (typeof race.carIndex !== 'number') {
        return;
      }

      let youRid = race.cars[race.carIndex].rid;
      let youTune = race.cars[race.carIndex].tune;
      let points = 0;

      // if (!(race.cars[race.carIndex] || {}).rid || !((race.cars[race.carIndex] || {}).tune)) {
      //   // Vue.set(race.cars[race.carIndex], "points", undefined);
      //   // debugger;
      //   // this.cgResolveBankToSave("remove", irace, youRid, youTune, points);
      //   return;
      // }
      
      
      
      // let isReady = this.cgResolveIfDownloadRidOrNot(youRid, null, null, false);
      // if (!isReady) return;

      // let you = Vue.all_cacheObj[youRid];
      // if (!oppo || race.time === null || race.time === undefined || !you || !you.data) {
      //   Vue.set(race.cars[race.carIndex], "points", undefined);
      //   // debugger;
      //   // this.cgResolveBankToSave("remove", irace, youRid, youTune, points);
      //   return;
      // }


      // let oppotime = race.time;
      // let youtime = (((you.data[youTune] || {}).times || {})[race.track] || {}).t
      // if (oppotime === undefined || youtime === undefined) {
      //   if (youtime === undefined && youTune) {
      //     Vue.set(race.cars[race.carIndex], "points", this.$t("m_notime"));
      //     if (!!this.user && this.user.mod && isCgInitial) {
      //       this.cgResolveBankToSave("remove", irace, youRid, youTune, points);
      //     }
      //   }
      //   return;
      // }
      
      // if (race.track.includes("testBowl")) {
      //   if (oppotime > youtime) points = -50;
      //   if (oppotime < youtime) points = 50;
      // } else {
      //   if ((oppotime > youtime && youtime > 0) || (oppotime === 0 && youtime > 0)) points = 50;
      //   else if ((oppotime < youtime && oppotime !== 0) || (youtime === 0 && oppotime > 0) ) points = -50;
      // }
      // // until now is boolean point
      // if (this.showPoints) {
      // }
      // Vue.set(race.cars[race.carIndex], "points", points);

      let origPoints = race.cars[race.carIndex].points;
      let isManualPoints = race.cars[race.carIndex].manual;
      // if (typeof origPoints === 'number' && origPoints !== points) {
      //   if (points === 50 && origPoints > 50) points = origPoints;
      //   if (points === -50 && origPoints < -50) points = origPoints;
      //   if (points === 0 && origPoints !== 0) points = origPoints;
      // }
      if (!isManualPoints) {
        points = Vue.options.filters.userPoints(youtime, oppotime, race.track).v;
        Vue.set(race.cars[race.carIndex], "points", points);
        if ( !this.downloadLoading && origPoints !== points && !isManualPoints ) {
          this.cgResolveBankToSave("add", irace, youRid, youTune, points);
        }
      }
      
    },
    // cgReCalcRound() {
    //   if (this.mode !== 'challenges') return;
    //   this.cgRound.races.map(race => {
    //     race.carIndex = undefined;
    //     this.cgSortBankCars(race);
    //   })
    //   this.cgRemoveDuplicateSolution();
    //   this.downloadDataCars();
    // },
    cgResolveBankToSave(type, raceIndex, rid, tune, points) {
      if (!this.user) return;

      // check if need to push before
      let obj = { type, raceIndex, rid, tune, points, round: this.cgCurrentRound, date: this.cg.date };
      // console.log(JSON.stringify(obj));

      let found = this.cgBankToSave.findIndex(x => {
        if (JSON.stringify(x) === JSON.stringify(obj)) {
          return true;
        }
      })
      if (found === -1) {
        this.cgBankToSave.push(obj);

        this.debounceCgSaveBank();
        // console.log(JSON.stringify(obj));
        // axios.post(Vue.preUrl + "/updateCgBankCars", obj)
        // .then(res => {
        //   console.log('saved', obj);
        // })
        // .catch(error => {
        //   console.log(error);
        // })
      }

      
    },
    cgReturnAWinTuneYou(car) {
      if (car['111'] > 0) return '111';
      if (car['323'] > 0) return '323';
      if (car['233'] > 0) return '233';
      if (car['332'] > 0) return '332';
    },
    cgBankCarClick(race, index, e, irace, bankCar) {
      if (e.shiftKey) {
        race.cars.splice(index, 1);
        if (race.carIndex === index) race.carIndex = undefined;
        if (!!this.user && this.user.mod) {
          this.cgResolveBankToSave("remove", irace, bankCar.rid, bankCar.tune, 0);
        }
      } else {
        race.carIndex = index;
        this.calcRaceResult(race);
        this.cgSaveRoundHand();
      }
    },
    cgResolveRqFill() {
      if (!this.cgRound || !this.cgRound.races) return;
      let fill = 0;
      let pointsTotal = 0;
      let showPoints = false;
      this.cgRound.races.map(race => {
        try {
          fill = fill + Vue.all_carsObj[race.cars[race.carIndex].rid].rq;
          if (Number(race.cars[race.carIndex].points)) {
            console.log(race.cars[race.carIndex].points);
            pointsTotal = pointsTotal + race.cars[race.carIndex].points;
            if (race.cars[race.carIndex].points < 50) {
              showPoints = true;
            }
          } else {
            showPoints = true;
          }
        } catch (error) {
          // nada
        }
      })
      Vue.set(this.cgRound, "rqFill", fill);
      Vue.set(this.cgRound, "sumPoints", pointsTotal);
      Vue.set(this.cgRound, "showPoints", showPoints);
    },
    cgChangeTimeOppo(race, event, irace) {
      return;
      let car = race.car;
      let tune = car.selectedTune;
      let carData = Vue.all_cacheObj[car.rid];
      let NEW = event.item;
      let number = event.number;
      let allowedTunes = ["332", "323", "233"];
      if (car.class === 'S' || car.class === 'A') {
        allowedTunes.push("111")
      }
      if (allowedTunes.includes(tune)) {
        // put on Vue.all_cacheObj
        this.resolveChangeTime(carData, NEW, number, tune);
      } else if (carData?.data?.[tune]?.times?.[race.track]) {
        Vue.set(carData.data[tune].times, race.track, { t: number });
      }

      Vue.set(race, "time", number);
      this.cgRoundToSave.push({
        type: "oppoTime",
        time: number,
        raceIndex: this.cgRound.races.indexOf(race)
      })
      
      this.cgRound.races.map((mapRace, imapRace) => {
        if (imapRace === irace) return;
        if (!mapRace.rid || mapRace.rid !== race.rid) return;
        if (!mapRace.track || mapRace.track !== race.track) return;
        if (!mapRace.tune || mapRace.tune !== race.tune) return;
        // two races identical
        Vue.set(mapRace, "time", number);
        this.cgRoundToSave.push({
          type: "oppoTime",
          time: number,
          raceIndex: imapRace
        })
      })

      
      this.calcRaceResult(race);
    },
    cgChangeTimeYou(race, event) {
      return;
      let car = race.cars[race.carIndex].car;
      let tune = car.selectedTune;
      let carData = Vue.all_cacheObj[car.rid];
      let NEW = event.item;
      let number = event.number;

      this.resolveChangeTime(carData, NEW, number, tune);
      this.calcRaceResult(race);
    },
    cgDeleteTime(race, event, isOppo = false) {
      return;
      let vm = this;
      let car;
      if (isOppo) car = race.car;
      else car = race.cars[race.carIndex].car;
      let tune = car.selectedTune;
      let carData = Vue.all_cacheObj[car.rid];
      let track = race.track;
      let trackname = vm.$t(`t_${(race.track||"").replace("Z50","").slice(0, -4)}`);


      let action = function() {
        vm.confirmDelete.loading = true;
        vm.saveLoading = true;

        axios.post(Vue.preUrl + "/deleteTime", {
          rid: car.rid,
          tune: tune,
          track: track,
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          if (isOppo) Vue.set(race, 'time', null);
          Vue.set(carData.data[tune].times, track, undefined);

          // vm.showCarsFix = false;
          // vm.$nextTick().then(() => {
          //   vm.showCarsFix = true;
          // })

          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            correct: true,
            text: vm.$t('m_deleteSuccess')
          });
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
          if ((error.response || {}).status === 401) {
            vm.$store.commit('OPEN_LOGIN');
          }
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          vm.saveLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete '${trackname}' time of ${car.name}?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }


      
      // let NEW = event.item;
      // let number = event.number;

      // this.resolveChangeTime(carData, NEW, number, tune);
      // this.calcRaceResult(race);
    },
    cgSaveAll() {
      this.cgSaveLoading = true;

      // cars times

      if (this.cgRoundToSave.length === 0 && this.cgRoundFilterToSave === null && !this.cgRqNeedToSave) {
        //nothing to save here
        this.cgSaveLoading = false;
        this.saveAll(true);
        return;
      }
      // save round changes
      axios.post(Vue.preUrl + "/updateCg", {
        date: this.cg.date,
        round: this.cgCurrentRound,
        changes: this.cgRoundToSave,
        filter: this.cgRoundFilterToSave,
        rqLimit: this.cgRound.rqLimit
      })
      .then(res => {
        this.cgClearRoundToSave();
        this.saveAll(true);
        this.cgNewSubmitByModTemplate = null;
        if (!this.user.mod) {
          this.loadChallengeFull(this.cgCurrentId, this.cgCurrentRound);
          this.cgSentForReview = true;
        }
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: this.user.mod ? this.$t('m_saveSuccess') : this.$t('m_sentReview')
        });
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgSaveLoading = false;
      });


    },
    cgClearRoundToSave() {
      this.cgRoundToSave = [];
      this.cgRoundFilterToSave = null;
      this.cgRoundFilterString = JSON.stringify(this.cgRound.filter);
      this.cgRqEditString = this.cgRound.rqLimit;
      this.cgRqNeedToSave = false;
    },
    cgReserveRound() {
      this.cgSaveLoading = true;

      axios.post(Vue.preUrl + "/reserveRound", {
        date: this.cg.date,
        round: this.cgCurrentRound
      })
      .then(res => {
        this.loadChallengeFull(this.cgCurrentId, this.cgCurrentRound);
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgSaveLoading = false;
      });

    },
    cgReviewRound(approve) {
      this.cgSaveLoading = true;

      axios.post(Vue.preUrl + "/reviewRound", {
        date: this.cg.date,
        round: this.cgCurrentRound,
        submit: this.cgApprovingIndex,
        approve: approve
      })
      .then(res => {
        if (approve) this.forceShowAnalyse = true;
        this.loadChallengeFull(this.cgCurrentId, this.cgCurrentRound);
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgSaveLoading = false;
      });
      
    },
    cgResetSolutions() {
      this.cgRound.races.map((race, irace) => {
        race.cars.map(bankCar => {
          this.cgResolveBankToSave("remove", irace, bankCar.rid, bankCar.tune, 0);
        })
        race.cars = [];
        race.carIndex = undefined
      })
      this.cgResolveRqFill();
    },
    cgResetRound() {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.cgSaveLoading = true;

        axios.post(Vue.preUrl + "/resetRound", {
          date: vm.cg.date,
          round: vm.cgCurrentRound
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.forceShowAnalyse = false;
          vm.loadChallengeFull(vm.cgCurrentId, vm.cgCurrentRound);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
          if ((error.response || {}).status === 401) {
            vm.$store.commit('OPEN_LOGIN');
          }
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          vm.cgSaveLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Reset this round?`,
        actionLabel: `Reset`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
      
    },
    cgPreviewSolutions() {
      return;
      let tracks = [];
      let oppos = [];
      let times = [];
      let filterCollection = [];

      this.cgRound.races.map(x => {
        let time;
        let cgCar = Vue.all_cacheObj[x.rid];

        if (
          x.car.selectedTune &&
          cgCar &&
          cgCar.data && 
          cgCar.data[x.tune] &&
          cgCar.data[x.tune].times &&
          cgCar.data[x.tune].times[x.track] &&
          cgCar.data[x.tune].times[x.track].t !== undefined
        ) {
          time = cgCar.data[x.tune].times[x.track].t;
        } else {
          time = x.time;
        }

        tracks.push(x.track);
        times.push(time);
        filterCollection.push(this.cgRound.filter);
        
        let tun = x.tune;
        if (tun.includes("Other")) tun = "222";
        let tunZ = `${tun.split().map(x=>Number(x)*3).join()}`;

        oppos.push({
          rid: x.rid,
          tunZ: tunZ,
          tun: tun,
          track: x.track,
          cat: "?????", //Performance_2WD_Low_5_400
          tKey: "?????", //drag
          predictedTime: null //11.69
        })

      })

      this.cgAnalyseLoading = true;


      axios.post(Vue.preUrl + "/analyseCustom", {
        filterCollection: filterCollection,
        tracks: tracks,
        oppos: oppos,
        times: times,
        isTdr: true
      })
      .then(res => {

        // console.log(res.data.resultPerFilter[0]);
        // console.log(this.cgRound.races);


        // Resolve cars
        // let listRids = [];
        // let minCars = {};

        // this.cgRound.races.map((race, irace) => {
        //   Object.keys(res.data.resultPerFilter[0][irace]).map(rid => {
        //     listRids.push(rid);
        //   })
        // })
        // listRids = [...new Set(listRids)];

        // this.all_cars.map(car => {
        //   if (listRids.includes(car.rid)) {
        //     minCars[car.rid] = car;
        //   }
        // })



        this.cgRound.races.map((race, irace) => {
          if (!race.cars) race.cars = [];

          Object.keys(res.data.resultPerFilter[0][irace]).map(rid => {
            Object.keys(res.data.resultPerFilter[0][irace][rid]).map(tune => {
              if (tune === "rq") return;

              if (
                tune !== "111" &&
                res.data.resultPerFilter[0][irace][rid]["111"] &&
                res.data.resultPerFilter[0][irace][rid]["111"].points > 0
              ) {
                return;
              }

              race.cars.push({
                points: res.data.resultPerFilter[0][irace][rid][tune].points,
                rid: rid,
                tune: tune,
                photo: Vue.all_carsObj[rid].photo,
                car: Vue.all_carsObj[rid],
                color: Vue.all_carsObj[rid].color
              })
            })
          })
        })
        this.cgResolveRoundCars(false);
        this.cgRound.isPreview = true;
        
        
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.cgAnalyseLoading = false;
      });

    },
    cgSaveBank(customArray) {
      return; // TEMP
      if (!window.location.origin.includes('topdrives') && !this.$store.state.showUpcomingTags) {
        console.log("trySave", customArray);
        return;
      };
      if (this.cgRound.isPreview) return;
      if (this.cgBankToSave.length === 0 && !customArray) return;
      this.cgBankToSaveLoading = true;

      axios.post(Vue.preUrl + "/updateCgBankCars", customArray || this.cgBankToSave)
      .then(res => {
        this.cgClearBankToSave();
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgBankToSaveLoading = false;
      });


    },
    cgClearBankToSave() {
      this.cgBankToSave = [];
    },
    cgSortBankCars(race) {
      if (race.cars.length === 0) return;

      race.cars.sort((a, b) => {
        if (Vue.all_carsObj[a.rid].rq === Vue.all_carsObj[b.rid].rq) {
          return a.rid.localeCompare(b.rid)
        } else {
          return Vue.all_carsObj[a.rid].rq  - Vue.all_carsObj[b.rid].rq 
        }
      })

      Vue.set(race, "carIndex", race.cars.findIndex(car => car.points > 0));
      if (race.carIndex === -1) {
        Vue.set(race, "carIndex", 0);
      }

      this.cgResolveIfDownloadRidOrNot(race.cars[race.carIndex].rid, null, null, false);
      // let found = Vue.all_cacheObj[race.cars[race.carIndex].rid];
      // if (!found) {
      //   Vue.all_cacheObj[race.cars[race.carIndex].rid] = { rid: race.cars[race.carIndex].rid };
      // }
    },
    cgRemoveDuplicateSolution() {
      let saveHand = this.cgGetSavedHand();
      if (saveHand) {
        this.cgShowResetSavedHand = true;
        saveHand = JSON.parse(saveHand);
        saveHand.map((ridTune, ridIx) => {
          let race = this.cgRound.races[ridIx];
          if (!race || !ridTune) return;

          let index = race.cars.findIndex(car => {
            return `${car.rid}_${car.tune}` === ridTune;
          })
          if (index === -1) {
            // saved car/tune is not in the list, include it
            let splitAt = ridTune.lastIndexOf("_");
            let rid = ridTune.substr(0, splitAt);
            let tune = ridTune.substr(splitAt + 1);
            if (tune === "undefined") tune = undefined;
            if (!Vue.all_carsObj[rid]) return;

            let sameRid = race.cars.find(car => car.rid === rid);
            let alreadyExist = race.cars.find(car => car.rid === rid && car.selectedTune === tune);
            if (alreadyExist) {
              index = race.cars.findIndex(car => car.rid === rid && car.selectedTune === tune);
            } else {
              if (sameRid) {
                race.cars.push( JSON.parse(JSON.stringify( sameRid )) );
              } else {
                race.cars.push( { rid: rid, isFront: true } );
              }
              index = race.cars.length-1;
            }
            Vue.set(race, "carIndex", index);
            if (tune || sameRid) {
              // Vue.set(race.cars[index], "tune", tune);
              Vue.set(race.cars[index], "selectedTune", tune);
              Vue.set(race.cars[index], "points", this.cgTryGetPointsFromCache(race));
            }
          }

          Vue.set(race, "carIndex", index);

          this.cgResolveIfDownloadRidOrNot(race.cars[race.carIndex].rid, null, null, false);
          // let found;
          // found = Vue.all_cacheObj[race.cars[race.carIndex].rid];
          // if (!found) {
          //   Vue.all_cacheObj[race.cars[race.carIndex].rid] = { rid: race.cars[race.carIndex].rid };
          // }
        })
        return
      }
      this.cgShowResetSavedHand = false;

      let loopCount = 0;

      while (true) {
        loopCount += 1;
        let alreadyUsedRidsAsSolution = [];
        let duplicates = [];
  
        this.cgRound.races.map((race, ix) => {
          if (race.carIndex >= 0) {
            if (alreadyUsedRidsAsSolution.includes(race.cars[race.carIndex].rid)) {
              duplicates.push(race.cars[race.carIndex].rid);
            }
            alreadyUsedRidsAsSolution.push(race.cars[race.carIndex].rid)
          }
        })

        if (duplicates.length === 0 || loopCount > 20) break;

        let options = [];
        let lowestRq = null;
        this.cgRound.races.map((race, ix) => {
          if (race.carIndex >= 0 && duplicates.includes(race.cars[race.carIndex].rid)) {
            race.cars.find((car, altCarIndex) => {
              if (car.points > 0 && !alreadyUsedRidsAsSolution.includes(car.rid)) {
                race.alt = {
                  rid: car.rid,
                  rq: Vue.all_carsObj[car.rid].rq,
                  raceIndex: ix,
                  altCarIndex
                }
                if (!lowestRq || lowestRq > race.alt.rq) lowestRq = race.alt.rq;
                options.push(race.alt);
                return true;
              }
            })
          }
        })

        options.find(option => {
          if (option.rq === lowestRq) {
            let race = this.cgRound.races[option.raceIndex]
            Vue.set(race, "carIndex", option.altCarIndex);

            this.cgResolveIfDownloadRidOrNot(race.cars[race.carIndex].rid, null, null, false);
            // let found = Vue.all_cacheObj[race.cars[race.carIndex].rid];
            // if (!found) {
            //   Vue.all_cacheObj[race.cars[race.carIndex].rid] = { rid: race.cars[race.carIndex].rid };
            // }

            return true;
          }
        })
      }

    },
    cgResolveFilter() {
      if (!this.cgRound.filter) return;
      let f = this.cgRound.filter;

      this.cgRoundFilterToSave = null;
      this.cgRoundFilterString = JSON.stringify(f);
      this.cgRqEditString = this.cgRound.rqLimit;
      this.cgRqNeedToSave = false;
    },
    cgResolveIcons() {
      let iconsSort = [
        "asphalt",
        "clearance",
        "rain",
        "clearanceW",
        "dirt",
        "gravel",
        "ice",
        "sand",
        "snow",
        "grass"
      ]
      let bump = [
        'csSmall',
        'csSmallZ50',
        'dockCity',
        'csMed',
        'csMedZ50',
        'oceanCity',
        'oceanCityZ50',
        'speedbump14km',
        'speedbump12km',
        'speedbump1km',
        'miStreets2',
        'tusBump',
        'dsTnFreeway',
        'dsTnLove',
        'dsTnMile2bump'
      ]
      
      this.cg.rounds.map((round, iround) => {
        // Round 1
        let icons = [];
        round.races.map((race, irace) => {
          // Race 1,2,3,4,5
          let track = race.track || "";
          if (!track) {
            if (round.toApprove && round.toApprove.length > 0) {
              track = round.toApprove[0].races[irace].track || "";
            }
          }
          let surf = track.slice(-2);
          if (surf) {
            let key;
            if ( (surf[0] === "0" || surf[0] === "A" || surf[0] === "B") && bump.includes((track||"").replace("Z50","").slice(0, -4)) ) {
              if (surf === "00") key = "clearance";
              else key = "clearanceW";
            }
            else if (surf === "01" || surf === "A1" || surf === "B1" || track === "lumberTwisty_a41" || track === "damView_a41" || track === "damTwisty_a41" || track === "damTwisty2_a41" || track === "damRun_a41") key = "rain";
            else if (surf === "00" || track === "lumberTwisty_a40" || track === "damView_a40" || track === "damTwisty_a40" || track === "damTwisty2_a40" || track === "damRun_a40") key = "asphalt";
            else if (surf[0] === "1" || surf[0] === "4" || surf[0] === "4" || surf === "E0") key = "dirt";
            else if (surf[0] === "2" || surf[0] === "b") key = "gravel";
            else if (surf[0] === "3" || surf[0] === "g") key = "ice";
            else if (surf[0] === "5" || surf[0] === "e" || surf[0] === "c" || surf === "C0") key = "sand";
            else if (surf[0] === "6" || surf[0] === "d" || surf[0] === "h" || surf === "D0") key = "snow";
            else if (surf[0] === "7" || surf[0] === "f") key = "grass";
            icons.push(key);
          }
        });
        icons.sort((a,b) => {
          return iconsSort.indexOf(a) - iconsSort.indexOf(b);
        })

        Vue.set(round, 'icons', icons);
      })
    },
    cgOpenRequirementDialog() {
      this.cgRequirementsDialogLoad = true;
      this.$nextTick().then(() => {
        this.cgRequirementsDialog = true;
      })
    },
    cgUpdateRequirements(filter) {
      this.cgRound.filter = filter;
      this.cgRequirementsDialog = false;
    },
    cgOpenAddYouCar(irace) {
      this.cgRaceSelected = irace;
      this.cgAddingYouCar = true;
      this.cgAddingOppoCar = false;

      this.cgFilterDialogLoad = true;
      this.$nextTick().then(() => {
        this.cgFilterDialog = true;
      })
    },
    cgOpenAddOppoCar(irace) {
      this.cgRaceSelected = irace;
      this.cgAddingOppoCar = true;
      this.cgAddingYouCar = false;

      this.cgFilterDialogLoad = true;
      this.$nextTick().then(() => {
        this.cgFilterDialog = true;
      })
    },
    loadPrevRound() {
      this.cgSentForReview = false;
      this.forceShowAnalyse = false;
      let result = this.cgCurrentRound-1;
      if (this.cgCurrentRound === 0) result = "d";
      this.loadCgRound(this.cgCurrentId, result)
    },
    loadNextRound() {
      this.cgSentForReview = false;
      this.forceShowAnalyse = false;
      let result = this.cgCurrentRound+1;
      if (this.cgCurrentRound === "d") result = 0;
      this.loadCgRound(this.cgCurrentId, result)
    },
    cgOpenNewCg() {
      this.cgClearSaveNewCg();
      this.cgSeletorDialog = false;
      this.cgNewDialog = true;
      setTimeout(() => {
        try {
          document.querySelector("#Cg_NewCgName").focus();  
        } catch (error) {}
      }, 10);
    },
    cgClearSaveNewCg() {
      this.cgNewModel.name = null;
      // this.cgNewModel.numberRounds = 10;
    },
    cgCloseNewCg() {
      this.cgSeletorDialog = true;
      this.cgNewDialog = false;
    },
    saveNewChallenge() {
      this.cgNewLoading = true;

      axios.post(Vue.preUrl + "/newCg", {
        name: this.cgNewModel.name,
        rounds: Number(this.cgNewModel.numberRounds)
      })
      .then(res => {
        setTimeout(() => {
          this.cgCloseNewCg();
          this.loadChallenges(false);
          this.cgNewLoading = false;
        }, 1000);
      })
      .catch(error => {
        this.cgNewError = true;
        this.cgNewLoading = false;
        setTimeout(() => { this.cgNewError = false}, 1500);

        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    cgOpenRqEdit(e) {
      if (e.shiftKey && (e.ctrlKey || e.metaKey) && this.user && this.user.mod) {
        this.forceShowAnalyse = !this.forceShowAnalyse;
        return;
      }
      this.cgRqEditDialog = true;
      this.cgRqEditModel = `${this.cgRound.rqLimit}`;
      setTimeout(() => {
        try {
          document.querySelector("#Cg_EditRq").focus();  
          document.querySelector("#Cg_EditRq").select();
        } catch (error) {}
      }, 10);
    },
    cgCloseRqEdit() {
      this.cgRqEditDialog = false;
      if (this.cgRqEditModel != this.cgRqEditString) {
        this.cgRound.rqLimit = Number(this.cgRqEditModel);
        this.cgRqNeedToSave = true;
      } else {
        this.cgRqNeedToSave = false;
      }
    },
    cgUpdateLocalStorage() {
      window.localStorage.setItem('lastCg', JSON.stringify({ date: this.cg.date, round: this.cgCurrentRound }));
    },
    cgGetLocalStorage() {
      let lastCg = window.localStorage.getItem("lastCg");
      if (lastCg) {
        lastCg = JSON.parse(lastCg);
        this.cgCurrentId = lastCg.date;
        this.cgCurrentRound = lastCg.round;
      }
    },
    cgOpenPointsEdit(race) {
      if (!this.user) return;
      if (typeof race.carIndex !== 'number') return;
      let points = (race.cars[race.carIndex] || {}).points;
      if (!points && points !== 0) return;
      if (race.cars[race.carIndex].pointsUser && race.cars[race.carIndex].pointsUser !== this.user.username && points !== 0) {
        if (!this.user.mod) return;
      };

      let car = Vue.all_carsObj[race.cars[race.carIndex].rid];
      let trytime
      if (!car) return;
      try {
        trytime = car.data[race.cars[race.carIndex].tune].times[race.track].t
      } catch (error) {
        // nada
      }
      if (!trytime && trytime !== 0) return;
      if (points === 0 && (!race.track.includes("testBowl") && trytime !== 0)) return;

      if (trytime !== race.time) return;

      this.cgPointsEditDialog = true;
      this.cgPointsEditModel = `${points}`;
      this.cgPointsEditString = `${points}`;
      this.cgPointsEditRace = race;
      this.cgPointsIsDraw = trytime === race.time;
      setTimeout(() => {
        try {
          document.querySelector("#Cg_EditPoints").focus();
          document.querySelector("#Cg_EditPoints").select();
        } catch (error) {}
      }, 10);
    },
    cgClosePointsEdit() {
      this.cgPointsEditDialog = false;
      let race = this.cgPointsEditRace;
      let points = Number(this.cgPointsEditModel);
      
      if (this.cgPointsEditModel != this.cgPointsEditString) {
        if (Number(this.cgPointsEditString) > 0 && points <= 0 && !this.cgPointsIsDraw) {
          return;
        }
        if (Number(this.cgPointsEditString) < 0 && points >= 0 && !this.cgPointsIsDraw) {
          return;
        }
        if (points > 999 || points < -999) {
          return;
        }

        let raceIndex = this.cgRound.races.indexOf(race);
        let rid = race.cars[race.carIndex].rid;
        let tune = race.cars[race.carIndex].tune;
        let arrayToSave = [{ type: "add", raceIndex, rid, tune, points, round: this.cgCurrentRound, date: this.cg.date, manual: true }];
        this.cgSaveBank(arrayToSave);

        Vue.set(race.cars[race.carIndex], "points", points);
        Vue.set(race.cars[race.carIndex], "pointsUser", this.user.username);
        
      }
    },
    cgAnalyseRound() {
      this.cgAnalyseRoundFinish();
      // let rqMax = Math.floor(Math.pow( this.cgRound.rqLimit/5, 1.3 ));
      // let rqMin = Math.floor(Math.pow( this.cgRound.rqLimit/5, 0.7 ));
      // this.$store.commit("CG_EMIT_RIDS", { rqMax, rqMin });
    },
    cgAnalyseRoundFinish() {
      let clearRound = this.cgRound.races.map(race => {
        return {
          track: race.track,
          rid: race.rid,
          tune: race.tune,
          time: race.time
        }
      })

      this.cgAnalyseLoading = true;

      axios.post(Vue.preUrl + "/analyseRound", {
        date: this.cgCurrentId,
        round: this.cgCurrentRound,
        cgRound: clearRound
      })
      .then(res => {
        // Vue.clearCacheCars();
        this.loadChallengeFull(this.cgCurrentId);
        this.forceShowAnalyse = false;
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgAnalyseLoading = false;
      });
    },
    cgAskDelete(date) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.cgNewLoading = true;

        axios.post(Vue.preUrl + "/deleteCg", {
          date: date
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadChallenges(false);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          vm.cgNewLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete "${date}"?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }

    },
    cgSavedHandPrefix() {
      return `hand_${this.cg.date}_R${this.cgCurrentRound}`;
    },
    cgSavedHandKeys() {
      // legacy keys have no stamp, new ones end with _yyyy-mm-dd
      let prefix = this.cgSavedHandPrefix();
      return Object.keys(window.localStorage).filter(key => {
        return key === prefix || (key.startsWith(prefix) && /^_\d{4}-\d{2}-\d{2}$/.test(key.slice(prefix.length)));
      });
    },
    cgGetSavedHand() {
      // cg.date can be reused by a different challenge later, so old saves are discarded
      let prefix = this.cgSavedHandPrefix();
      let today = new Date().toISOString().slice(0, 10);
      let limit = new Date();
      limit.setMonth(limit.getMonth() - 2);
      limit = limit.toISOString().slice(0, 10);

      let result = null;
      let resultStamp = "";
      this.cgSavedHandKeys().map(key => {
        let stamp = key.slice(prefix.length + 1);
        let outdated = stamp ? stamp < limit : today >= "2027-01-01";
        if (outdated) {
          window.localStorage.removeItem(key);
          return;
        }
        if (result === null || stamp > resultStamp) {
          result = window.localStorage.getItem(key);
          resultStamp = stamp;
        }
      })
      return result;
    },
    cgSaveRoundHand() {
      let handRids = [];
      this.cgRound.races.map(race => {
        if (isNaN(race.carIndex)) {
          handRids.push(undefined);
        } else {
          handRids.push(`${race.cars[race.carIndex].rid}_${race.cars[race.carIndex].selectedTune || race.cars[race.carIndex].tune}`);
        }
      })
      this.cgSavedHandKeys().map(key => window.localStorage.removeItem(key));
      let saveName = `${this.cgSavedHandPrefix()}_${new Date().toISOString().slice(0, 10)}`;
      window.localStorage.setItem(saveName, JSON.stringify(handRids));
    },
    cgResetSaveHand() {
      this.cgSavedHandKeys().map(key => localStorage.removeItem(key));
      this.loadCgRound(this.cgCurrentId, this.cgCurrentRound);
      this.cgShowResetSavedHand = false;
    },
    cgVote(type) {
      let isUnVoteUp = false;
      let isUnVoteDown = false;
      if (!this.cgRound.upList) {
        Vue.set(this.cgRound, 'upList', [])
      }
      if (!this.cgRound.downList) {
        Vue.set(this.cgRound, 'downList', [])
      }
      let upList = this.cgRound.upList;
      let downList = this.cgRound.downList;
      let user = this.user.username;

      // remove from both arr
      if (upList.includes(user)) {
        this.cgRound.upList = upList.filter(x => x !== user);
        if (type === "up") isUnVoteUp = true;
      }
      if (downList.includes(user)) {
        this.cgRound.downList = downList.filter(x => x !== user);
        if (type === "down") isUnVoteDown = true;
      }

      if (!isUnVoteUp && !isUnVoteDown) {
        if (type === "up") {
          upList.push(user);
          this.cgRequestVote(true, false);
        } else {
          downList.push(user);
          this.cgRequestVote(false, false);
        }
      } else {
        if (isUnVoteUp) {
          this.cgRequestVote(true, true);
        } else {
          this.cgRequestVote(false, true);
        }
      }

    },
    cgRequestVote(isUp, isDelete) {
      this.cgSaveLoading = true;

      axios.post(Vue.preUrl + "/cgVote", {
        date: this.cg.date,
        round: this.cgCurrentRound,
        submit: `${this.cgApprovingIndex}_${this.cgRound.creator}`,
        isUp,
        isDelete
      })
      .then(res => {
        // nada?
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.cgSaveLoading = false;
      });

    },
    cgUserNewSubmit(copy = false) {
      this.cgIsApproving = false;
      if (copy) {
        this.cgClearRoundToSave();
        delete this.cgRound.creator;
        this.cgRound.races.map((race, raceIndex) => {

          this.cgRoundToSave.push({
            type: "oppoCar",
            rid: race.rid,
            tune: race.tune,
            raceIndex: raceIndex
          })
          this.cgRoundToSave.push({
            type: "oppoTime",
            time: race.time,
            raceIndex: raceIndex
          })
          this.cgRoundToSave.push({
            type: "track",
            track: race.track,
            raceIndex: raceIndex
          })

        })
      } else {
        this.cgRound = this.cg.rounds[this.cgCurrentRound];
        this.cgResolveRoundCars();
        this.checkRaceTimesNull();
      }

      if (this.user && this.user.mod) {
        this.cgNewSubmitByMod = true;
        if (copy) {
          this.cgNewSubmitByModTemplate = JSON.parse(JSON.stringify(this.cgRound));
        }
      }
    },
    cgSubmitCompleteJson(createNew) {
      let json = JSON.parse(this.cgCompleteJson);
      let oppos = json.ladder.opponents;
      // let list = oppos.map(x => x.cardId);
      // list = [...new Set(list)];
      let newCg;
      newCg = JSON.parse(JSON.stringify(this.cg));
      if (createNew) {
        newCg = {
          date: null,
          rounds: [],
          name: json.ladder.name,
          // name: "Proving Grounds: test2"
        }
        json.ladder.rungPrizes.map((rung, irung) => {
          let races = [];
          [...Array(5)].map((_, i) => {
            races.push({
              "cars": [],
              "rid": null,
              "time": null,
              "track": null,
              "tune": null
            })
          });

          newCg.rounds.push({
            "date": new Date().toISOString(),
            "filter": {},
            "races": races,
            "rqLimit": 500
          });
        });
      }
      // let AllCarsFiltered = [];
      let zoneSize = json.ladder.zoneSize;

      // this.all_cars.map(x => {
      //   if (list.includes(x.guid)) {
      //     AllCarsFiltered.push(JSON.parse(JSON.stringify(x)));
      //   }
      // })

      let count = 0;
      let errorCount = 0;
      let shouldStop = false;
      let errorMsgArray = [];
      let roundErrorCount = 0;
      function computeError(msg) {
        errorCount++;
        roundErrorCount++;
        if (roundErrorCount > 1) shouldStop = true;
        errorMsgArray.push(msg);
      }
      if (this.cgCurrentRoundSum && !createNew) {
        count = this.cgCurrentRoundSum * 5;
      }

      newCg.rounds.map((round, iround) => {
        let _iRound = iround
        if (this.cgCurrentRoundSum && !createNew) {
          _iRound = this.cgCurrentRoundSum+_iRound;
        }

        if (!json.ladder.challengeSetIds[Math.floor(_iRound / zoneSize)]) return;

        round.uuidTrackSet = json.ladder.challengeSetIds[Math.floor(_iRound / zoneSize)];
        round.hCriteria = json.ladder.zoneFlexibleCriteria[Math.floor(_iRound / zoneSize)];
        round.rqLimit = json.ladder.zoneEligibility[Math.floor(_iRound / zoneSize)].targetRQ;
        roundErrorCount = 0;

        round.races.map((race, irace) => {
          let op = oppos[count];
          
          let tune = `${((op.engineMajor-1) * 3 + op.engineMinor)}${((op.weightMajor-1) * 3 + op.weightMinor)}${((op.chassisMajor-1) * 3 + op.chassisMinor)}`;

          let car = Vue.all_carsObj[Vue.ridByGuid[op.cardId]];
          if (car) {

            if (round.lastAnalyze) {
              if (race.rid && race.rid !== car.rid) computeError(`RID round${_iRound+1} race${irace+1} old:      ${race.rid}     n:     ${car.rid}`);
            }

            
            race.rid = car.rid;
            race.tune = tune;
            if (iround === 3 && irace === 0) {
              // debugger;
            }
            // race.time = null;
            race.track = null;
            // race.cars = [];
          }
          count++;
        })
      })

      newCg.info = {
        name: json.ladder.name,
        id: json.ladder.id,
        rqMin: json.ladder.rqMin,
        rqMax: json.ladder.rqMax,
        image: json.ladder.characterImage,
        startDateTime: json.ladder.startDateTime,
        endDateTime: json.ladder.endDateTime,
        prizeCardEntryRequirement: json.ladder.prizeCardEntryRequirement,
        requirePrizeCard: json.ladder.requirePrizeCard,
        inventoryItemRequirement: json.ladder.inventoryItemRequirement,
        inventoryItemAmount: json.ladder.inventoryItemAmount,
        inventoryItemConsumed: json.ladder.inventoryItemConsumed,
        rungEligibility: json.ladder.rungEligibility.map(x => {
          if (!x.inventoryItemRequirement) return 0;
          return [x.inventoryItemRequirement.slice(0,8), x.inventoryItemAmount, x.inventoryItemConsumed];
        }),
        maxTickets: json.ladder.maxTickets,
        rungPrizes: json.ladder.rungPrizes.map(rung => {
          return rung.map(prize => {
            let res = [prize.prizeType, prize.prizeValue, prize.prizeMaxClaims];
            if (prize.prizeAmount) res.push(prize.prizeAmount);
            return res;
          });
        }),
        hideOnCompletion: json.ladder.hideOnCompletion,
        challengeUnlockRequirements: json.ladder.challengeUnlockRequirements,
        tags: json.ladder.tags
      };
      if (json.ladder.cat) {
        newCg.info.cat = json.ladder.cat;
      }
      newCg.flexibleCardPacks = json.flexibleCardPacks;

      

      if (!createNew) {
        if (this.cg.info && newCg.info && this.cg.info.id !== newCg.info.id) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: `Challenge ID mismatch!`,
            type: "error"
          });
          return;
        }
      }



      if (!createNew) {
        this.cg = newCg;
        this.cgList.find(x => {
          if (x.date === newCg.date) {
            x = newCg;
            return true;
          }
        })
      }

      let foundBrother = this.cgList.find(x => x.info?.cat?.id === newCg.info?.cat?.id);
      if (foundBrother && foundBrother.prefix) {
        let prefix = foundBrother.prefix;
        let nextChap = 0;
        this.cgList.map(x => {
          if (x.name.startsWith(prefix)) {
            // get the string insde of ()
            let match = x.name.match(/\(([^)]+)\)/);
            if (match && match[1]) {
              let chap = parseInt(match[1]);
              if (chap > nextChap) nextChap = chap;
            }
          }
        });
        if (nextChap) {
          if (newCg.name.toLowerCase().includes(prefix.toLowerCase())) {
            newCg.name = `${prefix}: (${nextChap+1})`;
          }
          else if (newCg.name.includes(` (${nextChap+1})`)) {
            newCg.name = `${prefix}: ${newCg.name}`;
          } else {
            newCg.name = `${prefix}: ${newCg.name} (${nextChap+1})`;
          }
        }
      }

      this.cgSaveLoading = true;

      let url = Vue.preUrl + "/setCgPredict";
      if (createNew) url = Vue.preUrl + "/createCgByJson";

      axios.post(url, newCg)
      .then(res => {
        this.cgNewDialog = false;
        if (createNew) {
          this.cgCurrentId = res.data.date;
          this.cgCurrentRound = 0;
        }
        this.loadChallenges();
        this.cgCompleteJson = "";
        this.forceShowAnalyse = false;
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: this.user.mod ? this.$t('m_saveSuccess') : this.$t('m_sentReview')
        });
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.cgSaveLoading = false;
      });



      console.log(newCg);
      
    },
    cgSubmitRoundResultJson() {
      return;
      this.cgJsonDownloadRids = [];
      this.cgRoundResultJsonErrorTxt = "";
      if (!this.cgRoundResultJson) return;

      let result = JSON.parse(this.cgRoundResultJson);
      result.resultData.roundData.map((race, irace) => {
        console.log(`result.resultData.roundData.map, ${irace+1}`);
        this.resolveCar(race, irace);
      })

      this.afterResolveCarJson(result);
    },
    resolveCar(race, irace) {
      Array.from(Array(2)).map((_, i) => {
        let allowedTunes = ["332", "323", "233", "000"];
        let key = i === 0 ? "opponentData" : "playerData";

        let ss = race[key].id;
        let cardId = ss.slice(0,36);
        let car = Vue.all_carsObj[Vue.ridByGuid[cardId]];
        if (!car) return;
        car = JSON.parse(JSON.stringify(car));
        console.log(`${key}, irace: ${irace+1}, ${car.rid}`);

        if (car.class === 'S' || car.class === 'A') {
          allowedTunes.push("111")
        }
        let tune = `${(ss[36] * ss[38]) / 3}${(ss[40] * ss[42]) / 3}${(ss[44] * ss[46]) / 3}`
        if (!tune || tune.length > 3) {
          console.log(`tune ${tune}`);
          tune = `Other`;
        }
        car.selectedTune = tune;
        console.log(`car.selectedTune ${car.selectedTune}`);
        // car.photo = Vue.carPhoto(car);
        // car.color = Vue.resolveClass(car.rq, car.class, "color");
        race[key].car = car;
        let isTestBowl = race[key].distance >= 2546 && race[key].distance <= 2548.7;
        let isDnf = race[key].result !== 'Finished';
        
        if (isDnf) {
          race[key].timeText = "DNF";
        } else {
          if (isTestBowl) race[key].timeText = race[key].speed.toTestBowl();
          else {
            race[key].timeText = race[key].time.toHHMMSS();
            if (/\.\d\d95$/.test(`${race[key].time}`)) {
              this.cgRoundResultJsonErrorTxt += `${key} race${irace+1} !95\n`
            }
          }
        }
        
        if (key === "opponentData") {
          console.log(`key === "opponentData"`);
          if (this.cgRound.races[irace].rid !== race[key].car.rid) {
            console.log(`this.cgRound.races[irace].rid !== race[key].car.rid`);
            this.cgAddingOppoCar = true;
            this.cgAddingYouCar = false;
            this.cgRaceSelected = irace;
            this.addCarCg(race[key].car, true);
          } else {
            console.log(`rid oppo correct`);
          }
        }
        if (key === "playerData") {
          console.log(`key === "playerData"`);
          this.cgAddingOppoCar = false;
          this.cgAddingYouCar = true;
          this.cgRaceSelected = irace;
          this.addCarCg(race[key].car, true);
        }


        

      });
    },
    afterResolveCarJson(result, count = 0) {
      return;
      if (count > 10) return;
      
      let isDownloaded = this.cgJsonDownloadRids.length === 0;

      if (!isDownloaded) {
        console.log("this.cgJsonDownloadRids", this.cgJsonDownloadRids);
        setTimeout(() => {
          this.afterResolveCarJson(result, count+1)
        }, 1000);
        return;
      }

      // all downloaded
      result.resultData.roundData.map((race, irace) => {
        Array.from(Array(2)).map((_, i) => {
          let key = i === 0 ? "opponentData" : "playerData";
          let cgRace = this.cgRound.races[irace];

          // if (cgRace.track.includes("testBowl")) {
          //   this.cgRoundResultJsonErrorTxt += `testBowl race${irace+1}\n`
          // }

          let resultTimeNum = Vue.options.filters.toTimeNumber(`${race[key].timeText}`, cgRace.track);

          if (key === "opponentData") {
            if (cgRace.rid !== race[key].car.rid) {
              debugger;
              return;
            }
            if (cgRace.time === null || cgRace.time === undefined) {
              // change time
              cgRace.time = resultTimeNum;
              this.cgChangeTimeOppo(cgRace, { number: resultTimeNum, item: { id: cgRace.track.slice(0, -4), surface: cgRace.track.slice(-2, -1), cond: cgRace.track.slice(-1) } })

            } else if (cgRace.time !== resultTimeNum) {
              // doesnt change
              console.log(`${key} race${irace+1}`, "cgRace.time:", cgRace.time, "resultTimeNum:", resultTimeNum);
              this.cgRoundResultJsonErrorTxt += `${key} race${irace+1} diff\n`
            }
          } else {
            let carCache = Vue.all_cacheObj[race[key].car.rid];

            let allowedTunes = ["332", "323", "233"];
            let carFinal = race[key].car;
            let tune = race[key].car.selectedTune;
            if (carFinal.class === 'S' || carFinal.class === 'A') allowedTunes.push("111")
            if (!allowedTunes.includes(tune)) return;

            if (
              !carCache ||
              !carCache.data ||
              !carCache.data[tune] ||
              !carCache.data[tune].times ||
              !carCache.data[tune].times[cgRace.track]
            ) {
              // change time
              setTimeout(() => {
                this.cgChangeTimeYou(cgRace, { number: resultTimeNum, item: { id: cgRace.track.slice(0, -4), surface: cgRace.track.slice(-2, -1), cond: cgRace.track.slice(-1) } });
                
              }, 10);

            } else if (carCache.data[tune].times[cgRace.track].t !== resultTimeNum) {
              console.log(`${key} race${irace+1}`, "car time:", carCache.data[tune].times[cgRace.track].t, "resultTimeNum:", resultTimeNum);
              this.cgRoundResultJsonErrorTxt += `${key} race${irace+1} diff\n`;
            }
            
          }
    

        });
      })

      this.cgRound.races.map(race => {
        this.calcRaceResult(race, false);
      })

      if (this.cgRoundResultJsonErrorTxt) {
        this.cgRoundResultJsonErrorTxt = this.cgRoundResultJsonErrorTxt.slice(0,-1);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: this.cgRoundResultJsonErrorTxt,
          type: "error",
          time: 10000
        });
      }

      this.cgRoundResultJson = "";
      this.forceShowAnalyse = false;


    },
    styleCgList() {
      // let chooseColors = {};
      // let listIndexes = {};
      let colors = ["#c29cff", "#a9d0ff", "#8dcf8f", "#bfbb3d", "#57d7d7", "#ff8b8b"];
      this.cgList.map(x => {
        if (x.name.includes(":") && x.name.includes("(")) {
          x.prefix = x.name.split(":")[0];
          if (!this.cgCats[x.prefix]) Vue.set(this.cgCats, x.prefix, { index: 21, color: null });
          if ((!this.cgCats[x.prefix].index || this.cgCats[x.prefix].index === 21) && x.index) this.cgCats[x.prefix].index = x.index;
          if (!this.cgCats[x.prefix].color && x.color) this.cgCats[x.prefix].color = x.color;
        }
      })
      this.cgList.sort((a,b) => {
        return a.name.localeCompare(b.name);
      })
      this.cgList.map(x => {
        let styl = x.name;
        if (x.index === undefined) Vue.set(x, "index", 10);

        if (x.prefix) {
          if (this.cgCats[x.prefix].index) x.index = this.cgCats[x.prefix].index;
          if (this.cgCats[x.prefix].color) x.color = this.cgCats[x.prefix].color;
        }

        if (x.name.substr(0, 5) === 'GTT: ') {
          Vue.set(x, "index", 50);
          styl = `<span class="Cg_EX">GTT: </span>${x.name.substr(5)}`
        }
        if (x.name.substr(0, 11) === 'Yellowbird ') {
          Vue.set(x, "index", 103);
          styl = `<span class="Cg_YB">Yellowbird </span>${x.name.substr(11)}`
        }
        if (x.name.substr(0, 14) === 'Skyline Nismo ') {
          Vue.set(x, "index", 104);
          styl = `<span class="Cg_SN">Skyline Nismo </span>${x.name.substr(14)}`
        }
        if (x.name.substr(0, 17) === 'Proving Grounds: ') {
          Vue.set(x, "index", 105);
          styl = `<span class="Cg_PG">Proving Grounds: </span>${x.name.substr(17)}`
        }
        Vue.set(x, "nameStyled", styl);
        if (x.color){
          let ico = colors.indexOf(x.color);
          if (ico > -1) {
            colors.splice(ico, 1);
          }
        }
      })

      let roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX", "XXX", "XXXI", "XXXII", "XXXIII", "XXXIV", "XXXV", "XXXVI", "XXXVII", "XXXVIII", "XXXIX", "XL"];

      this.cgList.map(x => {
        let split = x.name.split(" ");
        let romanString = null;
        let numberOrdinal = null;

        x.indexOfRoman = split.findIndex(part => {
          part = part.replace(":", "");
          if (roman.includes(part.slice(1 ,-1)) && part[0] === "(") {
            romanString = part.slice(1 ,-1);
            return true;
          }
          if (Number(part.slice(1 ,-1)) > -1 && part[0] === "(") {
            numberOrdinal = Number(part.slice(1 ,-1));
            return true;
          }
        });

        if ( x.indexOfRoman > -1 ) {
          // contain roman
          x.romanValue = roman.indexOf(romanString)+1;
          if (numberOrdinal || numberOrdinal === 0) x.romanValue = numberOrdinal;

          let arr = x.name.split(" ");
          let i = arr.findIndex(x => x.includes(":"));
          x.prefix = arr.filter((x, ix) => ix <= i).join(" ");
          x.prefix = x.prefix.replaceAll(":", "");

          if (x.index === 10) Vue.set(x, "index", 20);
          // if (x.prefix.includes("Gaz")) Vue.set(x, "index", 21);
          // if (x.prefix.includes("Summer Games")) Vue.set(x, "index", 22);
        }
        
        let xIndex = x.name.indexOf(":");
        if (typeof x.romanValue === 'number' && x.prefix) {
          let num = this.generateRandom(colors.length-1, x.prefix || "");
          let color;
          if (x.color) this.cgCats[x.prefix].color = x.color;
          if (this.cgCats[x.prefix].color) color = this.cgCats[x.prefix].color;
          else {
            color = colors[num];
            this.cgCats[x.prefix].color = color;
            colors.splice(num, 1)
          }
          Vue.set(x, "nameStyled", `<span style="color: ${color}">${x.name.slice(0, xIndex+1)}</span>${x.name.slice(xIndex+1)}`);
        }
      })

      this.cgList.sort((a,b) => {

        if (a.prefix && b.prefix && a.prefix === b.prefix) {
          return a.romanValue - b.romanValue;
        }
        if (a.index === b.index) {
          if (a.prefix && b.prefix) {
            return a.prefix.localeCompare(b.prefix);
          }
          return a.name.localeCompare(b.name);
        }
        return a.index - b.index;
      })

      // console.log(JSON.parse(JSON.stringify(this.cgList)));
      
    },
    cgCatSort() {
      // sort this.cgCats object by index
      this.cgCats = Object.fromEntries(
        Object.entries(this.cgCats).sort(([, a], [, b]) => {
          return (a.index || 21) - (b.index || 21);
        })
      );
    },
    cgBkpCat() {
      this.cgCatSort();
      this.cgCatsLastSave = JSON.stringify(this.cgCats);
    },
    cgCatMoveUp(key) {
      if (!this.cgCats[key]) return;
      let index = this.cgCats[key].index;
      if (index === undefined) index = 21;
      this.cgCats[key].index = index - 1;

      Object.keys(this.cgCats).map(k => {
        if (k !== key && this.cgCats[k].index === index - 1) {
          this.cgCats[k].index = index;
        }
      })
      this.cgCatSort();
      this.styleCgList();
    },
    cgSetColor(key, color) {
      if (!this.cgCats[key]) Vue.set(this.cgCats, key, {});
      Vue.set(this.cgCats[key], "color", color);
      this.styleCgList();
    },
    cgSaveCats() {
      this.cgCatsSaving = true;

      axios.post(Vue.preUrl + "/saveCgCats", {
        cats: this.cgCats
      })
      .then(() => {
        this.cgBkpCat();
        this.cgCatsConfig = false;
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.cgCatsSaving = false;
      });
    },
    cgExportSolutionsToPacks() {
      let rids = [];
      let cars = [];
      this.cgRound.races.map(race => {
        race.cars.map(car => {
          if (car.points > 0) {
            cars.push(car);
          }
        })
      })
      cars = cars.filter(car => {
        if (rids.includes(car.rid)) return false;
        rids.push(car.rid);
        return true;
      })

      this.$router.push({ name: "Packs", params: { cars } })
    },
    cgInitInfo() {
      Vue.set(this.cgRound, "rqFill", 0);
      Vue.set(this.cg.rounds, "i", {});
    },
    cgLoadDash() {
      if (!this.cg || !this.cg.date) return;
      let id = this.cg.date;
      this.cgSeletorDialog = false;
      this.cgRoundSelectorDialog = false;
      window.localStorage.setItem(`cg_${id}`, "d");
      this.cgCurrentId = cg.date;
      this.cgCurrentName = cg.name;
      this.cgCurrentRound = "d";
    },
    cgInitDashDefault() {
      Vue.tryLoadGarageFromStorage();
      if (Vue.garageObj.loaded && this.cgDashUseMyGarage) {
        this.cgInitDash(true);
      } else {
        this.cgInitDash(false);
      }
    },
    cgInitDash(useGarage) {
      if (useGarage && (Vue.garageObj.loaded === false || Object.keys(Vue.garageByRid).length === 0)) {
        this.$store.commit("DEFINE_SNACK", { active: true, error: true, text: "No garage", type: "error" });
        return;
      }
      Vue.set(this.cgRound, "rqFill", 0);

      let obj = {
        name: "Dashboard",
        rounds: [],
        problemRounds: []
      }

      // if patreon tier 3, run predictor for oppos and solutions

      this.cg.rounds.map((round, iround) => {
        let _r = {
          key: iround,
          oppos: round.races.map(race => {
            if (!race.rid) return {};
            let oppo = JSON.parse(JSON.stringify(Vue.all_carsObj[race.rid]));
            oppo.selectedTune = race.tune;
            oppo.customData = {};
            return oppo;
          }),
          event: {
            trackset: [round.races.map(race => { return { track: race.track } })],
            resolvedTrackset: [round.races.map(race => Vue.resolveTrack({ track: race.track }, false, false))]
          },
          bestSolution: [null, null, null, null, null],
        };
        

        if (useGarage) {
          this.cgResolveBestSolution(_r, round, useGarage, iround);
          this.cgResolveSolutionsToUpgrade(_r, round, iround);
          this.cgResolveSolutionsNew(_r, round);
          _r.hasBestSolution = _r.bestSolution.some(car => car && car.rid);
        } else {
          this.cgResolveBestSolution(_r, round, useGarage, iround);
          _r.hasBestSolution = _r.bestSolution.some(car => car && car.rid);
          _r.solutions = this.cgResolveSolutions(_r, round, useGarage, iround);
        }

        this.cgResolveRqSums(_r);


        obj.rounds.push(_r);
      })

      Vue.set(this.cg.rounds, "d", obj);
      this.cg.dashboard = obj;

      if (this.cgDashRetainCars) {
        this.cgDashRetainRun(obj, useGarage);
      }

      if (useGarage) obj.problemRounds = this.cgResolveProblemRounds(obj.rounds);

      this.cgDashLoaded = true;
      setTimeout(() => {
        this.cgDashLoaded = false;
        this.cgReloadIndex = -1;
      }, 1000);
    },
    cgResolveBestSolution(_r, round, useGarage, iround, isRerun = false) {
      let usedRids = {};
      let usedHids = {};
      let rqSum = 0;
      if (round.races.every(race => race.cars.length === 0)) return; // empty orig solutions
      // if (_r.bestSolution.every(car => car?.rid)) return; // nothing to fill

      // if (iround === 1 && useGarage) {
      //   debugger;
      // }

      // if (isRerun) {
      //   // fill already used rids and hids
      //   _r.bestSolution.map((car, irace) => {
      //     if (car && car.rid) {
      //       usedRids[car.rid] = irace;
      //       if (useGarage && Vue.garageByRid[car.rid]) {
      //         let garageCar = Vue.garageByRid[car.rid].find(x => x.tun === car.selectedTune);
      //         if (garageCar) {
      //           usedHids[garageCar.cardRecordId] = irace;
      //         }
      //       }
      //     }
      //   })
      // }
      
      round.races.map((race, irace) => {

        // just sort
        this.cgSolutionsArrSort(race.cars);

        // prioritize 100% match cars from garage
        // if not possible, 
        race.cars.find((car, icar) => {
          if (car.points > 0) {
            if (usedRids[car.rid] === undefined || useGarage) {
              if (useGarage) {
                
                if ((this.cgGarageCars(car.rid) || []).some(x => usedHids[x.cardRecordId] === undefined && this.isBetterTune(x, car, iround, irace))) {
                  _r.bestSolution[irace] = {
                    rid: car.rid,
                    tune: this.lastIsbetterFinalTune,
                    selectedTune: this.lastIsbetterFinalTune,
                    points: car.points,
                    cardRecordId: this.lastIsBetterHid
                  };
                  usedHids[this.lastIsBetterHid] = irace;
                  // usedRids[car.rid] = irace;
                  // if (this.lastIsBetterResult === "better") {
                  //   // _r.bestSolution[irace] = JSON.parse(JSON.stringify(_r.bestSolution[irace]));
                  //   // _r.bestSolution[irace].tune = Vue.garageByHid[this.lastIsBetterHid].tun;
                  //   // push new car into race.cars index icar+1, copy current car but set tune to Vue.garageByHid[this.lastIsBetterHid].tun;
                  //   // race.cars.splice(icar + 1, 0, {
                  //   //   rid: car.rid,
                  //   //   tune: this.lastIsbetterFinalTune,
                  //   //   selectedTune: this.lastIsbetterFinalTune,
                  //   //   points: car.points,
                  //   // });
                  //   race.cars[icar + 1].tune = (Vue.garageByHid[this.lastIsBetterHid].tun || Vue.garageByHid[this.lastIsBetterHid].tunZ);
                  //   race.cars[icar + 1].selectedTune = race.cars[icar + 1].tune;
                  //   _r.bestSolution[irace] = race.cars[icar + 1];
                  // }
                  return true;
                }
              } else {
                // no garage
                _r.bestSolution[irace] = {
                  rid: car.rid,
                  tune: car.tune,
                  selectedTune: car.tune,
                  points: car.points
                };
                usedRids[car.rid] = irace;
                return true;
              }
            }
          }
        });
      });

      // fix no car
      let count = 0;
      let noCarIndex = _r.bestSolution.findIndex(x => !x || !x.rid);
      let currIndex = noCarIndex;
      while (noCarIndex > -1 && count < 15) {
        let res;
        if (!_r.bestSolution[currIndex]?.rid) this.cgTryReplacer(round, _r, usedRids, usedHids, currIndex, useGarage, 0, iround, false, isRerun);
        else if (_r.bestSolution[currIndex]) res = this.cgTryReplacer(round, _r, usedRids, usedHids, currIndex, useGarage, 0, iround, true, isRerun);
        if (res) {
          res = this.cgTryReplacer(round, _r, usedRids, usedHids, noCarIndex, useGarage, 0, iround, true, isRerun);
        }
        noCarIndex = _r.bestSolution.findIndex(x => !x || !x.rid);
        currIndex++;
        if (currIndex >= _r.bestSolution.length) currIndex = 0;
        count++;
      }

      // console.log( _r.bestSolution.map(x => {
      //   return {
      //     rid: x?.rid,
      //     cardRecordId: useGarage && Vue.garageByRid[x?.rid] ? Vue.garageByRid[x.rid].find(y => y.tun === x.tune && usedHids[y.cardRecordId] !== undefined)?.cardRecordId : null,
      //   }
      // }));
      
      rqSum = this.cgSumRQ(_r.bestSolution);
      if (round.rqLimit && rqSum > round.rqLimit) {
        let rqList = _r.bestSolution.map((car, icar) => {
          if (!car || !car.rid) return [icar, 0];
          return [icar, Vue.all_carsObj[car.rid]?.rq || 0];
        });
        rqList.sort((a,b) => {
          return b[1] - a[1];
        });
        for (let i = 0; i < rqList.length; i++) {
          let icar = rqList[i][0];
          let car = _r.bestSolution[icar];
          if (!car || !car.rid) continue;
          
          this.cgTryReplacer(round, _r, usedRids, usedHids, icar, useGarage, rqSum, iround, false, isRerun, true);
          rqSum = this.cgSumRQ(_r.bestSolution);
          if (rqSum <= round.rqLimit) break;
        }
      }
      if (round.rqLimit && rqSum > round.rqLimit ) { // consecutive replacer technique
        let rqList = _r.bestSolution.map((car, icar) => {
          if (!car || !car.rid) return [icar, 0];
          return [icar, Vue.all_carsObj[car.rid]?.rq || 0];
        });
        rqList.sort((a,b) => {
          return b[1] - a[1];
        });
        count = 0;
        currIndex = rqList[count % 5][0];
        while ((round.rqLimit && this.cgSumRQ(_r.bestSolution) > round.rqLimit) && count < 15) {
          // if (iround === 0 && useGarage && currIndex === 1) {
          //   debugger;
          // }
          this.cgTryReplacer(round, _r, usedRids, usedHids, currIndex, useGarage, 0, iround, true, isRerun, true);
          // console.log(_r.bestSolution.map(x => `${Vue.all_carsObj[x?.rid]?.rq || 0} ${x?.rid}`));
          count++;
          currIndex = rqList[count % 5][0];
        }
      }

      // the steps above only look for 5 wins. When they can't fill every race within the rq limit,
      // search again accepting lost races: a round is won by points, not by wins
      if (!_r.bestSolution.every(car => car && car.rid) || (round.rqLimit && this.cgSumRQ(_r.bestSolution) > round.rqLimit)) {
        let lossSolution = this.cgResolveLossSolution(round, useGarage);
        if (lossSolution) _r.bestSolution = lossSolution;
      }

      _r.bestSolution = _r.bestSolution.map(solution => {
        if (!solution || !solution.rid) return {};
        // if (solution.customData) return solution; // done already
        // let car = JSON.parse(JSON.stringify(Vue.all_carsObj[solution.rid]));
        // car.selectedTune = solution.tune;
        // car.customData = {};
        // car.points = solution.points;
        return solution;
      });

      if (isRerun) {
        _r.solutions.map((listCars, irace) => {
          _r.solutions[irace] = _r.solutions[irace].filter(car => {
            if (_r.bestSolution[irace] && car.rid === _r.bestSolution[irace].rid && car.tune === _r.bestSolution[irace].selectedTune) {
              return false;
            }
            return true;
          })
        });
      }
    },
    // Exact search for a winning hand that may lose races. A round is won with 250+ points: a win is worth
    // 50 to 250 and a loss -50 to -250 (a draw 0), so strong wins can carry a lost race
    // (e.g. wins of 250 + 159 + 106 + 50 = 565 still win after the worst loss, -250).
    // A race can take: a car that wins it, a listed loss/draw, or any other garage card allowed in the
    // round (a "filler"), counted as the worst loss since its result is unknown.
    // Prefers the fewest lost races, then the most points, then the lowest rq. Returns null when nothing wins.
    cgResolveLossSolution(round, useGarage) {
      const ROUND_POINTS = 250;
      const WORST_LOSS = -250;
      const MAX_NODES = 200000;
      if (round.races.some(race => !race.rid || !race.track)) return null;
      let n = round.races.length;
      let rqLimit = round.rqLimit || Infinity;

      // garage cards allowed in this round, lowest rq first. Only a few are needed: one per lost race,
      // skipping the ones already racing
      let fillers = [];
      let filterDialog = this.$refs.mainFilterDialog;
      if (useGarage && filterDialog) {
        Object.keys(Vue.garageByRid).map(rid => {
          let car = Vue.all_carsObj[rid];
          let garageCars = this.cgGarageCars(rid);
          if (!car || !garageCars) return;
          if (round.filter && !filterDialog.checkMatchFilter(car, undefined, round.filter)) return;
          garageCars.map(x => {
            fillers.push({ rid, tune: (x.tun || x.tunZ), cardRecordId: x.cardRecordId, dup: x.cardRecordId, rq: car.rq, points: WORST_LOSS, filler: true });
          });
        });
        fillers.sort((a,b) => a.rq - b.rq || a.rid.localeCompare(b.rid));
        fillers = fillers.slice(0, n * 2);
      }

      // wins first (most points first), then listed losses, then the filler placeholder
      let options = round.races.map(race => {
        let list = this.cgLossCandidates(race, useGarage);
        if (fillers.length) list.push({ filler: true, points: WORST_LOSS, rq: fillers[0].rq });
        return list;
      });
      if (options.some(list => list.length === 0)) return null;

      // suffix bounds for pruning
      let sufPoints = new Array(n + 1).fill(0);
      let sufRq = new Array(n + 1).fill(0);
      for (let i = n - 1; i >= 0; i--) {
        sufPoints[i] = sufPoints[i+1] + options[i].reduce((m,c) => Math.max(m, c.points), -Infinity);
        sufRq[i] = sufRq[i+1] + options[i].reduce((m,c) => Math.min(m, c.rq), Infinity);
      }

      let best = null;
      let isBetter = (a, b) => {
        if (!b) return true;
        if (a.losses !== b.losses) return a.losses < b.losses;
        if (a.points !== b.points) return a.points > b.points;
        return a.rq < b.rq;
      };
      let pick = new Array(n).fill(null);
      let usedDup = {};
      let nodes = 0;

      // rq counts each filler at the lowest filler rq; the real fillers are only chosen at the end
      let dfs = (i, points, rq, losses) => {
        if (nodes++ > MAX_NODES) return;
        if (points + sufPoints[i] < ROUND_POINTS) return;
        if (rq + sufRq[i] > rqLimit) return;
        if (best && (losses > best.losses || (losses === best.losses && points + sufPoints[i] < best.points))) return;

        if (i === n) {
          let cars = pick.slice();
          let realRq = rq;
          let k = 0;
          for (let irace = 0; irace < n; irace++) {
            if (!cars[irace].filler) continue;
            while (k < fillers.length && usedDup[fillers[k].dup]) k++;
            if (k === fillers.length) return;
            realRq += fillers[k].rq - fillers[0].rq;
            cars[irace] = fillers[k++];
          }
          if (realRq > rqLimit) return;
          let cand = { cars, points, rq: realRq, losses };
          if (isBetter(cand, best)) best = cand;
          return;
        }

        let list = options[i];
        for (let k = 0; k < list.length; k++) {
          let c = list[k];
          if (!c.filler && usedDup[c.dup]) continue;
          if (!c.filler) usedDup[c.dup] = true;
          pick[i] = c;
          dfs(i + 1, points + c.points, rq + c.rq, losses + (c.points > 0 ? 0 : 1));
          if (!c.filler) delete usedDup[c.dup];
        }
        pick[i] = null;
      };
      dfs(0, 0, 0, 0);

      if (!best) return null;
      return best.cars.map(c => {
        let car = { rid: c.rid, tune: c.tune, selectedTune: c.tune, points: c.points };
        if (c.cardRecordId) car.cardRecordId = c.cardRecordId;
        if (c.points <= 0) car.isLoss = true;
        if (c.filler) car.isLossWorstCase = true;
        return car;
      });
    },
    // the cars that can be placed in a race with a listed result: one entry per garage card (per rid
    // without garage), keeping the best result it reaches. points <= 0 are listed losses or draws
    cgLossCandidates(race, useGarage) {
      let byDup = {};
      race.cars.map(car => {
        if (!car || !car.rid || !Vue.all_carsObj[car.rid] || typeof car.points !== "number") return;
        let entries = [{ rid: car.rid, tune: car.tune, dup: car.rid }];
        if (useGarage) {
          entries = (this.cgGarageCars(car.rid) || []).filter(x => this.isBetterTune(x, car)).map(x => {
            return { rid: car.rid, tune: (x.tun || x.tunZ), cardRecordId: x.cardRecordId, dup: x.cardRecordId };
          });
        }
        entries.map(entry => {
          if (byDup[entry.dup] && byDup[entry.dup].points >= car.points) return;
          byDup[entry.dup] = { ...entry, points: car.points, rq: Vue.all_carsObj[car.rid].rq };
        });
      });
      return Object.values(byDup).sort((a,b) => b.points - a.points || a.rq - b.rq);
    },
    cgDashRetainRun(obj, useGarage) {
      if (!obj || !obj.rounds || obj.rounds.length < 2) return;

      // rounds without a complete valid solution are skipped (they keep whatever they have)
      let idxs = [];
      obj.rounds.map((_r, ri) => {
        if (!_r || !_r.bestSolution || !_r.solutions) return;
        if (!_r.bestSolution.every(car => car && car.rid)) return;
        // swapping cars never checks points: fine when every race is a win, but a hand with a lost
        // race only wins with the points of its current wins
        if (_r.bestSolution.some(car => car.isLoss)) return;
        idxs.push(ri);
      });
      if (idxs.length < 2) return;

      let pools = {};
      let rqCaps = {};
      idxs.map(ri => {
        pools[ri] = this.cgDashRetainBuildPool(obj.rounds[ri], useGarage);
        let rqLimit = this.cg.rounds[ri] ? this.cg.rounds[ri].rqLimit : 0;
        // never allow retain mode to make the rq sum worse than it already is
        rqCaps[ri] = rqLimit ? Math.max(rqLimit, this.cgSumRQ(obj.rounds[ri].bestSolution)) : Infinity;
      });

      // in how many rounds each car (rid + tune) can be used, used as a tie breaker so the
      // algorithm prefers cars that will still be usable in the upcoming rounds
      let availRounds = {};
      idxs.map(ri => {
        let seen = {};
        pools[ri].map(list => list.map(c => { seen[c.key] = true; }));
        Object.keys(seen).map(k => { availRounds[k] = (availRounds[k] || 0) + 1; });
      });

      let assign = {};
      let broken = false;
      idxs.map(ri => {
        assign[ri] = pools[ri].map(list => list.find(c => c.bank === -1));
        if (assign[ri].some(c => !c)) broken = true;
      });
      if (broken) return;

      let countsOf = (arr) => {
        let m = {};
        arr.map(c => { m[c.key] = (m[c.key] || 0) + 1; });
        return m;
      };

      // coordinate descent: re-solving one round with both neighbours frozen can only lower
      // (or keep) the total amount of changes, so sweeping back and forth converges
      let changed = true;
      let sweep = 0;
      while (changed && sweep < 12) {
        changed = false;
        let order = sweep % 2 === 0 ? idxs : idxs.slice().reverse();
        order.map(ri => {
          let pos = idxs.indexOf(ri);
          let prev = pos > 0 ? countsOf(assign[idxs[pos-1]]) : {};
          let next = pos < idxs.length - 1 ? countsOf(assign[idxs[pos+1]]) : {};
          if (!Object.keys(prev).length && !Object.keys(next).length) return;

          let res = this.cgDashRetainSolveRound(pools[ri], assign[ri], prev, next, availRounds, rqCaps[ri]);
          if (!res) return;
          if (!res.some((c, i) => c !== assign[ri][i])) return;
          assign[ri] = res;
          changed = true;
        });
        sweep++;
      }

      idxs.map(ri => {
        this.cgDashRetainApplyRound(obj, ri, assign[ri], useGarage);
      });
    },
    cgDashRetainBuildPool(_r, useGarage) {
      // every car that can legally be placed in each race of this round,
      // the one currently in bestSolution included (bank === -1)
      return _r.bestSolution.map((cur, irace) => {
        let list = [];
        let seen = {};

        let pushCand = (rid, tune, points, cardRecordId, bank) => {
          if (!rid || !Vue.all_carsObj[rid]) return;
          // same rid but different tune counts as a different car
          let key = `${rid}|${tune || ""}`;
          // a bestSolution cannot repeat a cardRecordId (garage) / a rid (no garage)
          let dup = useGarage ? (cardRecordId || `k_${key}`) : rid;
          let sig = `${dup}#${key}`;
          if (seen[sig]) return;
          seen[sig] = true;
          list.push({
            rid,
            tune,
            points,
            cardRecordId,
            key,
            dup,
            rq: Vue.all_carsObj[rid].rq || 0,
            bank
          });
        };

        pushCand(cur.rid, cur.selectedTune || cur.tune, cur.points, cur.cardRecordId, -1);

        (_r.solutions[irace] || []).map((c, ibank) => {
          if (!c || !c.rid) return;
          if (c.originalTune) return; // not owned yet, would need an upgrade simulation
          if (!(c.points > 0)) return;
          if (useGarage && !c.cardRecordId) return;
          pushCand(c.rid, c.tune, c.points, c.cardRecordId, ibank);
        });

        return list;
      });
    },
    cgDashRetainSolveRound(pool, current, prevCounts, nextCounts, availRounds, rqCap) {
      // picks one car per race maximizing how many of them are also used by the
      // previous and the next round, never breaking the duplicate / rq limit rules
      let n = pool.length;
      let MAX_NODES = 40000;

      let annotate = (c) => {
        let pot = 0;
        if (prevCounts[c.key]) pot++;
        if (nextCounts[c.key]) pot++;
        return { ...c, pot, av: availRounds[c.key] || 0 };
      };

      let trimmed = pool.map(list => {
        let annotated = list.map(annotate);
        annotated.sort((a,b) => {
          if (b.pot !== a.pot) return b.pot - a.pot;
          if (b.av !== a.av) return b.av - a.av;
          if (a.rq !== b.rq) return a.rq - b.rq;
          return (b.points || 0) - (a.points || 0);
        });
        let out = annotated.filter(c => c.pot > 0).slice(0, 14)
          .concat(annotated.filter(c => c.pot === 0).slice(0, 7));
        if (!out.some(c => c.bank === -1)) {
          let cur = annotated.find(c => c.bank === -1);
          if (cur) out.push(cur);
        }
        return out;
      });
      if (trimmed.some(list => list.length === 0)) return null;

      // suffix bounds for pruning
      let sufPot = new Array(n + 1).fill(0);
      let sufRq = new Array(n + 1).fill(0);
      for (let i = n - 1; i >= 0; i--) {
        sufPot[i] = sufPot[i+1] + trimmed[i].reduce((m,c) => Math.max(m, c.pot), 0);
        sufRq[i] = sufRq[i+1] + trimmed[i].reduce((m,c) => Math.min(m, c.rq), Infinity);
      }

      // score first, then prefer cars usable in more rounds, then lower rq, then fewer changes
      let cmp = (a, b) => {
        if (a.score !== b.score) return a.score - b.score;
        if (a.av !== b.av) return a.av - b.av;
        if (a.rq !== b.rq) return b.rq - a.rq;
        return b.changes - a.changes;
      };

      let gainOf = (c, usedKey) => {
        let used = usedKey[c.key] || 0;
        let gain = 0;
        if ((prevCounts[c.key] || 0) > used) gain++;
        if ((nextCounts[c.key] || 0) > used) gain++;
        return gain;
      };

      // the current assignment is the baseline, so the result can never get worse
      let best = null;
      let curDups = {};
      let curKeys = {};
      let curScore = 0;
      let curRq = 0;
      let curAv = 0;
      let curOk = true;
      current.map(annotate).map(c => {
        if (curDups[c.dup]) curOk = false;
        curDups[c.dup] = true;
        curScore += gainOf(c, curKeys);
        curKeys[c.key] = (curKeys[c.key] || 0) + 1;
        curRq += c.rq;
        curAv += c.av;
      });
      if (curOk && curRq <= rqCap) {
        best = { score: curScore, av: curAv, rq: curRq, changes: 0, pick: current.slice() };
      }

      let nodes = 0;
      let usedDup = {};
      let usedKey = {};
      let pick = new Array(n).fill(null);

      let dfs = (i, score, rq, av, changes) => {
        if (nodes++ > MAX_NODES) return;
        if (i === n) {
          let cand = { score, av, rq, changes, pick: pick.slice() };
          if (!best || cmp(cand, best) > 0) best = cand;
          return;
        }
        if (best && score + sufPot[i] < best.score) return;
        if (rq + sufRq[i] > rqCap) return;

        let list = trimmed[i];
        for (let k = 0; k < list.length; k++) {
          let c = list[k];
          if (usedDup[c.dup]) continue;
          if (rq + c.rq + sufRq[i+1] > rqCap) continue;

          let used = usedKey[c.key] || 0;
          let gain = gainOf(c, usedKey);

          usedDup[c.dup] = true;
          usedKey[c.key] = used + 1;
          pick[i] = c;
          dfs(i + 1, score + gain, rq + c.rq, av + c.av, changes + (c.bank === -1 ? 0 : 1));
          usedKey[c.key] = used;
          delete usedDup[c.dup];
          pick[i] = null;
          if (nodes > MAX_NODES) return;
        }
      };
      dfs(0, 0, 0, 0, 0);

      if (!best || !best.pick) return null;
      // map back to the original (non annotated) pool entries
      return best.pick.map((c, irace) => {
        return pool[irace].find(x => x.dup === c.dup && x.key === c.key) || c;
      });
    },
    cgDashRetainApplyRound(obj, iround, target, useGarage) {
      let _r = obj.rounds[iround];
      let moves = [];

      for (let irace = 0; irace < target.length; irace++) {
        let t = target[irace];
        if (!t || t.bank === -1) continue;

        let bank = (_r.solutions[irace] || []).findIndex(c => {
          if (!c || !c.rid || c.originalTune) return false;
          if (useGarage) return c.cardRecordId === t.cardRecordId && c.tune === t.tune;
          return c.rid === t.rid && c.tune === t.tune;
        });
        if (bank === -1) return; // cannot place the whole plan, leave this round untouched
        moves.push({ irace, bank });
      }

      // each race owns its own solutions list, so the indexes above stay valid
      moves.map(move => {
        this.cgDashSolutionClick(_r.solutions[move.irace][move.bank], iround, move.irace, move.bank);
      });
    },
    cgSumRQ(bestSolution) {
      let rqSum = 0;
      bestSolution.map(car => {
        if (car && car.rid) {
          rqSum += Vue.all_carsObj[car.rid].rq;
        }
      });
      return rqSum;
    },
    cgTryReplacer(round, _r, usedRids, usedHids, isolution, useGarage, rqSum, iround, notInUseOnly, isRerun, isOverRq) {
      let foundInUse;
      let foundInUseIndex;
      let foundInUseGarageCar;
      let foundNotInUse;
      let foundNotInUseGarageCar;
      let substituteOfGiver;
      let substituteOfGiverGarageCar;
      let currentRQ = _r.bestSolution[isolution] ? Vue.all_carsObj[_r.bestSolution[isolution].rid]?.rq || 0 : 0;

      let LIST = round.races[isolution].cars;
      if (isRerun) LIST = _r.solutions[isolution] || [];

      LIST.find(c => {
        if (!c || !c.rid) return false;
        if (useGarage && !this.cgGarageCars(c.rid)) return false;
        if ((foundNotInUse || notInUseOnly) && foundInUse) return true; // end loop
        if (c.points < 1) return false;
        if (rqSum - currentRQ + Vue.all_carsObj[c.rid].rq > round.rqLimit) return false;

        // a mirror can become the race's solution (foundNotInUse), so it carries the points
        let mirrors = [{ rid: c.rid, tune: c.tune, selectedTune: c.tune, points: c.points, usedIn: usedRids[c.rid] }];
        if (useGarage) {
          mirrors = (this.cgGarageCars(c.rid) || []).filter(x => this.isBetterTune(x, c)).map(x => {
            return { rid: c.rid, tune: (x.tun || x.tunZ), cardRecordId: x.cardRecordId, points: c.points, usedIn: usedHids[x.cardRecordId] };
          });
        }

        mirrors.find(mirror => {
          if ((foundNotInUse || notInUseOnly) && foundInUse) return true; // end loop

          if (mirror.usedIn === undefined && !foundNotInUse && (Vue.all_carsObj[mirror.rid].rq <= currentRQ || !isOverRq)) {
            foundNotInUse = mirror;
            if (useGarage) foundNotInUseGarageCar = Vue.garageByHid[mirror.cardRecordId];
          }
  
          if (mirror.usedIn !== undefined && !foundInUse && !notInUseOnly) {
            round.races[mirror.usedIn].cars.find(c2 => {
              // c2 is other race donate
              if (!c2 || !c2.rid) return false;
              if (c2.points < 1) return false;

              let mirrors_2 = [{ rid: c2.rid, tune: c2.tune, usedIn: usedRids[c2.rid], sameRid: c2.rid === c.rid }];
              if (useGarage) {
                mirrors_2 = (this.cgGarageCars(c2.rid) || []).filter(x => this.isBetterTune(x, c2)).map(x => {
                  return { rid: c2.rid, tune: (x.tun || x.tunZ), cardRecordId: x.cardRecordId, usedIn: usedHids[x.cardRecordId], sameRid: x.cardRecordId === mirror.cardRecordId };
                });
              }

              mirrors_2.find(mirror2 => {
                if (
                  !mirror2.sameRid &&
                  mirror2.usedIn === undefined // the giver should not be used
                ) {
                  substituteOfGiver = c2;
                  if (useGarage) substituteOfGiverGarageCar = Vue.garageByHid[mirror2.cardRecordId];
                  foundInUseIndex = mirror.usedIn;
                }
              });

            });
            if (substituteOfGiver) {
              foundInUse = c;
              if (useGarage) foundInUseGarageCar = this.cgGarageCars(c.rid).find(x => x.cardRecordId === mirror.cardRecordId);
            }
          }
        });
      });

      
      

      if (foundNotInUse) {
        if (_r.bestSolution[isolution]?.rid) {
          // clear the current solution in that index
          delete usedRids[_r.bestSolution[isolution].rid];
          if (useGarage) {
            this.cgReturnToSolutions(_r, round, useGarage, isolution);
            let garageCar = Vue.garageByRid[_r.bestSolution[isolution].rid].find(x => this.isBetterTune(x, _r.bestSolution[isolution]) && usedHids[x.cardRecordId] === isolution);
            if (garageCar) delete usedHids[garageCar.cardRecordId];
          }
        }

        if (useGarage) {
          foundNotInUse = this.cgAddGarageCarAsSolution(_r, round, foundNotInUse, foundNotInUseGarageCar, isolution);
          usedHids[foundNotInUseGarageCar.cardRecordId] = isolution;
          // _r.bestSolution[isolution].points = LIST.find(x => x.cardRecordId === _r.bestSolution[isolution].cardRecordId || (x.rid === _r.bestSolution[isolution].rid && x.tune === _r.bestSolution[isolution].tune))?.points;
        }
        _r.bestSolution[isolution] = foundNotInUse;
        usedRids[foundNotInUse.rid] = isolution;
        return true;

      } else if (foundInUse) {

        // if (iround === 19 && isolution === 4) {
        //   debugger;
        // }
        if (useGarage) {
          foundInUse = this.cgAddGarageCarAsSolution(_r, round, foundInUse, foundInUseGarageCar, isolution);
          substituteOfGiver = this.cgAddGarageCarAsSolution(_r, round, substituteOfGiver, substituteOfGiverGarageCar, foundInUseIndex);

          usedHids[foundInUseGarageCar.cardRecordId] = isolution;
          usedHids[substituteOfGiverGarageCar.cardRecordId] = foundInUseIndex;
        }
        
        _r.bestSolution[isolution] = foundInUse;
        _r.bestSolution[foundInUseIndex] = substituteOfGiver;
        usedRids[foundInUse.rid] = isolution;
        usedRids[substituteOfGiver.rid] = foundInUseIndex;
        return true;
      }

      return false;
    },
    cgResolveSolutions(_r, round, useGarage, iround) {
      return round.races.map((race, irace) => {
        let filteredSolutions = [];
        race.cars.map(car => {
          if (car.points > 0 && (car.rid !== _r.bestSolution[irace].rid || car.tune !== _r.bestSolution[irace].selectedTune)) {
            filteredSolutions.push(car);
          }
        })
        this.cgSolutionsArrSort(filteredSolutions);

        // if (_r.hasBestSolution && _r.bestSolution[irace] && _r.bestSolution[irace].rid) {
        //   filteredSolutions.unshift({
        //     rid: _r.bestSolution[irace].rid,
        //     tune: _r.bestSolution[irace].selectedTune,
        //     points: _r.bestSolution[irace].points
        //   });
        // }
        return filteredSolutions;
      });
    },
    cgResolveSolutionsToUpgrade(_r, round, iround) {
      // let matchedCars = {};
      // _r.solutions.map((listCars, irace) => {
      //   listCars.map(car => {
      //     if (!matchedCars[car.rid]) matchedCars[car.rid] = [];
      //     if (matchedCars[car.rid].includes(car.tune)) return;
      //     matchedCars[car.rid].push(car.tune);
      //   })
      // });
      if (!_r.solutions) _r.solutions = [[], [], [], [], []];

      function pushSol(garageCar, car, irace, isBetter, isOp) {
        _r.solutions[irace].push({
          rid: car.rid,
          tune: car.tune,
          points: car.points,
          originalTune: (garageCar.tun || garageCar.tunZ),
          cardRecordId: garageCar.cardRecordId
        });
        if (isBetter) {
          delete _r.solutions[irace][_r.solutions[irace].length-1].originalTune;
          _r.solutions[irace][_r.solutions[irace].length-1].tune = (garageCar.tun || garageCar.tunZ);
        }
        if (isOp) {
          delete _r.solutions[irace][_r.solutions[irace].length-1].originalTune;
          _r.solutions[irace][_r.solutions[irace].length-1].tune = (garageCar.tun || garageCar.tunZ);
          _r.solutions[irace][_r.solutions[irace].length-1].isTimePredicted = true;
          _r.solutions[irace][_r.solutions[irace].length-1].isFreePredict = true;
          _r.solutions[irace][_r.solutions[irace].length-1].points = car.points - 15;
        }
      }

      round.races.map((race, irace) => {
        let rids = [...(new Set(race.cars.map(car => car.rid)))];



        rids.map(rid => {
          let garageCars = this.cgGarageCars(rid);
          if (!garageCars) return;

          garageCars.map(garageCar => {
            if (_r.bestSolution[irace] && _r.bestSolution[irace].cardRecordId === garageCar.cardRecordId) return;
            let car = race.cars.find(x => x.rid === rid);
            if (!car) return;

            // if (garageCar.tun === car.tune) return false;

            if (this.isBetterTune(garageCar, car, iround, irace)) {
              let solCar = {
                rid: car.rid,
                tune: this.lastIsbetterFinalTune,
                selectedTune: this.lastIsbetterFinalTune,
                points: car.points,
              }
              pushSol(garageCar, solCar, irace, true, false);
              return;
            }
            
            // continue to check if can sol with upgrades

            
            
            let arrTunes = [
              (car.tune || car.selectedTune || ""),
              ...(car.alt || [])
            ]

            let tuneGoalForWin;
            arrTunes.find(tune => {
              let tunZ = tune;
              let is999tune = true;
              if (tune !== "333" && /^[0-3]+$/.test(tune)) {
                is999tune = false;
                tunZ = tune.split('').map(x => Number(x)*3).join('');
              }

              let upgradable = tunZ.split('').every((v,i) => {
                // solution is 133 (233 hidden)
                // garageCar is 212

                if (Number(garageCar.tunZ[i]) > Number(tunZ[i])) {
                  return false;
                }
                return true;
              });

              if (upgradable) {
                tuneGoalForWin = tune;
                return true;
              }

            });

            let newCarObj = {
              ...car,
              tune: tuneGoalForWin || car.tune,
            }

            if (tuneGoalForWin) pushSol(garageCar, newCarObj, irace, false, false);
          });

        });


        race.cars.map(car => {
          if (car.points > 0) {
            if (!this.cgGarageCars(car.rid)) return;
            // find a car in garage that can be upgraded to this tune

            
            

            
          }
        })
        this.cgSolutionsSortByOrigTune(_r.solutions[irace]);
      });
    },
    // My garage: the solutions with a car not in the garage (nor avoided), one per car, its tune with the most
    // points. The "+N new" button of each race, added as a garage edit (see cgDashSolutionClick)
    cgResolveSolutionsNew(_r, round) {
      _r.newSolutions = round.races.map(race => {
        let byRid = {};
        race.cars.forEach(car => {
          let tune = car.tune || car.selectedTune;
          if (!(car.points > 0) || !tune || !Vue.all_carsObj[car.rid]) return;
          if (Vue.garageByRid[car.rid] || this.cgDashAvoidCars.includes(car.rid)) return;
          if (byRid[car.rid] && byRid[car.rid].points >= car.points) return;
          byRid[car.rid] = { rid: car.rid, tune, points: car.points, isNew: true };
        });
        let list = Object.values(byRid);
        this.cgSolutionsArrSort(list);
        return list;
      });
    },
    // the new solutions of a race (dashboard round item) without the cars added to the garage since then
    cgDashNewSolutions(item, irace) {
      if (!item || !item.newSolutions || !this.cgDashUseMyGarage || !Vue.garageObj.loaded) return [];
      // Vue.garageByRid is rebuilt with each change of the edits
      if (!Vue.garageObj.edits) return [];
      return item.newSolutions[irace].filter(car => !Vue.garageByRid[car.rid]);
    },
    cgDashViewNewSolutions(iround, irace) {
      this.cgDashSolutionsDialogRound = iround;
      this.cgDashSolutionsDialogRace = irace;
      this.cgDashNewDialog = true;
    },
    cgResolveRqSums(_r) {
      let sumRqBestSolution = 0;
      _r.hasBestSolution && _r.bestSolution.map(car => {
        if (!car || !car.rid) return;
        sumRqBestSolution += Vue.all_carsObj[car.rid]?.rq || 0;
      })
      _r.bestSolutionRqSum = sumRqBestSolution;

      let sumRqSolutionsFirstLine = 0;
      _r.solutions.map(listCars => {
        if (listCars.length === 0) return;
        sumRqSolutionsFirstLine += Vue.all_carsObj[listCars[0].rid]?.rq || 0;
      })
      _r.solutionsRqSum = sumRqSolutionsFirstLine;
    },
    isBetterTune(x, car, iround, irace) {
      // x === garage car
      // car === solution car
      this.lastIsBetterResult = null;
      this.lastIsbetterFinalTune = null;
      this.lastIsBetterHid = null;
      if ((x.tun || x.tunZ) === car.tune) {
        this.lastIsBetterResult = "equal";
        this.lastIsBetterHid = x.cardRecordId;
        this.lastIsbetterFinalTune = (x.tun || x.tunZ);
        return true;
      };
      let fTun;
      let fTunCar = car.tune || car.selectedTune;
      if (!fTunCar) {
        this.lastIsBetterResult = "worse";
        return false;
      }
      let is999tune = false;
      if (x.tun) fTun = x.tun;
      else if (x.tunZ) {
        fTun = x.tunZ;
        is999tune = true;
      }
      else {
        this.lastIsBetterResult = "worse";
        return false;
      }

      let arrTunes = [
        fTunCar,
        ...(car.alt || [])
      ]


      let better;
      arrTunes.find(tune => {
        if (is999tune && tune) {
          if (tune.split('').every((v,i) => Number(fTun[i]) >= Number(v)*3)) {
            // tune is also 999
          } else {
            tune = tune.split('').map(x => Number(x)*3).join('');
          }
        }
        better = tune.split('').every((v,i) => Number(fTun[i]) >= Number(v));
        if (car.bad && car.bad.includes(fTun)) better = false;

        if (better) {
          this.lastIsBetterResult = "better";
          this.lastIsBetterHid = x.cardRecordId;
          this.lastIsbetterFinalTune = (x.tun || x.tunZ);
        } else {
          this.lastIsBetterResult = "worse";
        } 
        return better;
      });

      return better;
    },
    cgDashToggleMyGarage(value) {
      if (value !== undefined) window.localStorage.setItem("cgDashUseMyGarage", JSON.stringify(value));
      if (!this.user || !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }
      if (!Vue.garageObj.loaded) {
        Vue.loadGarage({ username: this.user.username });
        let vm = this;
        let unwatch = vm.$watch('Vue.garageObj.loaded', (newValue, oldValue) => {
          console.log(`dynamicProperty changed from ${oldValue} to ${newValue}`);
          if (newValue === true) {
            vm.cgDashToggleMyGarage(true);
            unwatch();
          }
        });
        return;
      }
      if (Vue.garageObj.loaded) {
        // console.log("cgDashToggleMyGarage", value);
        this.cgDashUseMyGarage = value;
        this.cgInitDash(this.cgDashUseMyGarage);
      }
    },
    cgReturnToSolutions(_r, round, useGarage, isolution) {
      if (!_r.solutions?.[isolution]) return;

      let found;
      let foundGarage;

      found = _r.solutions[isolution].find(x => {
        if (!x || !x.rid) return false;
        if (x.rid !== _r.bestSolution[isolution].rid) return false;
        if (_r.bestSolution[isolution].cardRecordId) { // tune
          if (x.tune !== _r.bestSolution[isolution].tune) return false;
        } else { // selectedTune
          if (x.tune !== _r.bestSolution[isolution].selectedTune) return false;
        }
        if (_r.bestSolution[isolution].cardRecordId && x.cardRecordId) {
          if (x.cardRecordId !== _r.bestSolution[isolution].cardRecordId) return false;
        }
        return true;
      });

      if (!found) {
        // if (isolution === 3) {
        //   debugger;
        // }
        let obj = {
          rid: _r.bestSolution[isolution].rid,
          tune: _r.bestSolution[isolution].cardRecordId ? _r.bestSolution[isolution].tune : _r.bestSolution[isolution].selectedTune,
          points: _r.bestSolution[isolution].points
        }
        
        if (_r.bestSolution[isolution].isFreePredicted) obj.isFreePredict = true;
        if (_r.bestSolution[isolution].isTimePredicted) obj.isTimePredicted = true;
        if (_r.bestSolution[isolution].originalTune) obj.originalTune = _r.bestSolution[isolution].originalTune;
        if (_r.bestSolution[isolution].cardRecordId) obj.cardRecordId = _r.bestSolution[isolution].cardRecordId;
        _r.solutions[isolution].push(obj);
        this.cgSolutionsArrSort(_r.solutions[isolution]);
      }
    },
    cgAddGarageCarAsSolution(_r, round, matchedSolution, matchedSolutionGarageCar, isolution) {
      // keep the cars list reference and return the new insert if not already included
      return {
        rid: matchedSolution.rid,
        tune: matchedSolutionGarageCar.tun,
        selectedTune: matchedSolutionGarageCar.tun,
        cardRecordId: matchedSolutionGarageCar.cardRecordId,
        points: matchedSolution.points
      }
      
      let LIST = round.races[isolution].cars;

      let isCarIncludedInList = LIST.find((c, ic) => {
        return c.rid === matchedSolution.rid && c.tune === matchedSolutionGarageCar.tun;
      });
      if (!isCarIncludedInList) {
        LIST.push({
          rid: matchedSolution.rid,
          tune: matchedSolutionGarageCar.tun,
          selectedTune: matchedSolutionGarageCar.tun,
          points: matchedSolution.points
        });
        let toReturn = LIST[LIST.length-1];
        this.cgSolutionsArrSort(LIST);
        return toReturn;
      } else {
        return matchedSolution;
      }
    },
    changedAnyDash(iround) {
      console.log("changedAnyDash", iround);
      this.cg.rounds['d'].rounds[iround].oppos.map(car => {
        if (car && car.selectedTune) {
          Vue.set(car, "customData", {});
        }
      })
      this.cg.rounds['d'].rounds[iround].bestSolution.map(car => {
        if (car && car.selectedTune) {
          Vue.set(car, "customData", {});
        }
      })
    },
    cgDashcogClick(car, index, iround) {
      if (!car || !car.rid) return;

      let vm = this;
      this.T_S.$patch((state) => {
        state._g_car.car = Vue.all_carsObj[car.rid];
        state._g_car.tuneDialogCarIndex = index;
        state._g_car.carDetailsList = [];
        state._g_car.showMove = false;
        state._g_car.showDelete = true;
        state._g_car.showTunes = false;
        state._g_car.showAvoid = vm.cgDashUseMyGarage && Vue.garageObj.loaded;
        state._g_car.showRevert = false;
        state._g_car.externalController = true;
        state._g_car.close = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          })
        };
        state._g_car.changed = () => {};
        state._g_car.newIndex = () => {};
        state._g_car.delete = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          });
          vm.cgDashSolutionClick(null, iround, index);
        };
        state._g_car.avoid = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          });
          vm.cgDashAvoidCar(car.rid, iround);
        };
      })
      this.$nextTick().then(() => {
        this.T_S._g_car.dialog = true;
      });

      // this.tuneDialogCarRid = car.rid;
      // this.tuneDialogCarConfig = car;
      // this.tuneDialogCarConfig.selectedTune = car.tune;
      // this.tuneDialogCarIndex = index;
      // this.tuneDialogisOppo = false;
      // this.tuneDialogActive = true;
      // this.tuneDialogTuneWins = [];
      // this.tuneDialogTuneLose = [];
      // this.cgDashSolutionsDialogRound = iround;
      // Vue.carsCompile("R_Medals");
    },
    // the garage copies of a car the dashboard solvers may use. An avoided car has none,
    // so every solver acts as if it is not in the garage
    cgGarageCars(rid) {
      if (this.cgDashAvoidCars.includes(rid)) return undefined;
      return Vue.garageByRid[rid];
    },
    cgDashAvoidCar(rid, iround) {
      if (!this.cgDashAvoidCars.includes(rid)) this.cgDashAvoidCars.push(rid);
      this.cgDashSaveAvoidCars();
      this.cgReloadIndex = iround;
      this.$store.commit("DEFINE_SNACK", {
        active: true,
        correct: true,
        text: this.$t("m_addedToAvoid"),
        type: "success",
        time: 2000
      });
    },
    cgDashAvoidCarClick(rid) {
      // shows the avoided car, its trash button takes it out of the list
      let vm = this;
      this.T_S.$patch((state) => {
        state._g_car.car = Vue.all_carsObj[rid];
        state._g_car.tuneDialogCarIndex = 0;
        state._g_car.carDetailsList = [];
        state._g_car.showMove = false;
        state._g_car.showDelete = true;
        state._g_car.showTunes = false;
        state._g_car.showAvoid = false;
        state._g_car.showRevert = false;
        state._g_car.externalController = true;
        state._g_car.close = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          })
        };
        state._g_car.changed = () => {};
        state._g_car.newIndex = () => {};
        state._g_car.delete = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          });
          vm.cgDashRemoveAvoidCar(rid);
        };
      })
      this.$nextTick().then(() => {
        this.T_S._g_car.dialog = true;
      });
    },
    cgDashRemoveAvoidCar(rid) {
      let index = this.cgDashAvoidCars.indexOf(rid);
      if (index === -1) return;
      this.cgDashAvoidCars.splice(index, 1);
      this.cgDashSaveAvoidCars();
    },
    cgDashClearAvoidCars() {
      this.cgDashAvoidCars.splice(0, this.cgDashAvoidCars.length);
      this.cgDashSaveAvoidCars();
    },
    cgDashSaveAvoidCars() {
      window.localStorage.setItem("cgDashAvoidCars", JSON.stringify(this.cgDashAvoidCars));
    },
    cgDashViewAllSolutions(iround, irace) {
      this.cgDashSolutionsDialogRound = iround;
      this.cgDashSolutionsDialogRace = irace;
      this.cgDashSolutionsDialog = true;
    },
    // after each garage edit (garageEdits mixin): saved soon
    garageEditChanged() {
      this.garageEditSaveSoon();
    },
    cgDashSolutionClick(car, iround, irace, ibank, e) {
      this.cgDashSolutionsDialog = false;
      this.cgDashNewDialog = false;
      // if car is originalTune, the garage car upgraded: a garage edit
      // if car is isNew, not in the garage: a new car in the garage edits, with the tune of the solution
      // if car is isFreePredict, just add/replace to bestSolution
      // if car is normal, just add/replace to bestSolution
      let dashRound = this.cg.rounds['d'].rounds[iround];
      let backupSolutionCar = dashRound.bestSolution[irace] && dashRound.bestSolution[irace].rid ? JSON.parse(JSON.stringify(dashRound.bestSolution[irace])) : null;
      // console.log(car?.cardRecordId, car?.rid);

      if (car && car.isNew) {
        // new car
        let id = this.garageEditCreate(car.rid, car.tune);
        if (!id) return;
        this.cgReloadIndex = iround;

        Vue.set(dashRound.bestSolution, irace, {
          ...JSON.parse(JSON.stringify(Vue.all_carsObj[car.rid])),
          selectedTune: car.tune,
          customData: {},
          points: car.points,
          tune: car.tune,
          cardRecordId: id
        });
      } else if (car && car.originalTune) {
        // upgrade
        if (this.garageEditTune(car.cardRecordId, car.tune)) {
          Vue.delete(car, "originalTune");
          this.cgReloadIndex = iround;
        }

        Vue.set(dashRound.bestSolution, irace, {
          ...JSON.parse(JSON.stringify(Vue.all_carsObj[car.rid])),
          selectedTune: car.tune,
          customData: {},
          points: car.points
        });
      } else if (car) {
        // normal addreplace / free predict
        Vue.set(dashRound.bestSolution, irace, {
          ...JSON.parse(JSON.stringify(Vue.all_carsObj[car.rid])),
          selectedTune: car.tune,
          customData: {},
          points: car.points
        });
        if (car.cardRecordId) {
          Vue.set(dashRound.bestSolution[irace], "tune", car.tune);
          Vue.set(dashRound.bestSolution[irace], "cardRecordId", car.cardRecordId);
        }
      } else {
        // remove best solution
        Vue.set(dashRound.bestSolution, irace, {});
      }

      if (ibank !== undefined) {
        dashRound.solutions[irace].splice(ibank, 1);
      }

      if (backupSolutionCar) {
        let solutionObj = {
          rid: backupSolutionCar.rid,
          tune: backupSolutionCar.selectedTune,
          points: backupSolutionCar.points
        };
        if (backupSolutionCar.isFreePredicted) solutionObj.isFreePredict = true;
        if (backupSolutionCar.isTimePredicted) solutionObj.isTimePredicted = true;
        if (backupSolutionCar.originalTune) solutionObj.originalTune = backupSolutionCar.originalTune;
        if (backupSolutionCar.cardRecordId) solutionObj.cardRecordId = backupSolutionCar.cardRecordId;
        dashRound.solutions[irace].push(solutionObj);
        this.cgSolutionsArrSort(dashRound.solutions[irace]);
      }
      
      this.cgResolveRqSums(dashRound);
    },
    cgSolutionsArrSort(arr) {
      arr.sort((a,b) => {
        if (Vue.all_carsObj[a.rid].rq === Vue.all_carsObj[b.rid].rq) {
          return a.rid.localeCompare(b.rid);
        }
        return Vue.all_carsObj[a.rid].rq - Vue.all_carsObj[b.rid].rq;
      });
    },
    cgSolutionsSortByOrigTune(arr) {
      arr.sort((a,b) => {
        if (a.originalTune && !b.originalTune) return 1;
        if (!a.originalTune && b.originalTune) return -1;
        if (a.rid === b.rid) {
          if (a.originalTune !== b.originalTune) return b.originalTune.localeCompare(a.originalTune);
          return b.tune.localeCompare(a.tune);
        }
        return 0;
      });
    },
    cgResolveProblemRounds(rounds) {
      let problemRounds = [];
      rounds.map((round, iround) => {
        if (!this.cg.rounds[iround].lastAnalyze) return;
        let hasProblem = false;
        round.bestSolution.map((car, irace) => {
          if (!car || !car.rid) {
            hasProblem = true;
          }
        });
        if (!hasProblem) {
          if (round.bestSolutionRqSum > this.cg.rounds[iround].rqLimit) {
            hasProblem = true;
            round.solutions.map(race => {
              this.cgSolutionsArrSort(race);
            })
          }
        }
        if (hasProblem) {
          problemRounds.push(iround);
        }
      });
      return problemRounds;
    },
    toggleCgCatsConfig() {
      this.cgCatsConfig = !this.cgCatsConfig;
    },
    cgChangeTab(tab) {
      this.cgTab = tab;
      if (tab === "dashboard") {
        this.cgTabRoundMemory = this.cgCurrentRound;
        this.loadCgRound(this.cg.date, 'd');
      }
      if (tab === "info") {
        this.cgTabRoundMemory = this.cgCurrentRound;
        this.loadCgRound(this.cg.date, 'i');
      }
      if (tab === "round") {
        let round = 0;
        if (this.cgTabRoundMemory && this.cgTabRoundMemory !== 'd' && this.cgTabRoundMemory !== 'i') round = this.cgTabRoundMemory;
        this.loadCgRound(this.cg.date, round);
      }
    },
    cgNormalizeFormat(cg) {
      if (!cg.rounds) return;
      
      cg.rounds.map(round => {
        round.races.map(race => {
          if (race.tune && race.tune.includes("Other") && race.tune.length > 5) {
            race.tune = race.tune.replace("Other", "");
          }
          race.cars && race.cars.map((car, icar) => {
            if (Array.isArray(car) && typeof car[0] === "number") {
              Vue.set(race.cars, icar, {
                rid: Vue.rn_to_rid[car[0]],
                tune: car[1], // original tune of bank list. Should not be touched
                selectedTune: car[1],
                points: car[2]
              });
              if (car[3]) {
                Vue.set(race.cars[icar], "alt", car[3] );
              }
              if (car[4]) {
                Vue.set(race.cars[icar], "bad", car[4] );
              }
            } else {
              Vue.set(car, "selectedTune", car.tune);
            }
          });
        });
      });
    },
    cgCheckRoundTimes() {
      if (this.cgTab !== 'dashboard') {
        this.cgRound.races.map((race, irace) => {
          let time = Vue.timeCell(race.rid, race.tune, race.track);
          if (time !== race.time) {
            race.time = time;
          }
          if (race.carIndex > -1 && race.cars[race.carIndex] && race.cars[race.carIndex].points === undefined) {
            let time2 = Vue.timeCell(race.cars[race.carIndex].rid, race.cars[race.carIndex].selectedTune, race.track);
            if (typeof time2 !== "number") {
              Vue.set(race.cars[race.carIndex], "points", undefined);
            } else {
              let points = (Vue.userPoints(time2, race.time, race.track) || { v: 1000 }).v;
              Vue.set(race.cars[race.carIndex], "points", points);
            }
          }
        });
        if (this.tuneDialogActive) {
          this.cgLoadYouTimesAfter();
        }

        this.checkPreDoneRounds(this.cg);
        this.cgResolveRqFill();
      }
    },
    cgPrepareSaveRaw() {
      let params = { date: this.cg.date };
      let parsed = JSON.parse(this.cgRaw);

      let keys = [
        "name",
        "info",
      ]

      keys.map(key => {
        if (JSON.stringify(parsed[key]) !== JSON.stringify(this.cg[key])) params[key] = parsed[key];
      });

      console.log(params);
      if (Object.keys(params).length === 1) {
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: "No changes to save"
        });
        return;
      }


      this.cgSaveLoading = true;
      axios.post(Vue.preUrl + "/editCgRaw", params)
      .then(res => {
        this.cgSaveLoading = false;
        this.$store.state.showUpcomingTags = false;
      })
      .catch(error => {
        this.cgSaveLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    cgSpreadFilterToAllRounds() {
      let filter = JSON.stringify(this.cg.rounds[this.cgCurrentRound].filter);
      this.cg.rounds.map(round => {
        Vue.set(round, "filter", JSON.parse(filter));

      });

      let params = {
        date: this.cg.date,
        rounds: this.cg.rounds
      };

      this.cgSaveLoading = true;
      axios.post(Vue.preUrl + "/analyseAllRounds", params)
      .then(res => {
        this.cgSaveLoading = false;
      })
      .catch(error => {
        this.cgSaveLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    cgAnalyseAllRounds() {
      let params = {
        date: this.cg.date,
        rounds: this.cg.rounds
      };

      this.cgSaveLoading = true;
      axios.post(Vue.preUrl + "/analyseAllRounds", params)
      .then(res => {
        this.cgSaveLoading = false;
      })
      .catch(error => {
        this.cgSaveLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    generateRandom(maxInt, stringParam) {
      let sum = 0;
      for (let i = 0; i < stringParam.length; i++){
        sum += stringParam.charCodeAt(i);
      }
      let result = sum % (maxInt+1);
      return result;
    },
    autoFireLoadEvents() {
      console.log("autoFireLoadEvents");
      if (this.eventRefreshResting) return;

      this.loadEvents(false);
      this.eventRefreshResting = true;
      // rest 1 hour
      setTimeout(() => {
        this.eventRefreshResting = false;
      }, (1000 * 60 * 60 * 1) + Math.floor(Math.random() * (1000 * 60 * 5))); // add random 0-5 minutes to avoid all users hitting at the same time
    },
    loadEvents(resolveInitial = true, after) {
      this.eventLoading = true;

      axios.get(Vue.preUrlCharlie + "/searchEvents")
      .then(res => {
        this.eventList = res.data.value;

        if (this.$store.state.showUpcomingTags && this.user && this.user.username === 'TiagoXavi') {
          this.eventParsedList.push({ "rqLimit": 444, "trackset": [ [ "drag30130_a00", "mtSlalom_a00", "gForcer_a00", "mnGforce_a00", "mnCity_a01" ], [ "tCircuit_a00", "gForce_a00", "fast_a01", "mtSlalom_a01", "hairpin_a01" ], [ "mtHairpin_a00", "mtSlalom_a00", "mtTwisty_a01", "tRoad_a01", "kart_a01" ], [ "forest_a00", "kart_a00", "mtSlalom_a00", "mtHairpin_a01", "carPark_a01" ] ], "filter2": { "name": "1x", "prizesModel": [ "Prize Cars", "Non-Prize Cars" ] }, "user": "TiagoXavi", "comp": [ { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Standard" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Standard" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] } ], "name": "Fantastic Ford", "startDateTime": "2025-07-25T20:00:00.000Z", "flexibleCriteriaRequired": [ 4 ], "icons": [ "asphalt", "rain" ], "date": "fantastic_ford", "image": "EventFord", "realDate": "2025-07-22T20:27:12.983Z", "filter": { "brandsModel": [ "Ford" ], "name": "4x" }, "bucketSize": 100, "filteringQueryStrings": [ "[\"((\\\"manufacturerguid\\\"=\\\"3b3d7baa-939d-44f3-b77b-75fc081d0c8b\\\"))\"]" ], "tag": "Standard", "eid": "t", "endDateTime": "2025-07-27T20:00:00.000Z", "hidden": false, "ticketRegenerationTime": 1800000 })
          this.eventParsedList.push({ "rqLimit": 400, "trackset": [ [ "drag50150_a00", "tokyoDrag_a01", "fast_a01", "tokyoLoop_a01", "slalom_a01" ], [ "fast_a00", "kart_a01", "csSmall_a00", "tokyoGforce_a01", "csMed_a01" ], [ "drag150b_a00", "tokyoDrag_a01", "tokyoOverpass_a00", "tokyoBridge_a01", "tokyoLoop_a01" ], [ "tokyoDrag_a01", "mile4_a01", "tokyoOverpass_a00", "tCircuitr_a00", "tokyoBridge_a01" ] ], "user": "TiagoXavi", "comp": [ { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Standard" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] } ], "name": "IRGP Endurance Cup", "startDateTime": "2025-07-24T20:00:00.000Z", "flexibleCriteriaRequired": [ 5, 5, 5 ], "icons": [ "rain", "asphalt" ], "date": "irgp_endurance_cup", "image": "EventOverloaded", "realDate": "2025-07-24T18:03:25.843Z", "filter": { "tagsModel": [ "German Renaissance", "Italian Renaissance" ], "tyresModel": [ "Performance", "Standard" ], "prizesModel": [ "Non-Prize Cars" ] }, "bucketSize": 128, "filteringQueryStrings": [ "[\"((\\\"tags\\\"=\\\"200000\\\"|\\\"tags\\\"=\\\"400000\\\"))\"]", "[\"((\\\"tyretype\\\"=\\\"HiPerformance\\\"|\\\"tyretype\\\"=\\\"Tourism\\\"))\"]", "[\"((\\\"isprizecar\\\"=\\\"0\\\"))\"]" ], "tag": "Special LiveOps", "eid": "t", "endDateTime": "2025-07-27T20:00:00.000Z", "hidden": false, "ticketRegenerationTime": 900000 })
          this.eventParsedList.push({ "eid": "t", "date": "lucky_number_seven", "bucketSize": 100, "comp": [ { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Speedster" ], "tyres": [ "Performance" ] } ], "endDateTime": "2025-07-19T20:00:00.000Z", "filter": { "year2Model": [ 2017, 2007, 1997, 1987, 1970, 1971, 1972, 1973, 1974, 1975, 1976, 1977, 1978, 1979 ] }, "filteringQueryStrings": [ "[\"((\\\"year\\\"=\\\"2017\\\"))\"]", "[\"((\\\"year\\\"=\\\"2007\\\"))\"]", "[\"((\\\"year\\\"=\\\"1997\\\"))\"]", "[\"((\\\"year\\\"=\\\"1987\\\"))\"]", "[\"((\\\"year\\\"=\\\"1970-1979\\\"))\"]" ], "flexibleCriteriaRequired": [ 1, 1, 1, 1, 1 ], "hidden": true, "icons": [ "asphalt", "rain" ], "image": "Event70s", "name": "Lucky Number Seven", "realDate": "2025-07-14T20:16:31.182Z", "rqLimit": 365, "startDateTime": "2025-07-17T20:00:00.000Z", "tag": "Standard", "ticketRegenerationTime": 1800000, "trackset": [ [ "mile2_a00", "mile4_a00", "mnCity_a00", "mnCityNarrow_a00", "mnHairpin_a01" ], [ "testBowl_a00", "mile2_a00", "mile4_a00", "tRoad_a00", "drag100b_a01" ], [ "testBowl_a00", "drag100_a00", "kart_a00", "slalom_a00", "drag100b_a01" ], [ "mile1_a00", "oceanLongDrag_a00", "mile4_a00", "fast_a00", "fast_a01" ] ], "user": "TiagoXavi" })
          this.eventParsedList.push({ "eid": "t", "date": "lancer_evolution_ii_group_a_quals", "bucketSize": 300, "comp": [ { "clearance": [ ], "drives": [ "2WD" ], "meta": [ "Twister" ], "tyres": [ "Standard", "Off-road" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Speedster" ], "tyres": [ "Standard", "All-surface" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Standard" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Off-road" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Off-road" ] } ], "endDateTime": "2025-06-29T20:00:00.000Z", "filter": { "tagsModel": [ "Asia-Pacific Grand Prix" ], "tyresModel": [ "Standard", "All-surface", "Off-road" ] }, "filteringQueryStrings": [ "[\"((\\\"tags\\\"=\\\"1000000000000\\\"))\"]", "[\"((\\\"tyretype\\\"=\\\"Tourism\\\"|\\\"tyretype\\\"=\\\"All-Surface\\\"|\\\"tyretype\\\"=\\\"Offroad\\\"))\"]" ], "flexibleCriteriaRequired": [ 5, 5 ], "hidden": false, "icons": [ "rain", "dirt", "asphalt" ], "image": "EventTriSeries", "name": "Lancer Evolution II Group A Quals", "realDate": "2025-06-26T17:28:29.560Z", "rqLimit": 350, "startDateTime": "2025-06-26T20:00:00.000Z", "tag": "Tri-Series", "ticketRegenerationTime": 1800000, "trackset": [ [ "mtSlalom_a00", "mtHairpin_a01", "mtTwisty_a01", "rallySmall_a40", "forestRiver_a41" ], [ "gForce_a00", "canyonTour_a01", "tRoad_a01", "butte_a40", "slalom_a50" ], [ "hairpin_a00", "hairpin_a01", "tRoad_a01", "hairpin_a60", "tRoad_a60" ], [ "mtTwisty_a00", "dealsGapBack_a41", "dealsGap_a01", "forestRiver_a41", "mtHairpin_a10" ] ], "user": "TiagoXavi" })
          this.eventParsedList.push({ "eid": "t", "date": "eliminator_heat_1", "bucketSize": 1000, "comp": [ { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ "Mid" ], "drives": [ "2WD" ], "meta": [ "Twister" ], "tyres": [ "Standard" ] }, { "clearance": [ "Mid" ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Standard" ] }, { "clearance": [ "High" ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "All-surface", "Off-road" ] } ], "endDateTime": "2025-08-14T20:00:00.000Z", "filter": { "classesModel": [ "F", "E" ], "prizesModel": [ "Non-Prize Cars" ] }, "filteringQueryStrings": [ "[\"((\\\"isprizecar\\\"=\\\"0\\\"))\"]", "[\"((\\\"tier\\\"=\\\"1\\\"|\\\"tier\\\"=\\\"2\\\"))\"]" ], "flexibleCriteriaRequired": [ 5, 5 ], "hidden": false, "icons": [ "asphalt", "rain", "clearanceW" ], "image": "ChallengeCategoryRacingRoyalty", "name": "Eliminator Heat 1", "realDate": "2025-08-12T16:49:45.067Z", "rqLimit": 150, "startDateTime": "2025-08-12T20:00:00.000Z", "tag": "Special LiveOps", "ticketRegenerationTime": 1800000, "trackset": [ [ "mile4_a00", "fast_a00", "csMed_a01", "carPark_a01", "slalom_a20" ], [ "oceanHighway_a00", "mnCityNarrow_a00", "oceanCity_a00", "mnHairpin_a01", "oceanSlalom_ac1" ], [ "tRoad_a00", "carPark_a00", "csSmall_a01", "csMed_a01", "tRoad_a11" ], [ "mile4_a00", "mile2_a00", "fast_a01", "gForce_a01", "moto_a11" ] ], "user": "TiagoXavi" })
          this.eventParsedList.push({ "eid": "t", "date": "eliminator_heat_2", "bucketSize": 800, "comp": [ { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ], "tyres": [ "Performance" ] }, { "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ], "tyres": [ "Performance", "Slick" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Standard" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Standard" ] }, { "clearance": [ ], "drives": [ "4WD" ], "meta": [ "Twister" ], "tyres": [ "Off-road" ] } ], "endDateTime": "2025-08-16T20:00:00.000Z", "filter": { "prizesModel": [ "Non-Prize Cars" ], "tagsModel": [ "Amalfi Coast Cruising", "Enter the Black Forest", "Learn the Savannah Way", "Loch to Loch", "Pacific Coast Highway", "World Expo" ] }, "filteringQueryStrings": [ "[\"((\\\"isprizecar\\\"=\\\"0\\\"))\"]", "[\"((\\\"tags\\\"=\\\"800000000000\\\"|\\\"tags\\\"=\\\"400000000000\\\"|\\\"tags\\\"=\\\"200000000000\\\"|\\\"tags\\\"=\\\"100000000000\\\"|\\\"tags\\\"=\\\"40000000000\\\"|\\\"tags\\\"=\\\"80000000000\\\"|))\"]" ], "flexibleCriteriaRequired": [ 5, 5 ], "hidden": false, "icons": [ "asphalt", "rain", "snow" ], "image": "ChallengeCategoryRacingRoyalty", "name": "Eliminator Heat 2", "realDate": "2025-08-14T20:35:11.876Z", "rqLimit": 230, "startDateTime": "2025-08-14T20:00:00.000Z", "tag": "Special LiveOps", "ticketRegenerationTime": 1800000, "trackset": [ [ "mile1_a00", "tRoad_a00", "hairpin_a01", "tRoad_a01", "hairpin_a60" ], [ "mile1_a00", "tRoad_a00", "hairpin_a01", "tRoad_a01", "tRoad_a60" ], [ "mile1_a00", "tRoad_a00", "hairpin_a01", "tRoad_a01", "tRoad_a60" ], [ "mtHill_a01", "mtHairpin_a00", "lumberForest_a40", "lumberRiver_a11", "lumberForest_ah1" ] ], "user": "ELtotheLIS" })
          this.eventParsedList.push({ "rqLimit": 350, "trackset": [ [ "mile1r_a00", "tokyoDrag_a00", "mile4r_a00", "tokyoOffRamp_a01", "tokyoGforce_a01" ], [ "mile1_a00", "mnCity_a00", "mnGforce_a00", "mile4_a01", "slalom_a01" ], [ "mile2_a00", "mile4_a00", "fastr_a00", "tCircuit_a01", "tRoad_a01" ], [ "miCauseDrag_a00", "miCause_a00", "tRoad_a00", "miStreets1_a01", "miGforce_a01" ] ], "user": "TiagoXavi", "comp": [ { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ] }, { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Standard" ], "clearance": [], "drives": [], "meta": [ "Twister" ] } ], "name": "Wrath Of The Coupe", "startDateTime": "2025-08-19T20:00:00.000Z", "flexibleCriteriaRequired": [ 5, 5 ], "icons": [ "asphalt", "rain" ], "date": "wrath_of_the_coupe", "image": "EventTwoTone", "realDate": "2025-08-16T23:47:57.615Z", "filter": { "countrysModel": [ "FR", "IT" ], "bodyTypesModel": [ "Coupe" ] }, "bucketSize": 100, "filteringQueryStrings": [ "[\"((\\\"country\\\"=\\\"France\\\"|\\\"country\\\"=\\\"Italy\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Coupe\\\"))\"]" ], "tag": "Collection Series", "eid": "t", "endDateTime": "2025-08-21T20:00:00.000Z", "hidden": false, "ticketRegenerationTime": 1800000 })
          this.eventParsedList.push({ "rqLimit": 500, "trackset": [ [ "tCircuit_a00", "hairpin_a00", "mnGforce_a00", "gForce_a00", "slalom_a00" ], [ "tCircuit_a00", "carPark_a00", "mnGforce_a00", "gForce_a00", "slalom_a00" ], [ "nwCathedral_a00", "tCircuit_a00", "nwSlalom_a00", "gForce_a00", "nwGforce_a00" ], [ "fast_a00", "nwLoop_a00", "nwSlalom_a00", "nwCircuit_a00", "nwGforce_a00" ] ], "filter2": { "name": "2x", "drivesModel": [ "4WD" ], "countrysModel": [ "JP" ], "tyresModel": [ "Performance" ], "prizesModel": [ "Non-Prize Cars" ] }, "user": "TiagoXavi", "filter3": { "name": "2x", "drivesModel": [ "4WD" ], "countrysModel": [ "FR" ], "tyresModel": [ "Performance" ], "prizesModel": [ "Non-Prize Cars" ] }, "comp": [ { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Twister" ] } ], "name": "Eliminator Finals", "startDateTime": "2025-08-20T20:00:00.000Z", "flexibleCriteriaRequired": [ 5, 5, 2, 2, 5, 5 ], "icons": [ "asphalt" ], "date": "eliminator_finals", "image": "ChallengeCategoryRacingRoyalty", "realDate": "2025-08-20T20:06:33.182Z", "filter": { "countrysModel": [ "JP", "FR" ], "weightEnd": 7000, "clearancesModel": [], "fuel": [ "Bioethanol", "Diesel", "Electric", "Hybrid", "Hydrogen", "Misc", "Petrol" ], "tyresModel": [ "Performance" ], "customTagsModel": [], "yearModel": [ 1910, 2025 ], "tags_challenge": [ "5th Anniversary", "Around the World", "As Seen on YT", "Call of the Wild", "Chariots of the Gods", "Christmas Collection", "Christmas Collection 22", "Coast to Coast", "Cutting Edge", "Desperados", "Electric Excellence", "Famous Tracks", "Filberto's Collection", "Gaz's Collection", "Gunter's Collection", "Harriet's Collection", "Heavy Metal", "Hugo's Collection", "Immortalised in Carbon", "In the Shadows", "In the Shadows 24", "Interstellar", "Legrand's Collection", "Lina's Collection", "Lina's Collection 2", "Loves Me, Loves Me Not", "Marilyn's Collection", "New Beginnings", "Nightmare Fuel", "Niklas' Collection", "Niklas' Collection 2", "Old Guard", "Photo Finish", "Racing Royalty", "Reclassified", "Ride of the Valkyries", "Riders on the Storm", "Roads Most Travelled", "Sara's Collection", "Silver Screen", "Summer Games", "Summer Games 24", "Summer Games 25", "The Great Outdoors", "The Horror Show", "The Unicorns", "Touma's Collection", "Trading Paint", "Two Tone", "Ximena's Collection", "Year of the Dragon", "Year of the Ox", "Year of the Rabbit", "Year of the Rat", "Year of the Snake", "Year of the Tiger" ], "tags2Model": [], "typesModel": [], "tcsModel": [], "yearStart": 1910, "topSpeedModel": [ 25, 330 ], "handEnd": 110, "mraEnd": 160, "fuelModel": [], "prizesModel": [ "Non-Prize Cars" ], "tags": [ "5th Anniversary", "Around the World", "As Seen on YT", "Call of the Wild", "Chariots of the Gods", "Christmas Collection", "Christmas Collection 22", "Coast to Coast", "Cutting Edge", "Desperados", "Electric Excellence", "Famous Tracks", "Filberto's Collection", "Gaz's Collection", "Gunter's Collection", "Harriet's Collection", "Heavy Metal", "Hugo's Collection", "Immortalised in Carbon", "In the Shadows", "In the Shadows 24", "Interstellar", "Legrand's Collection", "Lina's Collection", "Lina's Collection 2", "Loves Me, Loves Me Not", "Marilyn's Collection", "New Beginnings", "Nightmare Fuel", "Niklas' Collection", "Niklas' Collection 2", "Old Guard", "Photo Finish", "Racing Royalty", "Reclassified", "Ride of the Valkyries", "Riders on the Storm", "Roads Most Travelled", "Sara's Collection", "Silver Screen", "Summer Games", "Summer Games 24", "Summer Games 25", "The Great Outdoors", "The Horror Show", "The Unicorns", "Touma's Collection", "Trading Paint", "Two Tone", "Ximena's Collection", "Year of the Dragon", "Year of the Ox", "Year of the Rabbit", "Year of the Rat", "Year of the Snake", "Year of the Tiger", "French Riviera", "Asia-Pacific Revival", "European Grand Tour", "American Overdrive", "European New Wave", "Asia-Pacific Grand Prix", "Pacific Coast Highway", "Learn the Savannah Way", "Loch to Loch", "Amalfi Coast Cruising", "Enter the Black Forest", "World Expo", "Japan Pro Tour", "American Frontier", "European Revolution", "Great Exhibition", "Italian Renaissance", "German Renaissance", "French Renaissance", "American Dream", "Originals", "Concept", "Drivers Choice", "Eco Friendly", "Hot Hatch", "Hypercar", "Iconic Variant", "Innovative", "Motorsport", "Muscle Car", "None", "Oddities", "Road", "Sleeper", "Street Racer", "Style Icon", "Team Favourite", "Track", "Ultra Expensive", "Wild Ride", "Rest of the World", "Sub-Zero", "Supercar", "Beige", "Black", "Blue", "Brown", "Gold", "Green", "Orange", "Pink", "Purple", "Red", "Silver/Grey", "Turquoise", "White", "Yellow" ], "brandsModel": [], "brake": [ "A", "B", "C" ], "tagsModel": [], "topSpeedEnd": 330, "drives": [ "FWD", "RWD", "4WD" ], "tags_expansion": [ "French Riviera", "Asia-Pacific Revival", "European Grand Tour", "American Overdrive", "European New Wave", "Asia-Pacific Grand Prix", "Pacific Coast Highway", "Learn the Savannah Way", "Loch to Loch", "Amalfi Coast Cruising", "Enter the Black Forest", "World Expo", "Japan Pro Tour", "American Frontier", "European Revolution", "Great Exhibition", "Italian Renaissance", "German Renaissance", "French Renaissance", "American Dream", "Originals" ], "prizes": [ "Prize Cars", "Non-Prize Cars" ], "name": "★", "clearances": [ "Low", "Mid", "High" ], "tags3Model": [], "tunesModel": [], "acelEnd": 40, "rqStart": 10, "tags_color": [ "Beige", "Black", "Blue", "Brown", "Gold", "Green", "Orange", "Pink", "Purple", "Red", "Silver/Grey", "Turquoise", "White", "Yellow" ], "tags_permanentDied": [ "Rest of the World", "Sub-Zero", "Supercar" ], "year2Model": [], "classes": [ "F", "E", "D", "C", "B", "A", "S" ], "classesModel": [], "handStart": 30, "countrys": [ "US", "DE", "JP", "GB", "IT", "FR", "AU", "SE", "KR", "CZ", "CN", "NL", "BR", "MY", "AT", "DK", "HR", "ZA", "NZ", "AE", "AR", "IN", "MX", "CH" ], "weightModel": [ 300, 7000 ], "brakeModel": [], "classesColors": [ "#878787", "#76F273", "#1CCCFF", "#FFF62B", "#FF3538", "#8C5CFF", "#FFAF17" ], "mraStart": 0, "seatsStart": 1, "engine": [ "Front", "Mid", "Mid-rear", "Mixed", "Rear" ], "handModel": [ 30, 110 ], "approveModel": false, "topSpeedStart": 25, "bodyTypesModel": [], "tyres": [ "Performance", "Standard", "All-surface", "Off-road", "Slick" ], "rqModel": [ 10, 119 ], "bodyTypes": [ "Convertible", "Coupe", "Estate", "Hatchback", "MPV", "Pickup", "Roadster", "Saloon", "SUV", "Van" ], "tunes": [ "332", "323", "233", "111", "Custom", "Best" ], "engineModel": [], "brands": [ "AC", "Acura", "Alfa Romeo", "Alpine", "AMC", "Apollo", "Arash", "Ariel", "Aston Martin", "Audi", "Austin", "BAC", "Bentley", "Bizzarrini", "BMW", "Brabham", "Bristol", "Bufori", "Bugatti", "Buick", "Cadillac", "Caterham", "Chevrolet", "Chrysler", "Citroen", "De Tomaso", "DMC", "Dodge", "Donkervoort", "Drako", "DS", "Eagle", "Fiat", "Ford", "Geo", "Ginetta", "Giocattolo", "GMC", "Hennessey", "Holden", "Honda", "Hudson", "Hummer", "Hyundai", "Infiniti", "Jaguar", "Koenigsegg", "KTM", "Lamborghini", "Lancia", "Land Rover", "Lincoln", "Lotus", "Maserati", "Matra", "Mazda", "McLaren", "McMurtry", "Mercedes-Benz", "Mercury", "MG", "Mini", "Mitsubishi", "Mitsuoka", "Morgan", "Nissan", "Oldsmobile", "Pagani", "Peugeot", "Pininfarina", "Plymouth", "Pontiac", "Porsche", "Radical", "RAM", "Renault", "Rezvani", "Rimac", "Rover", "RUF", "Saleen", "Saturn", "SCG", "Skoda", "Smart", "Spyker", "Subaru", "Suzuki", "Talbot", "TVR", "Ultima", "Vauxhall", "Volkswagen", "Volvo", "W Motors", "Zenos", "Zenvo" ], "rqEnd": 119, "yearEnd": 2025, "drivesModel": [ "4WD" ], "seatsModel": [ 1, 9 ], "mraModel": [ 0, 160 ], "acelStart": 1.5, "acelModel": [ 1.5, 40 ], "absModel": [], "seatsEnd": 9, "seats2Model": [], "tags_permanent": [ "Concept", "Drivers Choice", "Eco Friendly", "Hot Hatch", "Hypercar", "Iconic Variant", "Innovative", "Motorsport", "Muscle Car", "None", "Oddities", "Road", "Sleeper", "Street Racer", "Style Icon", "Team Favourite", "Track", "Ultra Expensive", "Wild Ride" ], "weightStart": 300 }, "bucketSize": 100, "filteringQueryStrings": [ "[\"((\\\"isprizecar\\\"=\\\"0\\\"))\"]", "[\"((\\\"country\\\"=\\\"France\\\"|\\\"country\\\"=\\\"Japan\\\"))\"]", "[\"((\\\"country\\\"=\\\"France\\\"))\"]", "[\"((\\\"country\\\"=\\\"Japan\\\"))\"]", "[\"((\\\"tyretype\\\"=\\\"HiPerformance\\\"))\"]", "[\"((\\\"drivetype\\\"=\\\"FourWD\\\"))\"]" ], "tag": "Special LiveOps", "eid": "t", "endDateTime": "2025-08-22T20:00:00.000Z", "hidden": false, "ticketRegenerationTime": 1800000 })
          this.eventParsedList.push({ "rqLimit": 500, "trackset": [ [ "drag100_a00", "kart_a00", "csSmall_a00", "csMed_a01", "rallySmall_a40" ], [ "mile2_a00", "fast_a00", "mnCityLong_a00", "tCircuit_a01", "moto_a11" ], [ "hairpin_a00", "tRoad_a00", "mnCityLong_a00", "slalom_a01", "moto_a11" ], [ "drag100_a00", "indoorKart_a00", "csMed_a00", "csSmall_a01", "rallySmall_a40" ] ], "filter2": { "name": "2x", "countrysModel": [ "GB" ], "tagsModel": [ "European New Wave", "World Expo" ], "prizesModel": [ "Non-Prize Cars" ] }, "user": "TiagoXavi", "filter3": { "name": "2x", "countrysModel": [ "CZ" ], "tagsModel": [ "European New Wave", "World Expo" ], "prizesModel": [ "Non-Prize Cars" ] }, "comp": [ { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Dragster" ] }, { "tyres": [ "Performance", "Slick" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Off-road" ], "clearance": [ "Mid" ], "drives": [], "meta": [ "Twister" ] }, { "tyres": [ "Standard" ], "clearance": [ "Mid" ], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Off-road" ], "clearance": [ "High" ], "drives": [ "4WD" ], "meta": [ "Twister" ] } ], "name": "GT Pro Circuit", "startDateTime": "2025-09-09T20:00:00.000Z", "flexibleCriteriaRequired": [ 5, 5, 5, 2, 2 ], "icons": [ "asphalt", "dirt" ], "date": "gt_pro_circuit", "image": "EventGTSeries", "realDate": "2025-09-09T17:08:41.697Z", "filter": { "countrysModel": [ "GB", "CZ" ], "weightEnd": 7000, "clearancesModel": [], "fuel": [ "Bioethanol", "Diesel", "Electric", "Hybrid", "Hydrogen", "Misc", "Petrol" ], "tyresModel": [], "customTagsModel": [], "yearModel": [ 1910, 2025 ], "tags_challenge": [ "5th Anniversary", "Around the World", "As Seen on YT", "Call of the Wild", "Chariots of the Gods", "Christmas Collection", "Christmas Collection 22", "Coast to Coast", "Cutting Edge", "Desperados", "Electric Excellence", "Famous Tracks", "Filberto's Collection", "Gaz's Collection", "Gaz's Collection 2", "Gunter's Collection", "Harriet's Collection", "Heavy Metal", "Hugo's Collection", "Immortalised in Carbon", "In the Shadows", "In the Shadows 24", "Interstellar", "Legrand's Collection", "Lina's Collection", "Lina's Collection 2", "Loves Me, Loves Me Not", "Marilyn's Collection", "Marilyn's Collection 2", "New Beginnings", "Nightmare Fuel", "Niklas' Collection", "Niklas' Collection 2", "Old Guard", "Photo Finish", "Racing Royalty", "Reclassified", "Ride of the Valkyries", "Riders on the Storm", "Roads Most Travelled", "Sara's Collection", "Silver Screen", "Summer Games", "Summer Games 24", "Summer Games 25", "The Great Outdoors", "The Horror Show", "The Unicorns", "Touma's Collection", "Trading Paint", "Two Tone", "Ximena's Collection", "Year of the Dragon", "Year of the Ox", "Year of the Rabbit", "Year of the Rat", "Year of the Snake", "Year of the Tiger" ], "tags2Model": [], "typesModel": [], "tcsModel": [], "yearStart": 1910, "topSpeedModel": [ 25, 330 ], "handEnd": 110, "mraEnd": 160, "fuelModel": [], "prizesModel": [ "Non-Prize Cars" ], "tags": [ "5th Anniversary", "Around the World", "As Seen on YT", "Call of the Wild", "Chariots of the Gods", "Christmas Collection", "Christmas Collection 22", "Coast to Coast", "Cutting Edge", "Desperados", "Electric Excellence", "Famous Tracks", "Filberto's Collection", "Gaz's Collection", "Gaz's Collection 2", "Gunter's Collection", "Harriet's Collection", "Heavy Metal", "Hugo's Collection", "Immortalised in Carbon", "In the Shadows", "In the Shadows 24", "Interstellar", "Legrand's Collection", "Lina's Collection", "Lina's Collection 2", "Loves Me, Loves Me Not", "Marilyn's Collection", "Marilyn's Collection 2", "New Beginnings", "Nightmare Fuel", "Niklas' Collection", "Niklas' Collection 2", "Old Guard", "Photo Finish", "Racing Royalty", "Reclassified", "Ride of the Valkyries", "Riders on the Storm", "Roads Most Travelled", "Sara's Collection", "Silver Screen", "Summer Games", "Summer Games 24", "Summer Games 25", "The Great Outdoors", "The Horror Show", "The Unicorns", "Touma's Collection", "Trading Paint", "Two Tone", "Ximena's Collection", "Year of the Dragon", "Year of the Ox", "Year of the Rabbit", "Year of the Rat", "Year of the Snake", "Year of the Tiger", "German Powerhaus", "French Riviera", "Asia-Pacific Revival", "European Grand Tour", "American Overdrive", "European New Wave", "Asia-Pacific Grand Prix", "Pacific Coast Highway", "Learn the Savannah Way", "Loch to Loch", "Amalfi Coast Cruising", "Enter the Black Forest", "World Expo", "Japan Pro Tour", "American Frontier", "European Revolution", "Great Exhibition", "Italian Renaissance", "German Renaissance", "French Renaissance", "American Dream", "Originals", "Concept", "Drivers Choice", "Eco Friendly", "Hot Hatch", "Hypercar", "Iconic Variant", "Innovative", "Motorsport", "Muscle Car", "None", "Oddities", "Road", "Sleeper", "Street Racer", "Style Icon", "Team Favourite", "Track", "Ultra Expensive", "Wild Ride", "Rest of the World", "Sub-Zero", "Supercar", "Beige", "Black", "Blue", "Brown", "Gold", "Green", "Orange", "Pink", "Purple", "Red", "Silver/Grey", "Turquoise", "White", "Yellow" ], "brandsModel": [], "brake": [ "A", "B", "C" ], "tagsModel": [ "European New Wave", "World Expo" ], "topSpeedEnd": 330, "drives": [ "FWD", "RWD", "4WD" ], "tags_expansion": [ "German Powerhaus", "French Riviera", "Asia-Pacific Revival", "European Grand Tour", "American Overdrive", "European New Wave", "Asia-Pacific Grand Prix", "Pacific Coast Highway", "Learn the Savannah Way", "Loch to Loch", "Amalfi Coast Cruising", "Enter the Black Forest", "World Expo", "Japan Pro Tour", "American Frontier", "European Revolution", "Great Exhibition", "Italian Renaissance", "German Renaissance", "French Renaissance", "American Dream", "Originals" ], "prizes": [ "Prize Cars", "Non-Prize Cars" ], "name": "★", "clearances": [ "Low", "Mid", "High" ], "tags3Model": [], "tunesModel": [], "acelEnd": 40, "rqStart": 10, "tags_color": [ "Beige", "Black", "Blue", "Brown", "Gold", "Green", "Orange", "Pink", "Purple", "Red", "Silver/Grey", "Turquoise", "White", "Yellow" ], "tags_permanentDied": [ "Rest of the World", "Sub-Zero", "Supercar" ], "year2Model": [], "classes": [ "F", "E", "D", "C", "B", "A", "S" ], "classesModel": [], "handStart": 30, "countrys": [ "US", "DE", "JP", "GB", "IT", "FR", "AU", "SE", "KR", "CZ", "CN", "NL", "BR", "MY", "AT", "DK", "HR", "ZA", "NZ", "AE", "AR", "IN", "MX", "CH" ], "weightModel": [ 300, 7000 ], "brakeModel": [], "classesColors": [ "#878787", "#76F273", "#1CCCFF", "#FFF62B", "#FF3538", "#8C5CFF", "#FFAF17" ], "mraStart": 0, "seatsStart": 1, "engine": [ "Front", "Mid", "Mid-rear", "Mixed", "Rear" ], "handModel": [ 30, 110 ], "approveModel": false, "topSpeedStart": 25, "bodyTypesModel": [], "tyres": [ "Performance", "Standard", "All-surface", "Off-road", "Slick" ], "rqModel": [ 10, 119 ], "bodyTypes": [ "Convertible", "Coupe", "Estate", "Hatchback", "MPV", "Pickup", "Roadster", "Saloon", "SUV", "Van" ], "tunes": [ "332", "323", "233", "111", "Custom", "Best" ], "engineModel": [], "brands": [ "AC", "Acura", "Alfa Romeo", "Alpine", "AMC", "Apollo", "Arash", "Ariel", "Aston Martin", "Audi", "Austin", "BAC", "Bentley", "Bizzarrini", "BMW", "Brabham", "Bristol", "Bufori", "Bugatti", "Buick", "Cadillac", "Caterham", "Chevrolet", "Chrysler", "Citroen", "De Tomaso", "DMC", "Dodge", "Donkervoort", "Drako", "DS", "Eagle", "Fiat", "Ford", "Geo", "Ginetta", "Giocattolo", "GMC", "Hennessey", "Holden", "Honda", "Hudson", "Hummer", "Hyundai", "Infiniti", "Jaguar", "Koenigsegg", "KTM", "Lamborghini", "Lancia", "Land Rover", "Lincoln", "Lotus", "Maserati", "Matra", "Mazda", "McLaren", "McMurtry", "Mercedes-Benz", "Mercury", "MG", "Mini", "Mitsubishi", "Mitsuoka", "Morgan", "Nissan", "Oldsmobile", "Pagani", "Peugeot", "Pininfarina", "Plymouth", "Pontiac", "Porsche", "Radical", "RAM", "Renault", "Rezvani", "Rimac", "Rover", "RUF", "Saleen", "Saturn", "SCG", "Skoda", "Smart", "Spyker", "Subaru", "Suzuki", "Talbot", "TVR", "Ultima", "Vauxhall", "Volkswagen", "Volvo", "W Motors", "Zenos", "Zenvo" ], "rqEnd": 119, "yearEnd": 2025, "drivesModel": [], "seatsModel": [ 1, 9 ], "mraModel": [ 0, 160 ], "acelStart": 1.5, "acelModel": [ 1.5, 40 ], "absModel": [], "seatsEnd": 9, "seats2Model": [], "tags_permanent": [ "Concept", "Drivers Choice", "Eco Friendly", "Hot Hatch", "Hypercar", "Iconic Variant", "Innovative", "Motorsport", "Muscle Car", "None", "Oddities", "Road", "Sleeper", "Street Racer", "Style Icon", "Team Favourite", "Track", "Ultra Expensive", "Wild Ride" ], "weightStart": 300 }, "bucketSize": 800, "filteringQueryStrings": [ "[\"((\\\"isprizecar\\\"=\\\"0\\\"))\"]", "[\"((\\\"tags\\\"=\\\"4000000000000\\\"|\\\"tags\\\"=\\\"80000000000\\\"))\"]", "[\"((\\\"country\\\"=\\\"CzechRepublic\\\"|\\\"country\\\"=\\\"GreatBritain\\\"))\"]", "[\"((\\\"country\\\"=\\\"CzechRepublic\\\"))\"]", "[\"((\\\"country\\\"=\\\"GreatBritain\\\"))\"]" ], "tag": "GT-Series", "eid": "t", "endDateTime": "2025-09-12T20:00:00.000Z", "hidden": false, "ticketRegenerationTime": 1800000 })
          this.eventParsedList.push({ "bucketSize": 100, "comp": [ { "tyres": [ "All-surface" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Dragster" ] }, { "tyres": [ "Off-road", "All-surface" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Off-road" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Off-road" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Off-road" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] } ], "eid": "t", "endDateTime": "2025-11-05T12:00:00.000Z", "filter": { "tagsModel": [ "Italian Renaissance" ] }, "filteringQueryStrings": [ [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ], [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ], [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ], [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ], [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ], [ "[\"((\\\"tags\\\"=\\\"400000\\\"))\"]" ] ], "flexConfig": [ { "minRQ": 500, "maxEloScore": 9999999, "maxRQ": 501, "minEloScore": 20000 }, { "minRQ": 330, "maxEloScore": 9999999, "maxRQ": 389, "minEloScore": 0 }, { "minRQ": 390, "maxEloScore": 9999999, "maxRQ": 459, "minEloScore": 0 }, { "minRQ": 500, "maxEloScore": 8999, "maxRQ": 501, "minEloScore": 0 }, { "minRQ": 460, "maxEloScore": 9999999, "maxRQ": 499, "minEloScore": 0 }, { "minRQ": 500, "maxEloScore": 19999, "maxRQ": 501, "minEloScore": 9000 } ], "flexibleCriteriaRequired": [ [ 5 ], [ 2 ], [ 3 ], [ 5 ], [ 4 ], [ 5 ] ], "hidden": false, "icons": [ "snow", "ice" ], "image": "Challenge00HugoCS", "name": "Hugo In Hell: Frozen Inferno", "realDate": "2025-11-01T16:49:34.146Z", "rqLimit": 500, "startDateTime": "2025-11-04T12:00:00.000Z", "tag": "Standard", "ticketRegenerationTime": 1800000, "trackset": [ [ "mile4_a60", "hairpin_a60", "forest_a60", "gForce_a60", "forestSlalom_a30" ], [ "mile1_a60", "mile4_a60", "gForce_a60", "forestSlalom_a30", "slalom_a30" ], [ "hClimb_a20", "hClimb_a11", "drag100_a20", "frozenLake_ad0", "slalom_a30" ], [ "mile2_a00", "hairpin_a60", "tRoad_a60", "frozenLake_ad0", "slalom_a30" ] ], "user": "TiagoXavi", "date": "hugo_in_hell_frozen_inferno" });
          this.eventParsedList.push({ "bucketSize": 100, "comp": [ { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "4WD" ], "meta": [ "Speedster" ] }, { "tyres": [ "Performance" ], "clearance": [ "Low" ], "drives": [ "2WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Standard" ], "clearance": [], "drives": [ "4WD" ], "meta": [ "Twister" ] }, { "tyres": [ "Performance" ], "clearance": [ "Mid" ], "drives": [ "4WD" ], "meta": [ "Speedster" ] } ], "eid": "t", "endDateTime": "2025-12-18T21:00:00.000Z", "filter": { "name": "★", "countrysModel": [ "DE" ], "bodyTypesModel": [ "Estate", "MPV" ] }, "filter2": { "name": "3x", "countrysModel": [ "DE" ], "bodyTypesModel": [ "Estate" ] }, "filter3": { "name": "2x", "countrysModel": [ "DE" ], "bodyTypesModel": [ "MPV" ] }, "filteringQueryStrings": [ [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ], [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ], [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ], [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ], [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ], [ "[\"((\\\"country\\\"=\\\"Germany\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"Estate\\\"))\"]", "[\"((\\\"bodystyle\\\"=\\\"MPV\\\"))\"]" ] ], "flexConfig": [ { "minRQ": 500, "maxEloScore": 9999999, "maxRQ": 501, "minEloScore": 12000 }, { "minRQ": 500, "maxEloScore": 11999, "maxRQ": 501, "minEloScore": 5000 }, { "minRQ": 500, "maxEloScore": 4999, "maxRQ": 501, "minEloScore": 0 }, { "minRQ": 420, "maxEloScore": 9999999, "maxRQ": 499, "minEloScore": 0 }, { "minRQ": 350, "maxEloScore": 9999999, "maxRQ": 419, "minEloScore": 0 }, { "minRQ": 330, "maxEloScore": 9999999, "maxRQ": 349, "minEloScore": 0 } ], "flexibleCriteriaRequired": [ [ 5, 3, 2 ], [ 5, 3, 2 ], [ 4, 3, 2 ], [ 3, 3, 2 ], [ 2, 3, 2 ], [ 1, 3, 2 ] ], "hidden": true, "icons": [ "rain", "clearanceW", "asphalt" ], "image": "EventGermany", "name": "Practical Performance", "realDate": "2025-12-16T17:28:50.517Z", "rqLimit": 375, "startDateTime": "2025-12-16T21:00:00.000Z", "tag": "Standard", "ticketRegenerationTime": 1800000, "trackset": [ [ "fast_a01", "tCircuit_a01", "hairpin_a01", "tRoad_a01", "csSmall_a01" ], [ "indoorKart_a00", "fast_a01", "indoorKart_a00", "kart_a01", "csMed_a01" ], [ "tCircuit_a01", "hairpin_a01", "tRoad_a01", "kart_a01", "csSmall_a01" ], [ "indoorKart_a00", "fast_a01", "fast_a01", "rallySmall_a41", "csSmall_a01" ] ], "user": "TiagoXavi", "date": "practical_performance" });
        }


        // filter
        let isTier = this.whatTier && this.whatTier <= 3;
        if (!this.user) {
          let lastKnownTier = window.localStorage.getItem("_mdt");
          if (lastKnownTier) {
            lastKnownTier = parseInt(lastKnownTier);
            if (lastKnownTier && lastKnownTier <= 3) {
              isTier = true;
            }
          }
        }
        this.eventList = this.eventList.filter(x => {

          if (x.name.includes("Daily Event")) {
            if (x.currentEurope || x.currentAmerica || x.currentAsia) {
              x.name += " (";
              if (x.currentEurope) x.name += "EU, ";
              if (x.currentAmerica) x.name += "US, ";
              if (x.currentAsia) x.name += "AP, ";
              // console.log(x.name);
              x.name = x.name.slice(0,-2);
              x.name += ")";
              return true;
            }
            if ((this.user && this.user.mod) || isTier) {
              return true;
            }
            return false;
          }
          // if (x.hidden) {
          //   if (this.whatTier && this.whatTier <= 3) {
          //     return true;
          //   } else {
          //     return false;
          //   }
          // }
          return true;
        })


        this.eventStyleList();
        if (after) {
          after(res);
        } else if (resolveInitial && this.eventFromStorage && this.eventList.find(x => x.date === this.eventFromStorage)) {
          this.loadEventFull(this.eventFromStorage);
        } else {
          this.eventLoading = false;
        }
      })
      .catch(error => {
        this.eventLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
    },
    loadEventFull(date, e) {
      if (e && e.shiftKey && this.user && this.user.canDelete && this.user.mod) {
        this.eventAskDelete(date);
        return;
      }
      // if (e && !this.whatTier || this.whatTier > 3) {
      //   this.eventList.map(x => {
      //     if (x.date === date) {
      //       Vue.set(x, "noAccess", true);
      //       setTimeout(() => {
      //         Vue.set(x, "noAccess", false);
      //       }, 800);
      //     }
      //   })
      //   return;
      // }
      this.eventLoading = true;
      this.eventSelectorDialog = false;

      axios.post(Vue.preUrl + "/getEventById", {
        date: date
      })
      .then(res => {
        let event = this.eventList.find(x => x.date === date);
        Vue.updateInventory(res.data.inventory);
        Vue.updatePacks(res.data.packs);
        
        if (event.date === res.data.date) {
          Object.keys( res.data ).forEach(key => {
            // if (key === "flexConfig") {
            //   res.data[key].sort((a,b) => {
            //     if (a.minRQ !== b.minRQ) {
            //       return b.minRQ - a.minRQ;
            //     }
            //     return b.minEloScore - a.minEloScore;
            //   })
            // }
            Vue.set(event, key, res.data[key]);
          })

          this.eventSortFlex(event);
          if (this.user && this.user.mod) {
            this.eventRaw = JSON.stringify(res.data, null, 2);
          }

          this.loadEventScreen(date);
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.eventLoading = false;
      });
    },
    loadEventScreen(id, eventParsedToPreview, isReadOnly) {
      this.eventSelectorDialog = false;
      let event;
      this.eventCurrentId = "";
      if (eventParsedToPreview) {
        event = eventParsedToPreview;
      } else {
        event = this.eventList.find(x => x.date === id);
        if (!event) {
          return;
        }
      }

      this.eventTab = "trackset";
      this.event = event;
      this.eventCurrentId = eventParsedToPreview && !event.date ? "_preview_" : event.date;
      if (isReadOnly) { this.eventCurrentId = "_readonly_" };
      this.eventCurrentName = event.name;
      this.eventCurrentIsHidden = eventParsedToPreview ? eventParsedToPreview.hidden : (this.eventList.find(x => x.date === event.date) || {}).hidden;
      this.eventCheckFilterCodePre = null;
      this.eventCheckFilterCode = null;
      this.eventUseWhatFilter = 0;
      this.eventKingTracks = [];
      this.eventFilterForKing = {};
      this.eventLoadPicks();
      this.eventBlockAddTrackset = this.event.trackset.length > 1;
      if (!this.event.icons) {
        Vue.set(this.event, "icons", []);
      }
      if (this.event.trackset.length === 0) {
        this.event.trackset.push([null,null,null,null,null])
      }
      if (this.event.comp.length === 0) {
        Array.from(Array(5)).map((_, i) => {
          this.event.comp.push({tyres: [], clearance: [], drives: [], meta: []})
        });
      }
      this.eventForceAnalyze = false;

      this.eventFilterToSave = null;

      Vue.set(event, "canViewEvent", true);
      if (event.hidden) {
        if (!this.whatTier || this.whatTier > 3) {
          Vue.set(event, "noAccess", true);
          Vue.set(event, "canViewEvent", false);

          // reset comp
          let tempComp = [];
          Array.from(Array(5)).map((_, i) => {
            tempComp.push({tyres: [], clearance: [], drives: [], meta: []})
          });
          this.event.comp = tempComp;
          return;
        }
      }
      Vue.set(event, "noAccess", false);
      
      this.eventFilterString = JSON.stringify(this.event.filter);
      this.eventFilterString2 = JSON.stringify(this.event.filter2);
      this.eventFilterString3 = JSON.stringify(this.event.filter3);
      this.eventTracksetString = JSON.stringify(this.event.trackset);
      this.eventCompString = JSON.stringify(this.event.comp);
      this.eventRqEditString = JSON.stringify(this.event.rqLimit);
      this.eventIcons = JSON.stringify(this.event.icons);
      this.eventLoadTracksetLocal();
      // this.resetBestTeamsConfig();


      this.eventResolveTrackset();
      if (!eventParsedToPreview) {
        this.eventUpdateLocalStorage();
      }
    },
    eventResolveTrackset(isEdit) {
      let resolvedTrackset = JSON.parse(JSON.stringify(this.event.trackset));

      resolvedTrackset = resolvedTrackset.map(trackset => {
        return trackset.map(track => {
          if (track === null) return null;
          return [this.resolveTrack({ track }, false, false)];
        })
      })
      Vue.set(this.event, "resolvedTrackset", resolvedTrackset);
      if (isEdit) {
        this.eventSaveTracksetLocal();
      }
    },
    eventSaveTracksetLocal() {
      // console.log(this.event.trackset);
      window.localStorage.setItem(`tracksOrder_${this.eventCurrentName}_${this.event.realDate}`, JSON.stringify(this.event.trackset));
    },
    eventLoadTracksetLocal() {
      let localTracks = window.localStorage.getItem(`tracksOrder_${this.eventCurrentName}_${this.event.realDate}`);
      if (!localTracks) return;
      let areEqual = false;
      try {
        localTracks = JSON.parse(localTracks);
        // validate trackset
        areEqual = this.eventCheckTracksetBeforeLocal(localTracks);
      } catch (error) {
        console.log(error);
      }
      if (areEqual) {
        Vue.set(this.event, "tracksetBkp", this.event.trackset);
        this.event.trackset = localTracks;
      }
    },
    eventCheckTracksetBeforeLocal(localTracks) {
      let areEqual = true;
      localTracks.find((trackset, itrackset) => {
        if (!this.event.trackset[itrackset]) {
          areEqual = false;
          return true;
        };
        areEqual = trackset.every(a => this.event.trackset[itrackset].filter(b => a === b).length === trackset.filter(c => a === c).length);
        if (!areEqual) {
          return true;
        }
      })
      // console.log(localTracks, this.event.trackset, areEqual);
      return areEqual;
    },
    eventResetTracksetLocal() {
      localStorage.removeItem(`tracksOrder_${this.eventCurrentName}_${this.event.realDate}`);
      this.event.trackset = this.event.tracksetBkp;
      delete this.event.tracksetBkp;
      this.eventResolveTrackset();
    },
    eventAddTrackset() {
      this.event.trackset.push([null,null,null,null,null])
      this.eventResolveTrackset();
    },
    eventUpdateLocalStorage() {
      window.localStorage.setItem('lastEvent', JSON.stringify({ date: this.eventCurrentId }));
      this.eventFromStorage = this.eventCurrentId;
    },
    eventGetLocalStorage() {
      let lastEvent = window.localStorage.getItem("lastEvent");
      if (lastEvent) {
        lastEvent = JSON.parse(lastEvent);
        this.eventFromStorage = lastEvent.date;
      }
    },
    eventsListFix() {
      let now = new Date().toISOString();
      this.eventList.map(x => {
        if (x.endDateTime && x.endDateTime.localeCompare(now) < 0) {
          Vue.set(x, "ended", true);
        }
        if (x.startDateTime && x.startDateTime.localeCompare(now) < 0) {
          Vue.set(x, "started", true);
        }
      })
    },
    eventStyleList() {
      this.eventList.sort((a,b) => {
        return a.name.localeCompare(b.name, "en", {numeric: true});
      })
      this.eventList.map(x => {
        let styl = x.name;
        Vue.set(x, "index", 0);
        if (x.name.substr(0, 13) === 'Daily Event: ') {
          if (x.name.includes("(")) Vue.set(x, "index", 2);
          else Vue.set(x, "index", 3);
          styl = `<span class="Event_Daily">Daily Event: </span>${x.name.substr(13)}`
        }
        if (x.hidden) {
          Vue.set(x, "index", 1);
          styl = `<span class="Event_Hidden">${x.name}</span>`
        }
        // if (x.endDateTime) {
        //   if (x.endDateTime.localeCompare(now) < 0) {
        //     Vue.set(x, "index", -1);
        //     styl = `<span class="Event_Ended">${x.name}</span>`
        //   }
        // }
        Vue.set(x, "nameStyled", styl);
      })
      this.eventList.sort((a,b) => {
        if (a.index === b.index && a.endDateTime && b.endDateTime) {

          // 1-Finished (red)
          // 2-Normal events
          // 3-Preview events
          // 4-Current Daily 
          // 5-Other Dailys

          if (!a.endDateTime) return -1;
          if (!b.endDateTime) return 1;
          if (!a.startDateTime) return 1;
          if (!b.startDateTime) return -1;
          if (a.ended && !b.ended) return -1;
          if (b.ended && !a.ended) return 1;
          if (a.started && !b.started) return -1;
          if (b.started && !a.started) return 1;

          if (a.started && b.started && b.endDateTime !== a.endDateTime) {
            return a.endDateTime.localeCompare(b.endDateTime);
          }
          if (!a.started && !b.started && b.startDateTime !== a.startDateTime) {
            return a.startDateTime.localeCompare(b.startDateTime);
          }
          return a.name.localeCompare(b.name, "en", {numeric: true});
        }
        return a.index - b.index;
      })
      // console.log(this.eventList);
    },
    eventResolveCompilation(tracksetUsed) {
      if (!this.trackTimes) return;

      
      if (this.isEvents) {
        Vue.set(this.event, "compilation", []);
        this.eventTab = "trackset";
      } else {
        Vue.set(this, "clubCompilation", []);
        this.clubTab = "trackset";
      }

      let key = this.isEvents ? 'event' : 'clubTracksGroupModel';

      Array.from(Array(5)).map((_, itrack) => {

        let compilation = [];
        Array.from(Array(this[key].trackset.length)).map((_, itrackset) => {
          if (tracksetUsed && JSON.stringify(tracksetUsed[0]) !== JSON.stringify(this[key].trackset[itrackset])) {
            return;
          }

          let track = this[key].trackset[itrackset][itrack];
          compilation = this.trackTimes[track];
          compilation.map(car => {
            car.track = track;
          })
          if (!compilation) return;
        });


        // compilation.sort((a,b) => {
        //   return b[this.eventScoreType] - a[this.eventScoreType];
        // })

        let uniqueTracks = [];
        this[key].trackset.map(trackset => uniqueTracks.push(trackset[itrack]));
        uniqueTracks = [...new Set(uniqueTracks)];

        // let minCount = uniqueTracks.length;
        // compilation = compilation.filter(car => car.rq < 80);
        
        // let firstRid = [];
        // compilation = compilation.filter(car => {
        //   // keep just the best tune
        //   if (firstRid.includes(car.rid)) return false;
        //   firstRid.push(car.rid);
        //   return true;
        // });
        // compilation = compilation.filter((x, ix) => ix < 30);

        // compilation.map(car => {
          // this.frontCompleteCar(car);
          // if (car.presentCount.length === 1) {
          //   car.track = car.presentCount[0];
          // } else {
          //   debugger;
          // }
        // })

        if (this.isEvents) {
          Vue.set(this.event.compilation, itrack, compilation);
        } else {
          Vue.set(this.clubCompilation, itrack, compilation);
        }
        

        // console.log(compilation);
        
      });
      

    },
    eventListKings() {
      let key = this.isEvents ? 'eventPointsReference' : 'clubPointsReference';

      let bestPerTrack = {};
      let data = JSON.parse(JSON.stringify(this.eventResponse));
      data.map((dataTrack, itrack) => {
        let bestTime;
        let bestTimePure;
        if (this[key][itrack].rid !== undefined) {
          let ixOfBest = dataTrack.findIndex(x => x.rid === this[key][itrack].rid && x.tune === this[key][itrack].tune);
          if (ixOfBest > -1) {
            this[key][itrack].icar = ixOfBest;
            bestTime = dataTrack[ixOfBest].time;
            bestTimePure = dataTrack[ixOfBest].time;
          }
        }
        dataTrack.map((car, icar) => {
          if (bestTime === undefined || (icar === this[key][itrack].icar)) {
            bestTime = car.time;
            bestTimePure = car.time;
            car.timeToPrint = Vue.options.filters.toTimeString(car.time, this.eventKingTracks[itrack]);
            car.points = { v: 0 };
          } else {
            car.points = Vue.options.filters.userPoints(bestTimePure, car.time, this.eventKingTracks[itrack]);
            if (car.time <= 0) {
              car.timeToPrint = "DNF";
            } else if ((this.eventKingTracks[itrack] || "").includes("testBowl")) {
              car.timeToPrint = car.time.toTestBowlSrvDisplay();
            } else {
              if (car.time < bestTime) {
                car.timeToPrint = `${(car.time - bestTime).toFixed(2)}`
              } else {
                car.timeToPrint = `${car.isTimePredicted?"~":"+"}${(car.time - bestTime).toFixed(2)}`
              }
            }
          }
          // this.frontCompleteCar(car);
          if (icar === 0) {
            if (this.isEvents && this.eventShowOnlyPicks && this.eventPicksList.length > 0) {
              Vue.set(this.eventBestPerTrack, [this.eventKingTracks[itrack]], car);
            } else if (this.eventShowOnlyPicks && this.clubPicksList.length > 0) {
              Vue.set(this.clubBestPerTrack, [this.eventKingTracks[itrack]], car);
            }
          }
        })
      })

      // fix null tracks order
      this.eventKingTracks.map((x, ix) => {
        if (x === null) {
          data.splice( ix, 0, [] )
        }
      })

      if (this.isEvents) {
        Vue.set(this.event, "compilation", data);
        this.eventTab = "trackset";
      } else {
        Vue.set(this, "clubCompilation", data);
        this.clubTab = "trackset";
      }
      return;
    },
    eventAskDelete(date) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.eventLoading = true;

        axios.post(Vue.preUrl + "/deleteEvent", {
          date: date
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadEvents(false);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          vm.eventLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete "${date}"?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }

    },
    eventOpenRqEdit(e) {
      if (e.shiftKey && (e.ctrlKey || e.metaKey)) {
        this.eventForceAnalyze = !this.eventForceAnalyze;
        this.eventBlockAddTrackset = !this.eventBlockAddTrackset;
        return;
      }
      this.eventRqEditDialog = true;
      this.eventRqEditModel = `${this.event.rqLimit}`;
      setTimeout(() => {
        try {
          document.querySelector("#Event_EditRq").focus();  
          document.querySelector("#Event_EditRq").select();
        } catch (error) {}
      }, 10);
    },
    eventCloseRqEdit() {
      this.eventRqEditDialog = false;
      this.event.rqLimit = Number(this.eventRqEditModel);
    },
    eventOpenNewEvent() {
      this.eventClearSaveNewEvent();
      this.eventSeletorDialog = false;
      this.eventNewDialog = true;
      setTimeout(() => {
        try {
          document.querySelector("#Cg_NewEventName").focus();  
        } catch (error) {}
      }, 10);
    },
    eventClearSaveNewEvent() {
      this.eventNewName = null;
    },
    eventCloseNewEvent() {
      this.eventSeletorDialog = true;
      this.eventNewDialog = false;
    },
    saveNewEvent(parsedToSave) {
      this.eventNewLoading = true;

      let params = {
        name: this.eventNewName,
        hidden: this.eventNewIsHidden
      }

      if (parsedToSave) {
        params = parsedToSave;
        if (this.eventFilterToSave) params.filter = this.eventFilterToSave;
        if (this.eventFilterToSave2) params.filter2 = this.eventFilterToSave2;
        if (this.eventFilterToSave3) params.filter3 = this.eventFilterToSave3;
      };

      axios.post(Vue.preUrl + "/newEvent", params)
      .then(res => {
        this.eventCloseNewEvent();
        this.eventNewLoading = false;
        if (parsedToSave) {
          this.eventParsedList = this.eventParsedList.filter(x => x.name !== params.name);
        }
        this.loadEvents(false, res => {
          let id = params.name.trim().toLowerCase().replace(/  +/g, ' ').normalize('NFD').replace(/\p{Diacritic}/gu, "").replaceAll(" ", "_").replace(/[^a-zA-Z0-9\-\_ ]/g, "");
          this.loadEventFull(id);
        });
        // setTimeout(() => {

        // }, 1000);
      })
      .catch(error => {
        this.eventNewError = true;
        this.eventNewLoading = false;
        setTimeout(() => { this.eventNewError = false}, 1500);

        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    eventSaveAll(forceSaveTrackset, after) {
      this.saveLoading = true;
      let params = { date: this.eventCurrentId };
      if (this.eventFilterString !== JSON.stringify(this.event.filter)) params.filter = this.eventFilterToSave;
      if (this.eventFilterString2 !== JSON.stringify(this.event.filter2)) params.filter2 = this.eventFilterToSave2;
      if (this.eventFilterString3 !== JSON.stringify(this.event.filter3)) params.filter3 = this.eventFilterToSave3;
      if (forceSaveTrackset || this.eventNeedSaveTrackset) params.trackset = this.event.trackset;
      if (this.eventCompString !== JSON.stringify(this.event.comp)) params.comp = this.event.comp;
      if (this.eventRqEditString !== JSON.stringify(this.event.rqLimit)) params.rqLimit = this.event.rqLimit;
      if (this.eventIcons !== JSON.stringify(this.event.icons)) params.icons = this.event.icons;

      axios.post(Vue.preUrl + "/updateEvent", params)
      .then(res => {
        this.eventForceAnalyze = false;
        this.eventResetStringsToSave(true);
        this.saveLoading = false;
        if (params.trackset) {
          Vue.set(this.event, "tracksetBkp", JSON.parse(JSON.stringify(this.event.trackset)));
        }
        if (after) after(res);
      })
      .catch(error => {
        this.saveLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    eventConfirmSaveTrackset() {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.eventSaveAll(true, res => {
          vm.confirmDelete.loading = false;
          vm.confirmDelete.dialog = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Save this trackset order for everyone?`,
        actionLabel: `Save`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }

    },
    eventEditComp(igroup) {
      if (this.user.username === 'TiagoXavi' && !this.eventCompTypes.metas.includes("Template")) {
        this.eventCompTypes.metas.push("Template");
      }
      this.eventCompIndex = igroup;
      this.eventCompDialog = true;
    },
    eventEditCompClose() {
      this.eventCompDialog = false;
    },
    eventUpdateRequirements(filter, filterNumber = 0) {
      let key = this.isEvents ? 'event' : 'clubReqsGroupModel';

      let filterAtr = 'filter';
      if (filterNumber) filterAtr = filterAtr + (filterNumber+1);
      this[key][filterAtr] = filter;
      this.eventRequirementsDialog = false;
      this.clubRequirementsDialog = false;
    },
    eventClearFilterUpdate(clearedFilter, filterNumber = 0) {
      let key = this.isEvents ? 'eventFilterToSave' : 'clubCurrentFilterToSave';
      if (filterNumber) key = key + (filterNumber+1);
      this[key] = clearedFilter;
    },
    eventFilterAddDual() {
      let key = this.isEvents ? 'event' : 'clubReqsGroupModel';
      if (!this[key].filter2) {
        Vue.set(this[key], "filter2", {});
        return
      }
      if (!this[key].filter3) {
        Vue.set(this[key], "filter3", {});
        return
      }
    },
    // eventOpenAddYouCar() {
    //   this.eventAddCarDialogLoad = true;
    //   this.$nextTick().then(() => {
    //     this.eventAddCarDialog = true;
    //   })
    // },
    // addCarEvent(newCar) {
    //   let event = this.event;
    //   this.eventAddCarDialog = false;

    //   let found = this.eventCacheCars.find(x => x.rid === newCar.rid);
    //   if (!found) {
    //     this.eventCacheCars.push({ rid: newCar.rid });
    //   }

    //   let found2 = event.cars.findIndex(x => x.rid === (event.cars[event.carIndex] || {}).rid && x.tune === undefined);
    //   if (found2 > -1) {
    //     event.carIndex = found2;
    //   } else {
    //     event.cars.push( { rid: newCar.rid } );
    //     event.carIndex = event.cars.length-1;
    //     Vue.set(event.cars[event.carIndex], "photo", Vue.carPhoto(newCar));
    //     Vue.set(event.cars[event.carIndex], "car", JSON.parse(JSON.stringify(newCar)));
    //     Vue.set(event.cars[event.carIndex], "color", Vue.resolveClass(event.cars[event.carIndex].car.rq, event.cars[event.carIndex].car.class, "color"));
    //   }

    //   this.downloadCar(newCar.rid);
    //   this.eventSaveRoundHand();
    // },
    eventSaveRoundHand() {
      let saveName = `hand_${this.eventCurrentId}`
      let handRids = [];
      // this.cgRound.races.map(race => {
      //   if (isNaN(race.carIndex)) {
      //     handRids.push(undefined);
      //   } else {
      //     handRids.push(`${race.cars[race.carIndex].rid}_${race.cars[race.carIndex].tune}`);
      //   }
      // })
      window.localStorage.setItem(saveName, JSON.stringify(handRids));
    },
    eventResetSaveHand() {
      let saveName = `hand_${this.eventCurrentId}`
      localStorage.removeItem(saveName);
      // this.loadCgRound(this.cgCurrentId, this.cgCurrentRound);
      this.eventShowResetSavedHand = false;
    },
    eventMoveTrackRight(itrackset, itrackMonoArray) {
      let key = this.isEvents ? 'event' : 'clubTracksGroupModel';
      let trackRightToLeft = this[key].trackset[itrackset][itrackMonoArray+1]
      if (this.isEvents) {
        if (!this.event.tracksetBkp) {
          Vue.set(this.event, "tracksetBkp", JSON.parse(JSON.stringify(this.event.trackset)));
        }
      }

      Vue.set(this[key].trackset[itrackset], [itrackMonoArray+1], this[key].trackset[itrackset][itrackMonoArray]);
      Vue.set(this[key].trackset[itrackset], [itrackMonoArray], trackRightToLeft);

      
      if (this.isEvents) this.eventResolveTrackset(true);
      else this.clubsResolveTrackGroup();
    },
    eventTrackNewIndex(obj) {
      obj.current;
      obj.new;
      let trackset;
      if (this.isEvents) {
        trackset = this.event.trackset[obj.itrackset];
        if (!this.event.tracksetBkp) {
          Vue.set(this.event, "tracksetBkp", JSON.parse(JSON.stringify(this.event.trackset)));
        }
      } else {
        trackset = this.clubTracksGroupModel.trackset[obj.itrackset];
      }

      while (obj.current < 0)
      {
          obj.current += trackset.length;
      }
      while (obj.new < 0)
      {
          obj.new = 0;
      }
      if (obj.new > trackset.length)
      {
          obj.new = trackset.length;
      }
      trackset.splice(obj.new, 0, trackset.splice(obj.current, 1)[0]);

      if (this.isEvents) this.eventResolveTrackset(true);
      else this.clubsResolveTrackGroup(); // TODO: local edit clubs trackset
    },
    eventMove(direction = "up", itrackset) {
      let key = this.isEvents ? 'event' : 'clubTracksGroupModel';
      var toIndex = 0;
      if (direction === "up") {
        if (itrackset === 0) return;
        toIndex = itrackset - 1;
      }
      if (direction === "down") {
        if (itrackset === this[key].trackset.length - 1) return;
        toIndex = itrackset + 1;
      }
      var element = this[key].trackset[itrackset];
      this[key].trackset.splice(itrackset, 1);
      this[key].trackset.splice(toIndex, 0, element);

      if (this.clubHasOriginalOrder && key === 'clubTracksGroupModel') {
        // sort original too
        element = this[key].tracksetOriginal[itrackset];
        this[key].tracksetOriginal.splice(itrackset, 1);
        this[key].tracksetOriginal.splice(toIndex, 0, element);
        this.clubBlockOriginalButton = true;
        if (!this.clubTrackNeedSave) {
          this.clubBlockOriginalButton = false;
        }
      }
      if (!this.clubHasOriginalOrder && key === 'clubTracksGroupModel') {
        this.clubBlockOriginalButton = true;
      }

      if (this.isEvents) this.eventResolveTrackset();
      else this.clubsResolveTrackGroup();
    },
    eventDeleteTrackset(itrackset) {
      let key = this.isEvents ? 'event' : 'clubTracksGroupModel';
      this[key].trackset = this[key].trackset.filter((x, ix) => ix !== itrackset);

      if (this.isEvents) this.eventResolveTrackset();
      else this.clubsResolveTrackGroup();
    },
    eventRefreshKingFilter() {
      this.eventFilterForKing = {};
      if (this.eventCheckFilterCode) {

        this.$nextTick().then(() => {
          if (this.mode === "events") {
            this.$store.commit("EVENT_EXPORT_FILTER");
          }
          if (this.mode === "clubs") {
            this.$store.commit("CLUBS_EXPORT_FILTER");
          }
          
          this.$nextTick().then(() => {
            this.eventOpenKingFilter(Number(this.eventCheckFilterCode), {}, true);
          })
        })
        
      }
    },
    eventOpenKingFilter(itrackset, e, direct = false) {
      let key = this.isEvents ? 'event' : 'clubReqsGroupModel';
      let filterAtr = 'filter';
      if (key === "event") {
        if (this.eventUseWhatFilter) filterAtr = filterAtr + (this.eventUseWhatFilter+1);
      }
      if (key === "clubReqsGroupModel") {
        if (this.clubUseWhatFilter) filterAtr = filterAtr + (this.clubUseWhatFilter+1);
      }
      let refreshFilter = this.eventFilterForKingLast !== this[key].date;
      this.eventFilterForKingLast = this[key].date;

      if (this.eventAnalyseLoading) return true;
      // if (key === "clubReqsGroupModel") {
      if (!Object.keys(this.eventFilterForKing).length || direct || refreshFilter) {
        this.eventFilterForKing = JSON.parse(JSON.stringify(this[key][filterAtr]));
      }
      this.eventCheckFilterCodePre = itrackset;
      this.eventCheckFilterCode = null;

      if (this.whatTier && this.whatTier <= 3 && (!e || !e.ctrlKey) && !direct) {
        this.eventKingDialogLoad = true;
        this.$nextTick().then(() => {
          this.eventKingDialog = true;
        })
      } else {
        this.eventEventKFilter(e.ctrlKey);
      }
    },
    eventCloseKingFilter() {
      this.eventCheckFilterCode = null;
    },
    eventEventKFilter(forceFree) {
      this.eventAnalyseKFilter(forceFree);
    },
    eventAnalyseKFilter(forceFree) {
      if (this.eventMyGarage && !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }
      
      let key = this.isEvents ? 'event' : 'clubTracksGroupModel';

      this.eventCheckFilterCode = this.eventCheckFilterCodePre;
      this.eventKingTracks = this[key].trackset[this.eventCheckFilterCode];
      this.eventKingDialog = false;

      // if (this.eventMyGarage) {
      //   this.$store.commit("START_LOGROCKET", {});
      // }

      let params = {
        filter: this.eventFilterForKing,
        tracks: this.eventKingTracks,
        includeDownvotes: this.kingShowDownvoted,
        forceFree,
        onlyPicks: this.eventShowOnlyPicks,
        forcePicks: this.eventForcePicks,
        myGarage: this.eventMyGarage && !!(this.whatTier && this.whatTier <= 3),
        picks: []
      }
      if (forceFree) params.myGarage = false;

      params.picks = this.eventReducePicks();

      if (params.picks.length === 0) {
        params.forcePicks = false;
        params.onlyPicks = false;
      }

      if (this.mode === "clubs" && this.whatTier && this.whatTier <= 3) {
        params.isClubs = true;
        // this.$store.commit("START_LOGROCKET", {});
      }
      if (this.eventKingIsRqSavers) {
        this.eventFindRqSavers(params);
        return;
      }

      this.eventAnalyseLoading = true;

      axios.post(Vue.preUrl + "/eventKings", params)
      .then(res => {
        this.eventResponse = res.data;
        this.eventPointsReference.map(x => {
          x.icar = undefined;
        })
        this.eventListKings();
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.eventAnalyseLoading = false;
      });
    },
    eventRenameFilter(event) {
      let n = event.n;
      Vue.set(this.event[`filter${n+1 > 1 ? n+1 : ''}`], "name", event.newName);
      
      let currentClearedFilter = this.eventRetrieveCurrentClearedFilter(n);

      Vue.set(currentClearedFilter, "name", event.newName);
    },
    eventRetrieveCurrentClearedFilter(filterNumber) {
      // TODO: Só funciona se tiver filtro a ser salvo
      let key = this.isEvents ? 'eventFilterToSave' : 'clubCurrentFilterToSave';
      if (filterNumber) key = key + (filterNumber+1);

      if (this[key] === null || this[key] === undefined) {
        // unchanged filter
        let keyF = this.isEvents ? 'event' : 'clubReqsGroupModel';
        let filterName = "filter";
        if (filterNumber) filterName = filterName + (filterNumber+1);
        Vue.set(this, key, JSON.parse(JSON.stringify(this[keyF][filterName])));
      }

      return this[key];
    },
    eventFindRqSaversInit() {
      if (this.eventKingDialogApplyFunc) {
        this.eventKingIsRqSavers = true;
        this.eventKingDialogApplyFunc();
        this.eventKingIsRqSavers = false;
        return;
      }
      this.eventFindRqSavers();
    },
    eventFindRqSavers(params = {}) {
      this.eventCheckFilterCode = this.eventCheckFilterCodePre;

      let trackset;
      let filter;
      let filterAtr = 'filter';
      if (this.isEvents) {
        trackset = [this.event.trackset[this.eventCheckFilterCode]];
        if (this.eventUseWhatFilter) filterAtr = filterAtr + (this.eventUseWhatFilter+1);
        filter = this.event[filterAtr];
      } else {
        trackset = [this.clubTracksGroupModel.trackset[this.eventCheckFilterCode]];
        if (this.clubUseWhatFilter) filterAtr = filterAtr + (this.clubUseWhatFilter+1);
        filter = this.clubReqsGroupModel[filterAtr];
      }

      
      this.eventKingDialog = false;
      this.eventAnalyseLoading = true;

      if (this.mode === "clubs") {
        // this.$store.commit("START_LOGROCKET", {});
      }

      axios.post(Vue.preUrl + "/analyseEvent", {
        trackset: trackset,
        origFilter: filter,
        isClubs: this.mode === "clubs",
        rrq: this.isEvents ? this.event.rqLimit : 250,
        ...params
      })
      .then(res => {
        Vue.set(this, 'trackTimes', res.data)
        // if (disableAfter) this.eventForceAnalyze = false;
        this.eventResolveCompilation(trackset);
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
      .then(() => {
        this.eventAnalyseLoading = false;
      });

    },
    eventExportTracksToWorkspace(type = 'events') {
      let result = "";
      let tracks = [];
      if (type === 'events') {
        this.event.trackset.map(trackset => {
          trackset.map(track => {
            tracks.push(track);
          })
        })
      }
      if (type === 'cg') {
        this.cgRound.races.map(race => {
          tracks.push(race.track);
        });
      }
      tracks = [...new Set(tracks)];
      if (type === 'events') tracks = this.orderTracksIds(tracks);
      tracks.map(track => {
        result += `~K${track}`
      })

      if (type === 'events') {
        let picks = this.eventReducePicks();
        picks.map(car => {
          result += `~C${car.rid}~T${car.tune}`
        })
        this.$store.commit("CLASSIC_FILTER_IMPORT", { filter: this.event.filter });
      }
      if (type === 'cg') {
        this.cgRound.races.map(race => {
          if ((race.tune && !race.tune.includes('Other')) && race.tune !== "000") {
            result += `~C${race.rid}~T${race.tune}`;
          } else {
            result += `~C${race.rid}`;
          }
          if (typeof race.carIndex === 'number') {
            result += `~C${(race.cars[race.carIndex] || {}).rid}~T${(race.cars[race.carIndex] || {}).tune}`
          }
        });
        this.$store.commit("CLASSIC_FILTER_IMPORT", { filter: this.cgRound.filter });
      }

      this.changeMode('compare', true, false);
      setTimeout(() => {
        this.decodeTemplateString(result, true);
      }, 150);

      if (type === 'events') {
        setTimeout(() => {
          this.searchFilterDialog = true;
        }, 250);
      }
    },
    eventExportTracksToMatch() {
      if (this.mode === "events") {
        this.$router.push({ name: "MainMatchSimulator", params: { event: this.event, picks: this.eventReducePicks() } });
      }
      if (this.mode === "clubs") {
        let ev = {
          trackset: this.clubTracksGroupModel.trackset,
          rqLimit: 500,
          filter: this.clubReqsGroupModel.filter,
          filter2: this.clubReqsGroupModel.filter2,
          filter3: this.clubReqsGroupModel.filter3,
          name: this.clubTracksGroupModel.name
        }
        this.$router.push({ name: "MainMatchSimulator", params: { event: ev, picks: this.eventReducePicks() } });
      }
      if (this.mode === "challenges") {
        let ev = {
          trackset: [this.cgRound.races.map(r => r.track)],
          rqLimit: this.cgRound.rqLimit || 500,
          filter: this.cgRound.filter,
          name: `${this.cgCurrentRound+1}${this.cg.name}`
        }
        let picks = [];
        this.cgRound.races.map(race => {
          picks.push({ rid: race.cars[race.carIndex].rid, tune: race.cars[race.carIndex].tune });
        });
        this.cgRound.races.map(race => {
          picks.push({ rid: race.rid, tune: race.tune });
        });

        this.$router.push({ name: "MainMatchSimulator", params: { event: ev, picks: picks } });
      }
    },
    eventExportCriteriaToPacks() {
      // this.$store.commit("START_LOGROCKET", {});
      let filter;
      let filterAtr = 'filter';
      if (this.eventUseWhatFilter) filterAtr = filterAtr + (this.eventUseWhatFilter+1);
      filter = this.event[filterAtr];

      this.$router.push({ name: "Packs", params: { filter } })
    },
    eventExportEventToTimeline() {
      this.$router.push({ name: "Timeline", params: { event: this.event } })
    },
    eventSetVisible() {
      let vm = this;

      let action = function() {
        vm.eventAnalyseLoading = true;
        vm.confirmDelete.loading = true;

        axios.post(Vue.preUrl + "/setEventVisible", {
          date: vm.eventCurrentId,
          name: vm.event.name,
          hidden: false
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadEvents(true);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          vm.eventAnalyseLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Set '${vm.eventCurrentId}' visible?`,
        actionLabel: `Set visible`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }

    },
    eventOpenShowCarDialog(car, e, igroup, icar) {
      if (e.altKey) {
        this.eventToggleReference(car, igroup);
        return;
      }
      if (e.shiftKey && (e.ctrlKey || e.metaKey)) {
        if (!this.user || !this.user.mod) return;
        this.askDeleteTimeGeneral(car.rid, car.tune, this.eventKingTracks[igroup]);
        return;
      }
      if (e.ctrlKey || e.metaKey) {
        let url = `https://www.topdrivesrecords.com?share=~K${this.eventKingTracks[igroup]}~C${car.rid}~T${car.tune}`
        window.open(url, '_blank');
        return;
      }
      this.tuneDialogCarRid = car.rid;
      car.selectedTune = car.tune;
      this.tuneDialogCarConfig = car;
      this.tuneDialogCarConfig.selectedTune = '000';
      this.tuneDialogCarIndex = igroup;
      this.tuneDialogisOppo = true;
      this.tuneDialogActive = true;
      this.tuneDialogTuneWins = [];
      this.tuneDialogTuneLose = [];
      Vue.carsCompile("R_Medals");
    },
    eventClearPicks() {
      this.eventPicksList = [];
      window.localStorage.setItem(`picks_${this.eventCurrentName}`, '[]');
      this.eventPointsReference = [{}, {}, {}, {}, {}];
      window.localStorage.setItem(`reference_${this.eventCurrentName}`, '[{}, {}, {}, {}, {}]');
    },
    eventClearBoard() {
      this.$store.commit("CLEAR_PRIZEBOARD", {});
    },
    eventLoadPicks() {
      this.eventPicksList = [];
      this.eventPointsReference = [{}, {}, {}, {}, {}];

      let _picks = window.localStorage.getItem(`picks_${this.eventCurrentName}`);
      if (_picks) {
        this.eventPicksList = JSON.parse(_picks);
      }
      let _reference = window.localStorage.getItem(`reference_${this.eventCurrentName}`);
      if (_reference) {
        this.eventPointsReference = JSON.parse(_reference);
      }
    },
    eventToggleReference(car, igroup) {
      let found = this.eventPointsReference[igroup] && this.eventPointsReference[igroup].rid === car.rid && this.eventPointsReference[igroup].tune === car.tune;
      if (found) {
        this.eventPointsReference[igroup] = {};
      } else {
        this.eventPointsReference[igroup] = { rid: car.rid, tune: car.tune };
      }

      window.localStorage.setItem(`reference_${this.eventCurrentName}`, JSON.stringify(this.eventPointsReference));
      this.eventListKings();
    },
    eventTogglePick(car, e) {
      let found = this.eventPicksList.find(x => x.rid === car.rid && x.tune === car.tune);
      if (found) {
        this.eventPicksList = this.eventPicksList.filter(x => x.rid !== car.rid || x.tune !== car.tune);
      } else {
        this.eventPicksList.push(JSON.parse(JSON.stringify(car)));
      }
      if (e) {
        e.preventDefault();
      }
      window.localStorage.setItem(`picks_${this.eventCurrentName}`, JSON.stringify(this.eventPicksList));
      this.eventEnablePicks = true;
    },
    eventRemovePick(car) {
      this.eventPicksList = this.eventPicksList.filter(x => x !== car);
      window.localStorage.setItem(`picks_${this.eventCurrentName}`, JSON.stringify(this.eventPicksList));
    },
    eventReducePicks() {
      let paramPicks = [];

      // events
      if (this.mode === "events") {
        if (this.eventPicksList.length > 0) {
          let list = [];
          this.eventPicksList.map(car => {
            list.push({ rid: car.rid, tune: car.tune });
          })
          this.eventPointsReference.map((car, ix) => {
            if (car.rid) {
              list.push({ rid: car.rid, tune: car.tune });
            }
          })
          paramPicks = list;
        }
      }
      // clubs
      if (this.mode === "clubs") {
        if (this.clubPicksList.length > 0) {
          let list = [];
          this.clubPicksList.map(car => {
            list.push({ rid: car.rid, tune: car.tune });
          })
          this.clubPointsReference.map((car, ix) => {
            if (car.rid) {
              list.push({ rid: car.rid, tune: car.tune });
            }
          })
          paramPicks = list;
        }
      }
      let clearPicksList = [];
      paramPicks.map(x => {
        let found = clearPicksList.find(y => x.rid === y.rid && x.tune === y.tune)
        if (!found) {
          clearPicksList.push(x);
        }
      })

      return clearPicksList;
    },
    eventResetStringsToSave(isAfterSave = false) {
      if (isAfterSave) {
        if (this.eventFilterToSave) this.eventFilterString = JSON.stringify(this.eventFilterToSave);
        if (this.eventFilterToSave2) this.eventFilterString2 = JSON.stringify(this.eventFilterToSave2);
        if (this.eventFilterToSave3) this.eventFilterString3 = JSON.stringify(this.eventFilterToSave3);
        if (this.eventFilterString) this.event.filter = JSON.parse(this.eventFilterString);
        if (this.eventFilterString2) this.event.filter2 = JSON.parse(this.eventFilterString2);
        if (this.eventFilterString3) this.event.filter3 = JSON.parse(this.eventFilterString3);
        this.eventFilterToSave = null;
        this.eventFilterToSave2 = null;
        this.eventFilterToSave3 = null;
      } else {
        this.eventFilterString = JSON.stringify(this.event.filter);
        this.eventFilterString2 = JSON.stringify(this.event.filter2);
        this.eventFilterString3 = JSON.stringify(this.event.filter3);
      }
      this.eventTracksetString = JSON.stringify(this.event.trackset);
      this.eventCompString = JSON.stringify(this.event.comp);
      this.eventRqEditString = JSON.stringify(this.event.rqLimit);
      this.eventIcons = JSON.stringify(this.event.icons);
    },
    eventNamePaste(e) {
      if (e && this.user.username === 'TiagoXavi') {
        let text = e.clipboardData.getData('text');

        let obj;
        let isParsed = false;
        try {
          obj = JSON.parse(text);
          isParsed = true;
        } catch (error) {
          console.log(error);
        }



        if (
          isParsed &&
          typeof obj === "object" &&
          obj.events &&
          Array.isArray(obj.events)
        ) {
          e.preventDefault();

          this.eventNewLoading = true;

          axios.post(Vue.preUrl + "/eventsParseList", obj)
          .then(res => {
            this.eventNewDialog = false;
            this.eventNewLoading = false;
            Vue.updateInventory(res.data.inventory);
            Vue.updatePacks(res.data.packs);

            this.eventParsedList = res.data.events;
            let now = new Date().toISOString();

            // resolve events by dateTime
            this.eventParsedList.sort((a,b) => {
              let aEnded = a.endDateTime.localeCompare(now) < 0;
              let bEnded = b.endDateTime.localeCompare(now) < 0;
              if (aEnded && !bEnded) return -1;
              if (bEnded && !aEnded) return 1;

              let aNotStarted = a.startDateTime.localeCompare(now) > 0;
              let bNotStarted = b.startDateTime.localeCompare(now) > 0;
              if (aNotStarted && !bNotStarted) return 1;
              if (bNotStarted && !aNotStarted) return -1;

              if (b.endDateTime !== a.endDateTime) {
                return a.endDateTime.localeCompare(b.endDateTime);
              }
              return a.name.localeCompare(b.name);
            })

            console.log(this.eventParsedList.map(x => {

              let found = obj.events.find(e => {
                return e.name === x.name.toUpperCase() &&
                  e.startDateTime === x.startDateTime &&
                  e.filteringQueryStrings.toString() === x.filteringQueryStrings.toString()
              })
              found = found || {}

              return [
                x.name,
                found.challengeSetIds
              ]
            }))


          })
          .catch(error => {
            this.eventNewError = true;
            this.eventNewLoading = false;
            setTimeout(() => { this.eventNewError = false}, 1500);

            console.log(error);
            this.$store.commit("DEFINE_SNACK", {
              active: true,
              error: true,
              text: error,
              type: "error"
            });
          })

        }
        



        if (
          isParsed &&
          typeof obj === "object" &&
          obj.inventory &&
          obj.inventory.config &&
          Array.isArray(obj.inventory.config)
        ) {
          e.preventDefault();

          this.eventNewLoading = true;

          axios.post(Vue.preUrl + "/inventoryMap", obj.inventory.config)
          .then(res => {
            this.eventNewDialog = false;
            this.eventNewLoading = false;

            this.$store.commit("DEFINE_SNACK", {
              active: true,
              correct: true,
              text: "Uploaded"
            });

          })
          .catch(error => {
            this.eventNewError = true;
            this.eventNewLoading = false;
            setTimeout(() => { this.eventNewError = false}, 1500);

            console.log(error);
            this.$store.commit("DEFINE_SNACK", {
              active: true,
              error: true,
              text: error,
              type: "error"
            });
          })

        }




      }
    },
    eventPreviewParsed(event, isReadOnly) {
      console.log(event, event.filteringQueryStrings);
      this.loadEventScreen("", event, isReadOnly);
    },
    eventChangeTab(tab) {
      if (tab === "hands") {
        this.openHandRankingDialog();
        return;
      }
      this.eventTab = tab;
    },
    eventSortFlex(event) {
      if (
        event.flexConfig &&
        event.filteringQueryStrings &&
        event.flexibleCriteriaRequired &&
        event.flexConfig.length === event.filteringQueryStrings.length &&
        event.flexConfig.length === event.flexibleCriteriaRequired.length
      ) {
        let toSort = [...event.flexConfig.map((x, i) => {
          return {
            flex: x,
            query: event.filteringQueryStrings[i],
            criteria: event.flexibleCriteriaRequired[i]
          }
        })];
        toSort.sort((a,b) => {
          if (a.flex.minRQ !== b.flex.minRQ) {
            return b.flex.minRQ - a.flex.minRQ;
          }
          return b.flex.minEloScore - a.flex.minEloScore;
        })
        Vue.set(event, "flexConfig", toSort.map(x => x.flex));
        Vue.set(event, "filteringQueryStrings", toSort.map(x => x.query));
        Vue.set(event, "flexibleCriteriaRequired", toSort.map(x => x.criteria));

        console.log(event);
      }
    },
    eventPrepareSaveRaw() {
      let params = { date: this.eventCurrentId };
      let parsed = JSON.parse(this.eventRaw);

      let keys = [
        "name",
        "flexibleCriteriaRequired",
        "flexConfig",
        "image",
        "bucketSize",
        "filteringQueryStrings",
        "tag",
        "startDateTime",
        "endDateTime",
        "ticketRegenerationTime",
        "prizes",
        "user"
      ]
      this.eventSortFlex(parsed);

      keys.map(key => {
        if (JSON.stringify(parsed[key]) !== JSON.stringify(this.event[key])) params[key] = parsed[key];
      });

      console.log(params);
      if (Object.keys(params).length === 1) {
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: "No changes to save"
        });
        return;
      }


      this.saveLoading = true;
      axios.post(Vue.preUrl + "/updateEvent", params)
      .then(res => {
        this.saveLoading = false;
        this.$store.state.showUpcomingTags = false;
      })
      .catch(error => {
        this.saveLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },

    askDeleteTimeGeneral(rid, tune, track) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;

        axios.post(Vue.preUrl + "/deleteTime", {
          rid: rid,
          tune: tune,
          track: track,
        })
        .then(res => {
          vm.confirmDelete.dialog = false;

          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            correct: true,
            text: vm.$t('m_deleteSuccess')
          });
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete '${track}' time of ${rid}?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
    },
    
    


    handleResize() {
      this.windowWidth = window.innerWidth;
      let vw = document.documentElement.clientWidth;
      document.documentElement.style.setProperty('--vw', `${vw}px`);
      let vh = document.documentElement.clientHeight;
      document.documentElement.style.setProperty('--vh', `${vh}px`);
    },
    handleKeyDown(e) {
      if (e.altKey) {
        if (this.showPoints) return;
        e.preventDefault();
        // console.log("on");
        this.pointsInit(e);

        // this.showCarsFix = false;
        // this.$nextTick().then(() => {
        //   this.showCarsFix = true;
        // });
      }
      if (e.code === "ShiftRight" && this.clubHasOriginalOrder && this.mode === "clubs") {
        if (this.clubIsShowingOriginal) return;
        e.preventDefault();
        this.clubsResolveTrackGroup(true);
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "KeyP") {
        Vue.toggleIgnore50points();
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          time: 800,
          text: "Ignore 50 points"
        });
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "KeyK") {
        this.$store.commit("CHANGE_UPCOMING_TAGS", !this.$store.state.showUpcomingTags);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: this.$store.state.showUpcomingTags,
          error: !this.$store.state.showUpcomingTags,
          time: 800,
          text: "Show upcoming tags"
        });
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && e.code === "KeyL") {
        let found = document.querySelector(".Main_BodyPrint");
        if (found) {
          found.classList.remove("Main_BodyPrint");
        } else {
          let boxName = ".Main_Body";
          if (this.mode === 'challenges' || this.mode === 'events' || this.mode === 'clubs') boxName = ".Cg_Layout";
          document.querySelector(boxName).classList.add("Main_BodyPrint");
        }
      }
    },
    handleKeyUp(e) {
      if (!e.altKey) {
        if (this.showPoints) {
          
          // console.log("off");
          this.pointsEnd();

          // this.showCarsFix = false;
          // this.$nextTick().then(() => {
          //   this.showCarsFix = true;
          // })
        }
      }
      if (e.code === "ShiftRight" && this.mode === "clubs") {
        if (this.clubIsShowingOriginal) {
          e.preventDefault();
          this.clubsResolveTrackGroup(false);
        };
      }
    },
    carLongTouch(carIx) {
      if (this.carHoverIndex === carIx) {
        this.pointsToggle();
      } else {
        this.carHoverIndex = carIx;
        this.pointsInit();
      }
    },
    pointsInit(e) {
      this.showPoints = true;
      console.log(e);
      if (this.mode === "compare") {
        if (this.needSave) {
          // this.showCarsFix = false;
          // this.$nextTick().then(() => {
          //   this.showCarsFix = true;
          // })
        }
        this.resolvePointsClassic();
      }
      // this.$store.commit("START_LOGROCKET", {});
    },
    pointsEnd() {
      this.showPoints = false;
    },
    pointsToggle() {
      if (this.showPoints) {
        this.pointsEnd();
      } else {
        this.pointsInit();
      }
    },
    hoverCarJs(index) {
      this.carHoverIndex = index;
      if (this.showPoints) {
        this.resolvePointsClassic();
      }
    },
    resolvePointsClassic() {
      console.log(this.carHoverIndex);
      if (this.carHoverIndex === -1) {
        if (this.isMobile || this.$store.state.homePointsToggle) {
          this.carHoverIndex = 0;
        } else {
          return;
        }
      };
      if (!this.carDetailsList[this.carHoverIndex] || !this.carDetailsList[this.carHoverIndex].selectedTune) {
        return;
      }
      let vm = this;
      let result = [];
      
      this.carDetailsList.map(x => {
        result.push({});
      });

      this.currentTracks.map((x, ix) => {
        result.map(y => {
          y[`${x.id}_a${x.surface}${x.cond}`] = null;
        })
      });

      let tempValue;
      result.map((x, ix) => {
        Object.keys( x ).forEach(function (trackId) {
          if (
            Vue.timesCache[vm.carDetailsList[ix].TCode + "_" + Vue.rn_to_track.indexOf(trackId)]
          ) {
            tempValue = Vue.timesCache[vm.carDetailsList[ix].TCode + "_" + Vue.rn_to_track.indexOf(trackId)];
            if (vm.carHoverIndex > -1 && vm.carHoverIndex !== ix) {
              let referenceTime = Vue.timesCache[vm.carDetailsList[vm.carHoverIndex].TCode + "_" + Vue.rn_to_track.indexOf(trackId)];
              x[trackId] = Vue.options.filters.userPoints(referenceTime, tempValue, trackId);
            }
          }
        });
      })

      this.pointsResolved = result;
    },
    checkAnnouncement() {
      return;
      let c_id = "contest12";
      if (window.localStorage.getItem(c_id)) return;
      let dt = window.localStorage.getItem("_dt");
      if (dt) {
        dt = Number(dt) + (60*60*1000) > new Date().getTime()
      }
      if (dt) return;

      window.localStorage.setItem(c_id, "t");
      setTimeout(() => {
        this.announcementDialog = true;
      }, 100);
    },
    
    lookForChangedCars(data) {
      if (!this.user || !this.user.mod) return;
      this.lookForDeprecatedTracks(data);

      return;

      import('@/database/custom_tags.json').then(custom_tags => {
        let changedRids = custom_tags.default["27.0 changed cars"];
        data.rounds.map((round, iround) => {
          round.races.map((race, irace) => {
            if (changedRids.includes(race.rid)) {
              console.log(`${data.name}, Round ${iround+1}, Race ${irace+1}, ${race.rid}`)
            }
          })
        })

      }).catch(e => {console.log("load custom_tags failed", e)});
    },
    lookForDeprecatedTracks(data) {
      let tracksToReview = [
        "testBowl_a00",
        "testBowl_a01",
        "testBowl_a10",
        "testBowlr_a00",
        "testBowlr_a01",
        "testBowlr_a20",
        "testBowlr_a60"
      ]
      data.rounds.map((round, iround) => {
        round.races.map((race, irace) => {
          if (tracksToReview.includes(race.track) && race.time > 70) {
            console.log(`${data.name}  Round ${iround+1}  ${race.track}`);
            // race.track = tracksToTransform[race.track];
          }
          if (typeof race.tune === "string" && race.tune.includes("Other") && race.tune.length !== 8) {
            console.log(`${data.name}  Round ${iround+1}  Race ${irace+1}  ${race.tune}`);
          }
        })
      })

      return;
      let tracksToTransform = {
        "valCross_a41": "valCross_am1",
        "valSlalom_a10": "valSlalom_ak1",
        "valHairpin_a10": "valHairpin_ak1",
        "valSwitchback_a41": "valSwitchback_am1",
        "valOff_a10": "valOff_ak1",
        "valDown_a41": "valDown_am1",
        "maliAll_ae0": "maliAll_ai1",
        "maliCave_ae0": "maliCave_ai1",
        "maliHairpin_a11": "maliHairpin_ae1",
        "maliLong_ae0": "maliLong_ai1",
        "maliUp_ae0": "maliUp_ai1",
        "maliTcircuit_ae0": "maliTcircuit_ai1",
        "palExtended_ae0": "palExtended_ai1",
        "palside_a11": "palside_ae1",
        "palside2_a11": "palside2_ae1",
        "palExtended2_ae0": "palExtended2_ai1"
      };

      data.rounds.map((round, iround) => {
        round.races.map((race, irace) => {
          if (tracksToTransform[race.track]) {
            console.log(`${data.name}, Round ${iround+1}, Race ${irace+1}, ${race.track}`);
            // race.track = tracksToTransform[race.track];
          }
        })
      })
    },
    lookForDeprecatedTracksInner() {
      return;
      if (!this.user || !this.user.mod) return;
      let tracksToTransform = {
        "valCross_a41": "valCross_am1",
        "valSlalom_a10": "valSlalom_ak1",
        "valHairpin_a10": "valHairpin_ak1",
        "valSwitchback_a41": "valSwitchback_am1",
        "valOff_a10": "valOff_ak1",
        "valDown_a41": "valDown_am1",
        "maliAll_ae0": "maliAll_ai1",
        "maliCave_ae0": "maliCave_ai1",
        "maliHairpin_a11": "maliHairpin_ae1",
        "maliLong_ae0": "maliLong_ai1",
        "maliUp_ae0": "maliUp_ai1",
        "maliTcircuit_ae0": "maliTcircuit_ai1",
        "palExtended_ae0": "palExtended_ai1",
        "palside_a11": "palside_ae1",
        "palside2_a11": "palside2_ae1",
        "palExtended2_ae0": "palExtended2_ai1"
      };

      this.cgRound.races.map((race, irace) => {
        if (tracksToTransform[race.track]) {
          console.log(`Fixing track = Race ${irace+1}, ${race.track}`);
          // race.track = tracksToTransform[race.track];
          this.cgRaceSelected = irace;
          this.toggleTrack( { track: tracksToTransform[race.track], e: {} } );
        }
      })

    },
    openMemoryDialog() {
      // this.$store.commit("START_LOGROCKET", {});
      this.memorySearchDialogLoad = true;
      this.$nextTick().then(() => {
        this.memorySearchDialog = true;
      })
    },
    openLibraryDialog() {
      this.librarySearchDialogLoad = true;
      setTimeout(() => {
        this.librarySearchDialog = true;
      }, 10);
    },
    openKingFilterDialog() {
      this.kingFilterDialogLoad = true;
      this.$nextTick().then(() => {
        this.kingFilterDialog = true;
      })
    },
    openEventRequirementsDialog() {
      this.eventRequirementsDialogLoad = true;
      this.$nextTick().then(() => {
        this.eventRequirementsDialog = true;
      })
    },
    openMainDialog() {
      if (!this.memoryFirstTimeLoaded) {
        this.checkMemoryFromStorage();
        this.memoryFirstTimeLoaded = true;
      }
      this.optionsDialogActive = true;
    },
    openKingOfDialog() {
      // a single car or a single track in the grid is probably the one to use
      let rids = [...new Set(this.carDetailsList.map(x => x.rid))];
      if (rids.length === 1) this.tuneSeekerRid = rids[0];
      if (this.currentTracks.length === 1) {
        let track = this.resolveTrack({ track: this.currentTracks[0].code }, false, false);
        if (track) this.kingTrack = track;
      }
      this.kingDialog = true;
    },
    closeKingOfDialog(closeOptionsDialogToo = false) {
      this.kingDialog = false;
      this.kingFixed = false;
      if (closeOptionsDialogToo) this.optionsDialogActive = false;
    },
    updateKingFilter(filter) {
      this.kingFilter = filter;
      this.kingFilterDialog = false;
      if (this.kingFixed) this.kingAnalyse();
    },
    kingAnalyse() {
      if (this.kingTab === "metaSeeker") {
        this.metaSeekerAnalyse();
        return;
      }
      if (!this.kingTrack.code) return;
      if (this.kingTab === "rqSavers") {
        this.rqSaversAnalyse();
        return;
      }
      if (this.kingTab === "tuneSeeker") {
        if (this.tuneSeekerRid) this.tuneSeekerAnalyse();
        return;
      }
      this.kingAnalyseFinish();
    },
    rqSaversAnalyse() {
      if (this.eventMyGarage && !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }

      this.kingLoading = true;
      if (this.kingFixed) this.downloadLoading = true;
      let track = this.kingTrack.code;

      axios.post(Vue.preUrl + "/rqSavers", {
        track: track,
        filter: this.kingClearFilter || {},
        myGarage: this.eventMyGarage
      })
      .then(res => {
        this.clearAllTracks();
        this.clearAllCars();
        this.pushTrackSet([track]);

        // in the order of the RQ saver score, not of the time
        res.data.map(car => {
          Vue.loadTimesFromKing({ rid: car.rid, tun: car.tune, time: car.time, stats: car.stats }, track);
          this.addCar({ rid: car.rid, selectedTune: car.tune });
        })

        this.updateOptions();
        if (!this.kingFixed) this.kingDialog = false;
        if (this.kingForceVerticalView) {
          this.display("vertical", false);
          this.colorsChange("full", false);
        }

        if (res.data.length === 0) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: "No times found",
            type: "error"
          });
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.kingLoading = false;
        this.downloadLoading = false;
      });
    },
    metaSeekerAnalyse() {
      if (!this.metaSeekerTracksOk) return;
      if (this.eventMyGarage && !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }

      this.kingLoading = true;
      if (this.kingFixed) this.downloadLoading = true;

      axios.post(Vue.preUrl + "/metaSeeker", {
        tracks: this.currentTracks.map(x => x.code),
        filter: this.kingClearFilter || {},
        myGarage: this.eventMyGarage
      })
      .then(res => {
        // the tracks stay, the cars are replaced by the ones winning more tracks
        this.clearAllCars();
        res.data.map(car => {
          this.addCar({ rid: car.rid, selectedTune: car.tune });
        })

        this.updateOptions();
        if (!this.kingFixed) this.kingDialog = false;
        if (this.kingForceVerticalView && this.kingTab !== 'metaSeeker') {
          this.display("vertical", false);
          this.colorsChange("full", false);
        }

        if (res.data.length === 0) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: "No times found",
            type: "error"
          });
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.kingLoading = false;
        this.downloadLoading = false;
      });
    },
    openTuneSeekerCarPicker() {
      this.T_S.$patch((state) => {
        state._g_carPicker.dialogLoad = true;
        state._g_carPicker.filter = {};
        state._g_carPicker.filter2 = false;
        state._g_carPicker.filter3 = false;
        state._g_carPicker.filterOnly = false;
        state._g_carPicker.requirementFilter = false;
        state._g_carPicker.useWhatFilter = 0;
        state._g_carPicker.sortEnabled = true;
        state._g_carPicker.keepMemory = true;
        state._g_carPicker.enableCounters = false;
        state._g_carPicker.type = "carPicker";
        state._g_carPicker.index = null;
        state._g_carPicker.addCar = this.tuneSeekerPickCar;
        state._g_carPicker.clearFilterUpdate = () => {};
        state._g_carPicker.useFilter = () => {};
        state._g_carPicker.dual = () => {};
        state._g_carPicker.config = {};
      })
      this.$nextTick().then(() => {
        this.T_S.$patch((state) => {
          state._g_carPicker.dialog = true;
        })
      })
    },
    tuneSeekerPickCar(car) {
      this.tuneSeekerRid = car.rid;
      this.T_S._g_carPicker.dialog = false;
      if (this.kingFixed) this.kingAnalyse();
    },
    tuneSeekerAnalyse() {
      this.kingLoading = true;
      if (this.kingFixed) this.downloadLoading = true;
      let track = this.kingTrack.code;

      axios.post(Vue.preUrl + "/tuneSeeker", {
        track: track,
        rid: this.tuneSeekerRid
      })
      .then(res => {
        this.clearAllTracks();
        this.clearAllCars();
        this.pushTrackSet([track]);

        // same car once per tune, the best first. The times and stats come along, most tunes aren't in the db
        res.data.map(car => {
          Vue.loadTimesFromKing({ rid: car.rid, tun: car.tune, time: car.time, stats: car.stats }, track);
          this.addCar({ rid: car.rid, selectedTune: car.tune });
        })

        this.updateOptions();
        if (!this.kingFixed) this.kingDialog = false;
        if (this.kingForceVerticalView) {
          this.display("vertical", false);
          this.colorsChange("full", false);
        }

        if (res.data.length === 0) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: "No times found",
            type: "error"
          });
        }
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.kingLoading = false;
        this.downloadLoading = false;
      });
    },
    kingAnalyseFinish() {
      if (this.eventMyGarage && !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }

      this.kingLoading = true;
      if (this.kingFixed) this.downloadLoading = true;
      let origMode = this.mode;

      // if (this.eventMyGarage) {
      //   this.$store.commit("START_LOGROCKET", {});
      // }

      axios.post(Vue.preUrl + "/king", {
        track: this.kingTrack.code,
        includeDownvotes: this.kingShowDownvoted,
        filter: this.kingClearFilter,
        myGarage: this.eventMyGarage
      })
      .then(res => {
        this.clearAllTracks();
        this.clearAllCars();
        this.pushTrackSet([this.kingTrack.code]);

        // let result = [];
        res.data.map(car => {
          Vue.loadTimesFromKing(car, this.kingTrack.code);
          this.addCar({ rid: car.rid, selectedTune: car.tune });
        })
        // Vue.set(this, "carDetailsList", result);
        // this.applyNewData(res.data, this.mode === 'challenges', origMode);
        // if (this.eventMyGarage) {
        //   this.carDetailsList.map((car, icar) => {
        //     if (!res.data[icar].isTimePredicted) return;
        //     let tune = car.selectedTune;
        //     let track = this.kingTrack.code;

        //     if (!car.data) Vue.set(car, "data", {});
        //     if (!car.data[tune]) Vue.set(car.data, tune, {});
        //     if (!car.data[tune].times) Vue.set(car.data[tune], "times", {});
        //     if (!car.data[tune].times[track]) Vue.set(car.data[tune].times, track, {});
        //     Vue.set(car.data[tune].times[track], "t", res.data[icar].time);
        //     Vue.set(car.data[tune].times[track], "isTimePredicted", true);
        //   })
        // }

        this.updateOptions();
        // this.updateCarLocalStorage();
        if (!this.kingFixed) this.kingDialog = false;
        if (this.kingForceVerticalView) {
          this.display("vertical", false);
          this.colorsChange("full", false);
        }

        if (res.data.length === 0) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: "No times found",
            type: "error"
          });
        }
        
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.kingLoading = false;
        this.downloadLoading = false;
      });
    },
    isChamp(str) {
      return str.startsWith("SN") || str.startsWith("YB");
    },
    // frontCompleteCar(car) {
    //   Vue.set(car, "photo", Vue.all_carsObj[car.rid].photo);
    //   Vue.set(car, "car", JSON.parse(JSON.stringify( Vue.all_carsObj[car.rid] )));
    //   Vue.set(car, "color", Vue.all_carsObj[car.rid].color);
    // },
    chooseCustomTune(car) {
      this.customTuneDialogCar = car;
      this.customTuneDialogActive = true;
      this.customTuneDialogTune = null;
      setTimeout(() => {
        try {
          document.querySelector("#Main_CustomTuneInput").focus();
        } catch (error) {}
      }, 10);
    },
    closeCustomTuneDialog() {
      this.customTuneDialogActive = false;
      let tune = this.customTuneDialogTune;
      if (!tune) return;
      let car = this.customTuneDialogCar;
      // this.$store.commit("START_LOGROCKET", {});
      Vue.set(car, "forceTune", tune);

      if (this.mode === "challenges" && this.tuneDialogActive) {
        // same path as the tune buttons: the race switches to (or clones) the entry with that tune, so the
        // entry with the current tune keeps it. The clone is made after forceTune is set, so it stays listed
        if (tune !== car.selectedTune) this.changeTuneCar(car, tune);
        this.tuneDialogTuneWins = [];
        this.tuneDialogTuneLose = [];
        this.cgLoadYouTimesTuneAll(this.tuneDialogRace, this.tuneDialogCarIndex);
        return;
      }

      car.selectedTune = tune;
      this.updateCarLocalStorage();
    },
    gestureResolve(e) {
      return;
      // this.$store.commit("DEFINE_SNACK", {
      //   active: true,
      //   error: true,
      //   text: e.scale,
      //   type: "error"
      // });
      let zoomDirection = 0;
      if (e.scale < 1.0) {
        zoomDirection = -1;
      } else if (e.scale > 1.0) {
        // "100% > 120%"
        zoomDirection = 1;
      }
      if (zoomDirection !== 0) {
        let currentIndex = this.$store.state.zoomLevels.indexOf(this.$store.state.zoomLevel);
        let indexDest = 0;
        let maxIndex = this.$store.state.zoomLevels.length - 1;
        if (zoomDirection < 0) {
          // "100% > 80%" decrease index
          indexDest = Math.max(0, currentIndex - 1)
        } else {
          // "100% > 120%" increase index
          indexDest = Math.min(maxIndex, currentIndex + 1)
        }
        this.$store.commit("CHANGE_ZOOM_LEVEL", this.$store.state.zoomLevels[indexDest]);
      }
      e.preventDefault();
    },
    loadClubs(resolveInitial = true) {
      window.localStorage.setItem('club_already', true);
      this.clubLoading = true;

      axios.get(Vue.preUrl + "/searchClubs")
      .then(res => {
        this.clubFirstLoading = false;
        if (res.data.res) {
          this.clubTracksGroups = res.data.res.find(x => x.id === 'clubsTracksets').value;
          this.clubReqGroups = res.data.res.find(x => x.id === 'clubsReqs').value;
          this.clubDays = res.data.res.find(x => x.id === 'clubsDaysObj').value;
          this.clubServerDate = res.data.date;
          this.clubServerDateISO = res.data.date.substring(0,10);
          if (resolveInitial) {
            this.clubsResolveInitial();
          }
        }
      })
      .catch(error => {
        this.clubLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(res => {
        this.clubLoading = false;
      })
    },
    clubsResolveInitial() {
      // this.clubsChangeTrackGroup(0);
      // this.clubsChangeReqsGroup(0);
      this.clubsLoadDay(this.clubDaySelected);
      this.clubsTrackResetStringsToSave();
    },
    checkHandRankingClubs() {
      if (this.clubTab === "hands") {
        this.openHandRankingDialog();
      }
    },
    clubsLoadDay(date, e) {
      if (e && e.shiftKey && this.user && this.user.canDelete && this.user.mod) {
        this.clubAskDeleteDay(date);
        return;
      }

      if (!date) date = this.clubServerDateISO;
      this.clubDaySelected = date;

      let lastKey = Object.keys(this.clubDays);
      lastKey.sort((a,b) => {
        return a.localeCompare(b);
      })
      
      if (!this.user || !this.user.mod) {
        let yesterdayToFuture = new Date(this.clubServerDateISO);
        yesterdayToFuture.setDate(yesterdayToFuture.getDate() - 1);
        yesterdayToFuture = yesterdayToFuture.getTime();
        let length = lastKey.length;
        lastKey.map((key, index) => {
          let tempDate = new Date(key);
          if (tempDate.getTime() < yesterdayToFuture && index < length-1) {
            delete this.clubDays[key];
          } else {
            // console.log(key);
          }
        })
      }

      lastKey = lastKey[lastKey.length - 1];

      if (this.clubDays[date]) {
        this.clubDaySelectedObj = this.clubDays[date];
        this.clubDaySelected = date;
      } else {
        this.clubDaySelectedObj = this.clubDays[lastKey];
        this.clubDaySelected = lastKey;
      }
      let dateObj = new Date(lastKey)
      dateObj.setDate(dateObj.getDate() + 1);
      this.clubServerNextDateAvailableISO = dateObj.toISOString().substring(0,10);

      // sort
      this.clubDaySelectedObj.tracksetGroups.sort((a, b) => {
        return a.localeCompare(b);
      })
      this.clubDaySelectedObj.criterias.sort((a, b) => {
        return a.localeCompare(b);
      })


      this.clubFillTrackGroupsActive();
      this.clubsDayResetStringsToSave();
      // this.resetBestTeamsConfig();

      // trackset
      if (this.clubTracksGroupsActive.length > 0) {
        this.clubsChangeTrackGroup(0);
      } else {
        this.clubsChangeTrackGroup(null);
      }
      // reqs
      if (this.clubReqGroupsActive.length > 0) {
        this.clubsChangeReqsGroup(0);
      } else {
        this.clubsChangeReqsGroup(null);
      }
      
      this.clubDayConfigDialog = false;
    },
    clubsTrackResetStringsToSave() {
      this.clubCurrentTracksetString = JSON.stringify(this.clubTracksGroupModel.trackset);
      this.clubCurrentCompString = JSON.stringify(this.clubTracksGroupModel.comp);
      this.clubCurrentTracksetIcons = JSON.stringify(this.clubTracksGroupModel.icons);
      this.clubCurrentName = JSON.stringify(this.clubTracksGroupModel.name);
      this.clubBlockOriginalButton = false;
    },
    clubsReqResetStringsToSave(isAfterSave = false) {
      if (isAfterSave) {
        if (this.clubCurrentFilterToSave) this.clubCurrentFilterString = JSON.stringify(this.clubCurrentFilterToSave);
        if (this.clubCurrentFilterToSave2) this.clubCurrentFilterString2 = JSON.stringify(this.clubCurrentFilterToSave2);
        if (this.clubCurrentFilterToSave3) this.clubCurrentFilterString3 = JSON.stringify(this.clubCurrentFilterToSave3);
        if (this.clubCurrentFilterString1) this.clubReqsGroupModel.filter = JSON.parse(this.clubCurrentFilterString);
        if (this.clubCurrentFilterString2) this.clubReqsGroupModel.filter2 = JSON.parse(this.clubCurrentFilterString2);
        if (this.clubCurrentFilterString3) this.clubReqsGroupModel.filter3 = JSON.parse(this.clubCurrentFilterString3);
        this.clubCurrentFilterToSave = null;
        this.clubCurrentFilterToSave2 = null;
        this.clubCurrentFilterToSave3 = null;
      } else {
        this.clubCurrentFilterString = JSON.stringify(this.clubReqsGroupModel.filter);
        this.clubCurrentFilterString2 = JSON.stringify(this.clubReqsGroupModel.filter2);
        this.clubCurrentFilterString3 = JSON.stringify(this.clubReqsGroupModel.filter3);
      }
      this.clubCurrentCriteriaNameString = JSON.stringify(this.clubReqsGroupModel.name);
    },
    clubsDayResetStringsToSave() {
      this.clubDayCurrentTracksetStrig = JSON.stringify(this.clubDaySelectedObj.tracksetGroups);
      this.clubDayCurrentReqStrig = JSON.stringify(this.clubDaySelectedObj.criterias);
    },
    clubsChangeTrackGroup(index) {
      if (index === null) {
        this.clubTracksGroupModel = {};
        this.clubsTrackResetStringsToSave();
        return;
      }
      this.clubTracksGroupModel = this.clubTracksGroupsActive[index];
      if (this.clubTracksGroupModel.trackset.length === 0) {
        this.clubTracksGroupModel.trackset.push([null,null,null,null,null])
      }
      if (!this.clubTracksGroupModel.icons) {
        Vue.set(this.clubTracksGroupModel, "icons", []);
      }
      if (this.clubTracksGroupModel.comp.length === 0) {
        Array.from(Array(5)).map((_, i) => {
          this.clubTracksGroupModel.comp.push({tyres: [], clearance: [], drives: [], meta: []})
        });
      }
      this.clubsResolveTrackGroup();
      this.clubsTrackResetStringsToSave();
      this.clubLoadPicks();
      // this.resetBestTeamsConfig();
      this.checkHandRankingClubs();
    },
    clubsResolveTrackGroup(original = null) {
      if (original === null && this.clubIsShowingOriginal && this.clubHasOriginalOrder) {
        original = true;
      }
      let key = "trackset";
      this.clubIsShowingOriginal = false;
      if (original) {
        key = "tracksetOriginal";
        this.clubIsShowingOriginal = true;
      }

      let resolvedTrackset = JSON.parse(JSON.stringify(this.clubTracksGroupModel[key]));

      resolvedTrackset = resolvedTrackset.map(trackset => {
        return trackset.map(track => {
          if (track === null) return null;
          return [this.resolveTrack({ track }, false, false)];
        })
      })
      Vue.set(this.clubTracksGroupModel, "resolvedTrackset", resolvedTrackset);
    },
    clubsResolveReqGroup() {
      // resolve filter
      this.eventCheckFilterCodePre = null;
      this.eventCheckFilterCode = null;
      this.eventFilterForKing = {};
      this.eventLoadPicks();
      this.clubCurrentFilterString = JSON.stringify(this.clubReqsGroupModel.filter);
      this.clubCurrentFilterString2 = JSON.stringify(this.clubReqsGroupModel.filter2);
      this.clubCurrentFilterString3 = JSON.stringify(this.clubReqsGroupModel.filter3);
    },
    clubsChangeReqsGroup(index) {
      if (index === null) {
        this.clubReqsGroupModel = {};
        this.clubsReqResetStringsToSave();
        return;
      }
      this.clubReqsGroupModel = this.clubReqGroupsActive[index];
      this.clubUseWhatFilter = 0;

      this.clubsResolveReqGroup();
      this.clubsReqResetStringsToSave();
      this.clubLoadPicks();
      // this.resetBestTeamsConfig();
      this.checkHandRankingClubs();
    },    
    clubAddTrackset() {
      this.clubTracksGroupModel.trackset.push([null,null,null,null,null]);
      this.clubsResolveTrackGroup();
    },

    // TRACKSET
    clubOpenNewTrackset() {
      this.clubClearSaveNewTrackset();
      this.clubTracksetDialog = false;
      this.clubNewTracksetDialog = true;
      setTimeout(() => {
        try {
          document.querySelector("#Club_NewTracksetName").focus();  
        } catch (error) {}
      }, 10);
    },
    clubClearSaveNewTrackset() {
      this.clubNewTracksetName = null;
    },
    clubCloseNewTrackset() {
      this.clubTracksetDialog = true;
      this.clubNewTracksetDialog = false;
    },
    clubSaveNewTrackset() {
      this.clubNewTracksetLoading = true;

      axios.post(Vue.preUrl + "/updateClubsTracksets", {
        name: this.clubNewTracksetName
      })
      .then(res => {
        setTimeout(() => {
          this.clubCloseNewTrackset();
          this.loadClubs(false);
          this.clubNewTracksetLoading = false;
        }, 1000);
      })
      .catch(error => {
        this.clubNewTracksetError = true;
        this.clubNewTracksetLoading = false;
        setTimeout(() => { this.clubNewTracksetError = false}, 1500);

        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubTracksetSelectorClick(date, e) {
      // console.log("clubTracksetSelectorClick");
      if (e && e.shiftKey && this.user && this.user.canDelete && this.user.mod) {
        this.clubAskDeleteTrackset(date);
        return;
      }
      let found = this.clubTracksGroupsActive.find(x => x.date === date);
      if (found) {
        if (found.date === this.clubTracksGroupModel.date) {
          // desativou selecionado
          this.clubTracksGroupModel = {};
          this.clubsTrackResetStringsToSave();
        }
        this.clubTracksGroupsActive = this.clubTracksGroupsActive.filter(x => x.date !== found.date);
      } else {
        // this.clubTracksGroupsActive.push(JSON.parse(JSON.stringify(this.clubTracksGroups.find(x => x.date === date))))
        this.clubTracksGroupsActive.push(this.clubTracksGroups.find(x => x.date === date));
      }
      this.clubTracksGroupsActive.sort((a, b) => {
        return a.name.localeCompare(b.name);
      })
      this.clubDaySelectedObj.tracksetGroups = this.clubTracksGroupsActive.map(x => x.date);

    },
    clubAskDeleteTrackset(date) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.clubLoading = true;

        axios.post(Vue.preUrl + "/updateClubsTracksets", {
          date: date,
          isDelete: true
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadClubs(false);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          // vm.clubLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete "${date}"?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
    },

    // REQUIREMENTS
    clubOpenNewReqs() {
      this.clubClearSaveNewReqs();
      this.clubReqsDialog = false;
      this.clubNewReqsDialog = true;
      setTimeout(() => {
        try {
          document.querySelector("#Club_NewReqsName").focus();  
        } catch (error) {}
      }, 10);
    },
    clubClearSaveNewReqs() {
      this.clubNewReqsName = null;
    },
    clubCloseNewReqs() {
      this.clubReqsDialog = true;
      this.clubNewReqsDialog = false;
    },
    clubSaveNewReqs() {
      this.clubNewReqsLoading = true;

      axios.post(Vue.preUrl + "/updateClubsReqs", {
        name: this.clubNewReqsName
      })
      .then(res => {
        setTimeout(() => {
          this.clubCloseNewReqs();
          this.loadClubs(false);
          this.clubNewReqsLoading = false;
        }, 1000);
      })
      .catch(error => {
        this.clubNewReqsError = true;
        this.clubNewReqsLoading = false;
        setTimeout(() => { this.clubNewReqsError = false}, 1500);

        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubReqsSelectorClick(date, e) {
      console.log("clubReqsSelectorClick");
      if (e && e.shiftKey && this.user && this.user.canDelete && this.user.mod) {
        this.clubAskDeleteReqs(date);
        return;
      }
      let found = this.clubReqGroupsActive.find(x => x.date === date);
      if (found) {
        if (found.date === this.clubReqsGroupModel.date) {
          // desativou selecionado
          this.clubReqsGroupModel = {};
          this.clubsTrackResetStringsToSave();
        }
        this.clubReqGroupsActive = this.clubReqGroupsActive.filter(x => x.date !== found.date);
      } else {
        // this.clubReqGroupsActive.push(JSON.parse(JSON.stringify(this.clubReqGroups.find(x => x.date === date))))
        this.clubReqGroupsActive.push(this.clubReqGroups.find(x => x.date === date));
      }
      this.clubReqGroupsActive.sort((a, b) => {
        return a.name.localeCompare(b.name);
      })
      this.clubDaySelectedObj.criterias = this.clubReqGroupsActive.map(x => x.date);

    },
    clubAskDeleteReqs(date) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.clubLoading = true;

        axios.post(Vue.preUrl + "/updateClubsReqs", {
          date: date,
          isDelete: true
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadClubs(false);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          // vm.clubLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete "${date}"?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
    },

    clubSaveTrackset(saveTrackOriginal = false) {
      this.clubLoading = true;
      
      let params = { date: this.clubTracksGroupModel.date };
      // if (this.clubCurrentTracksetString !== JSON.stringify(this.clubTracksGroupModel.filter)) params.filter = this.eventFilterToSave;
      if (this.clubCurrentTracksetString !== JSON.stringify(this.clubTracksGroupModel.trackset)) params.trackset = this.clubTracksGroupModel.trackset;
      if (this.clubCurrentCompString !== JSON.stringify(this.clubTracksGroupModel.comp)) params.comp = this.clubTracksGroupModel.comp;
      if (this.clubCurrentTracksetIcons !== JSON.stringify(this.clubTracksGroupModel.icons)) params.icons = this.clubTracksGroupModel.icons;
      if (this.clubCurrentName !== JSON.stringify(this.clubTracksGroupModel.name)) params.name = this.clubTracksGroupModel.name;
      if (saveTrackOriginal || this.clubBlockOriginalButton) params.tracksetOriginal = this.clubTracksGroupModel.tracksetOriginal;

      axios.post(Vue.preUrl + "/updateClubsTracksets", params)
      .then(res => {
        this.clubsTrackResetStringsToSave();
        this.clubLoading = false;
      })
      .catch(error => {
        this.clubLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubSaveReq() {
      this.clubLoading = true;
      
      let params = { date: this.clubReqsGroupModel.date };

      if (this.clubCurrentFilterString !== JSON.stringify(this.clubReqsGroupModel.filter)) params.filter = this.clubCurrentFilterToSave;
      if (this.clubCurrentFilterString2 !== JSON.stringify(this.clubReqsGroupModel.filter2)) params.filter2 = this.clubCurrentFilterToSave2;
      if (this.clubCurrentFilterString3 !== JSON.stringify(this.clubReqsGroupModel.filter3)) params.filter3 = this.clubCurrentFilterToSave3;
      if (this.clubCurrentCriteriaNameString !== JSON.stringify(this.clubReqsGroupModel.name)) params.name = this.clubReqsGroupModel.name;

      axios.post(Vue.preUrl + "/updateClubsReqs", params)
      .then(res => {
        this.clubsReqResetStringsToSave(true);
        this.clubLoading = false;
      })
      .catch(error => {
        this.clubLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubDaySaveAll() {
      this.clubLoading = true;
      
      let params = { date: this.clubDaySelected };
      if (this.clubDayCurrentTracksetStrig !== JSON.stringify(this.clubDaySelectedObj.tracksetGroups)) params.tracksetGroups = this.clubDaySelectedObj.tracksetGroups;
      if (this.clubDayCurrentReqStrig !== JSON.stringify(this.clubDaySelectedObj.criterias)) params.criterias = this.clubDaySelectedObj.criterias;

      axios.post(Vue.preUrl + "/updateClubsDayConfigs", params)
      .then(res => {
        this.clubsDayResetStringsToSave();
        this.clubLoading = false;
      })
      .catch(error => {
        this.clubLoading = false;
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubNewDayConfig(date) {
      this.clubLoading = true;

      axios.post(Vue.preUrl + "/updateClubsDayConfigs", {
        date: date
      })
      .then(res => {
        setTimeout(() => {
          this.loadClubs(false);
          this.clubLoading = false;
        }, 1000);
      })
      .catch(error => {
        this.clubLoading = false;

        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
      })
    },
    clubAskDeleteDay(date) {
      let vm = this;

      let action = function() {
        vm.confirmDelete.loading = true;
        vm.clubLoading = true;

        axios.post(Vue.preUrl + "/updateClubsDayConfigs", {
          date: date,
          isDelete: true
        })
        .then(res => {
          vm.confirmDelete.dialog = false;
          vm.loadClubs(false);
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.confirmDelete.loading = false;
          // vm.clubLoading = false;
        });
      }

      this.confirmDelete = {
        dialog: true,
        msg: `Delete "${date}"?`,
        actionLabel: `Delete`,
        action: action,
        loading: false,
        classe: `D_ButtonRed`
      }
    },
    clubFillTrackGroupsActive() {
      this.clubTracksGroupsActive = [];
      this.clubReqGroupsActive = [];
      this.clubDaySelectedObj.tracksetGroups.map(date => {
        let trackset = this.clubTracksGroups.find(x => x.date === date);
        if (trackset) this.clubTracksGroupsActive.push(trackset);
      })
      this.clubDaySelectedObj.criterias.map(date => {
        let req = this.clubReqGroups.find(x => x.date === date);
        if (req) this.clubReqGroupsActive.push(req);
      })
    },
    clubExportTracksToWorkspace() {
      let result = "";
      let tracks = [];
      this.clubTracksGroupModel.trackset.map(trackset => {
        trackset.map(track => {
          tracks.push(track);
        })
      })
      tracks = [...new Set(tracks)];
      tracks = this.orderTracksIds(tracks);
      tracks.map(track => {
        result += `~K${track}`
      })

      let picks = this.eventReducePicks();
      picks.map(car => {
        result += `~C${car.rid}~T${car.tune}`
      })
      
      this.$store.commit("CLASSIC_FILTER_IMPORT", { filter: this.clubReqsGroupModel.filter });

      this.changeMode('compare', true, false);
      setTimeout(() => {
        this.decodeTemplateString(result, true);
      }, 150);
      setTimeout(() => {
        this.searchFilterDialog = true;
      }, 250);
    },
    clubClearPicks() {
      this.clubPicksList = [];
      window.localStorage.setItem(`picks_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`, '[]');
      this.clubPointsReference = [{}, {}, {}, {}, {}];
      window.localStorage.setItem(`reference_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`, '[{}, {}, {}, {}, {}]');
    },
    clubLoadPicks() {
      this.clubPicksList = [];
      this.clubPointsReference = [{}, {}, {}, {}, {}];
      this.clubCompilation = [];
      this.eventCheckFilterCodePre = null;
      this.eventCheckFilterCode = null;


      let _picks = window.localStorage.getItem(`picks_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`);
      if (_picks) {
        this.clubPicksList = JSON.parse(_picks);
      }
      let _reference = window.localStorage.getItem(`reference_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`);
      if (_reference) {
        this.clubPointsReference = JSON.parse(_reference);
      }
    },
    clubToggleReference(car, igroup) {
      let found = this.clubPointsReference[igroup] && this.clubPointsReference[igroup].rid === car.rid && this.clubPointsReference[igroup].tune === car.tune;
      if (found) {
        this.clubPointsReference[igroup] = {};
      } else {
        this.clubPointsReference[igroup] = { rid: car.rid, tune: car.tune };
      }

      window.localStorage.setItem(`reference_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`, JSON.stringify(this.clubPointsReference));
      this.eventListKings();
    },
    clubTogglePick(car, e) {
      let found = this.clubPicksList.find(x => x.rid === car.rid && x.tune === car.tune);
      if (found) {
        this.clubPicksList = this.clubPicksList.filter(x => x.rid !== car.rid || x.tune !== car.tune);
      } else {
        this.clubPicksList.push(JSON.parse(JSON.stringify(car)));
      }
      if (e) {
        e.preventDefault();
      }
      window.localStorage.setItem(`picks_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`, JSON.stringify(this.clubPicksList));
      this.eventEnablePicks = true;
    },
    clubRemovePick(car) {
      this.clubPicksList = this.clubPicksList.filter(x => x !== car);
      window.localStorage.setItem(`picks_${this.clubTracksGroupModel.date}_${this.clubReqsGroupModel.date}`, JSON.stringify(this.clubPicksList));
    },
    clubShowRequirementsDialog(e) {
      if (e.shiftKey && (e.ctrlKey || e.metaKey) && this.user && this.user.mod) {
        this.clubForceAnalyze = !this.clubForceAnalyze;
        return;
      }
      this.clubRequirementsDialogLoad = true;
      this.$nextTick().then(() => {
        this.clubRequirementsDialog = true;
      })
    },
    clubRenameFilter(event) {
      let n = event.n;
      Vue.set(this.clubReqsGroupModel[`filter${n+1 > 1 ? n+1 : ''}`], "name", event.newName);
      
      let currentClearedFilter = this.eventRetrieveCurrentClearedFilter(n);
      Vue.set(currentClearedFilter, "name", event.newName);
    },
    clubSaveOriginalOrder() {
      this.clubTracksGroupModel.tracksetOriginal = JSON.parse(JSON.stringify(this.clubTracksGroupModel.trackset));
      // this.clubTracksGroupModel.trackset = JSON.parse(this.clubCurrentTracksetString);
      Vue.set(this.clubTracksGroupModel, "trackset", JSON.parse(this.clubCurrentTracksetString));
      this.clubsResolveTrackGroup();

      this.clubSaveTrackset(true);
    },
    clubViewToggle() {
      if (this.clubIsShowingOriginal) {
        this.clubsResolveTrackGroup(false);
      } else {
        this.clubsResolveTrackGroup(true);
      }
    },
    clubSubmitCompleteJson() {
      let obj;
      let isParsed = false;
      try {
        obj = JSON.parse(this.clubJson);
        isParsed = true;
      } catch (error) {
        console.log(error);
      }

      if (!isParsed) {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: "Parse error",
          type: "error"
        });
        return;
      }

      this.clubLoading = true;

      axios.post(Vue.preUrl + "/clubObjFinalize", obj)
      .then(res => {
        this.clubJson = "";
        this.loadClubs();
      })
      .catch(error => {
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.clubLoading = false;
      });
      
    },
    clubChangeTab(tab) {
      if (tab === "hands") {
        this.openHandRankingDialog();
        return;
      }
      this.clubTab = tab;
    },
    afterTogglePermanents(selector) {
      let el = document.querySelector(selector);
      if (!el) return;

      const resizeObserver = new ResizeObserver(entries => {
        for (const entry of entries) {
          entry.target.scrollTo(0, 10000);
        }
        if (el) {
          resizeObserver.unobserve(el);
        } else {
          resizeObserver.disconnect();
        }
      });

      resizeObserver.observe(el);

    },
    resolvePaste(e) { //cg paste old
      if (e) {
        e.preventDefault();
        let text = e.clipboardData.getData('text');
        let success = false;

        try {
          JSON.parse(text);
          success = true;
        } catch (error) {}

        if (!success) return;

        if (text.includes('resultData') && text.includes('roundData')) { // race result
          return;
          if (text.includes('ladderPlayerData')) { // challenge
            if (this.mode === 'challenges' && this.cgRound && this.cgRound.date && this.cgRound.races[0].track !== null && !this.cgIsApproving) {
              this.cgRoundResultJson = text;
              this.cgSubmitRoundResultJson();
              return;
            }
          }
          if (text.includes('campaignProgress')) { // campaign race

          }
          if (text.includes('leaderboardEntries')) { // event race

          }
        }

        if (text.includes('zoneEligibility') && text.includes('zoneSize')) { // complete cg rounds
          if (this.mode === 'challenges' && this.cgRound && this.cgRound.date && !this.cgIsApproving) {
            this.cgCompleteJson = text;
            this.cgSubmitCompleteJson();
            return;
          }
        }

      }
    },
    createNewCgByJson(e) { // cg old
      if (e) {
        e.preventDefault();
        let text = e.clipboardData.getData('text');
        let success = false;

        try {
          JSON.parse(text);
          success = true;
        } catch (error) {}

        if (!success) return;

        if (text.includes('zoneEligibility') && text.includes('zoneSize')) { // complete cg rounds
          if (this.mode === 'challenges') {
            this.cgCompleteJson = text;
            this.cgSubmitCompleteJson(true);
            return;
          }
        }

      }
    },
    openHandRankingDialog() {
      this.eventCheckFilterCodePre = null;
      this.eventCheckFilterCode = null;
      
      let filter;
      let filterAtr = 'filter';

      if (this.isEvents) {
        if (this.eventUseWhatFilter) filterAtr = filterAtr + (this.eventUseWhatFilter+1);
        filter = this.event[filterAtr];
        this.eventBestTeamsTarget = {
          trackset: this.event.trackset,
          rqLimit: this.event.rqLimit,
          filter: filter, // local use
          filteringQueryStrings: this.event.filteringQueryStrings,
          flexibleCriteriaRequired: this.event.flexibleCriteriaRequired,
          flexConfig: this.event.flexConfig,
          name: this.event.name,
          resolvedTrackset: this.event.resolvedTrackset
        }
        this.eventTab = "hands";
      }

      if (this.isClubs) {
        if (this.clubUseWhatFilter) filterAtr = filterAtr + (this.clubUseWhatFilter+1);
        filter = this.clubReqsGroupModel[filterAtr];
        this.eventBestTeamsTarget = {
          trackset: this.clubTracksGroupModel.trackset,
          rqLimit: 250,
          filter: filter, // local use
          filteringQueryStrings: [],
          flexibleCriteriaRequired: [],
          flexConfig: [],
          clubReqsGroupModel: this.clubReqsGroupModel,
          name: `${this.clubTracksGroupModel.name}/${this.clubReqsGroupModel.name}`,
          resolvedTrackset: this.clubTracksGroupModel.resolvedTrackset
        }
        this.clubTab = "hands";
      }

      let id = `${this.mode}_${this.eventBestTeamsTarget.name}_${this.eventBestTeamsTarget.rqLimit}`;
      if (id !== this.eventBestTeamsLastId) {
        this.resetBestTeamsConfig();
      }
      this.eventBestTeamsLastId = id;


    },
    async getHandRanking(e) {
      if (this.eventBestTeamsConfig.myGarage && !this.user.hasGarage) {
        this.noGarageUploaded();
        return;
      }

      this.eventBestTeamsLoading = true;
      window.onbeforeunload = function(){ return 'Are you sure you want to leave?' };
      this.$store.commit('BEFOREUNLOAD_TOUCH');

      let config = {
        trackset: this.eventBestTeamsTarget.trackset,
        rqLimit: this.eventBestTeamsTarget.rqLimit,
        filteringQueryStrings: this.eventBestTeamsTarget.filteringQueryStrings || [],
        flexibleCriteriaRequired: this.eventBestTeamsTarget.flexibleCriteriaRequired || [],
        flexConfig: this.eventBestTeamsTarget.flexConfig,
        sendStats: this.$store.state.showUpcomingTags,
        myGarage: this.eventBestTeamsConfig.myGarage,
        repeatCars: this.eventBestTeamsConfig.repeatCars || this.eventBestTeamsConfig.myGarage,
        uniqueHands: this.eventBestTeamsConfig.uniqueHands,
        balanced: this.eventBestTeamsConfig.balanced,
        garageUpgrade: this.eventBestTeamsConfig.garageUpgrade,
        garageUpgradeRange: this.eventBestTeamsConfig.garageUpgradeRange,
        prizeCars: this.eventBestTeamsConfig.prizeCars,
        neverAwardedCars: this.eventBestTeamsConfig.neverAwardedCars,
        shiftKey: e && e.shiftKey
      }
      
      if (this.eventBestTeamsConfig.forceCarsBool && this.eventBestTeamsConfig.forceCars.some(car => car.rid)) {
        config.forceCars = this.eventBestTeamsConfig.forceCars.map(car => car.rid);
      }
      if (this.eventBestTeamsConfig.forceOppoBool && this.eventBestTeamsConfig.forceOppoCars.some(car => car.rid)) {
        config.forceOppoCars = this.eventBestTeamsConfig.forceOppoCars.map(car => {
          if (car.selectedTune) return { rid: car.rid, selectedTune: car.selectedTune };
          return { rid: car.rid };
        });
        config.balanced = false;
      }
      if (this.eventBestTeamsConfig.blackListBool && this.eventBestTeamsConfig.blackList.length > 0) {
        config.blackList = this.eventBestTeamsConfig.blackList;
      }
      if (this.eventBestTeamsTarget.clubReqsGroupModel) {
        config.clubReqsGroupModel = this.eventBestTeamsTarget.clubReqsGroupModel;
        config.rqLimit = this.eventBestTeamsTarget.rqLimit;
      }
      if (this.mode === 'events') {
        config.eventFilter = this.eventBestTeamsTarget.filter;
      }

      // this.$store.commit("START_LOGROCKET", {});

      try {
        const response = await fetch(Vue.preUrl + "/handRaking", {
          method: 'POST',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(config)
        });

        if (!response.ok) {
          this.eventBestTeamsLoading = false;
          window.onbeforeunload = null;
          this.$store.commit('BEFOREUNLOAD_TOUCH');
          this.eventBestLastLoadingMsg = null;
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        // Cars come as their rn_to_rid number: [6], and the rids of [3] and of the
        // [18].matches keys when not garage (there they are card ids). Older
        // responses with rids still work.
        const toRid = car => typeof car === "number" ? Vue.rn_to_rid[car] : car;
        const keyToRids = key => key.split("~").map(part => /^\d+$/.test(part) ? Vue.rn_to_rid[Number(part)] : part).join("~");
        const isGarage = !!config.myGarage;
        const handleMessage = parsed => {
          if (parsed.message) {
            throw new Error(parsed.message);
          } else if (parsed.temp) {
            if (parsed.queue !== undefined) {
              this.eventBestLastLoadingMsg = `Resolving...`;
              if (parsed.queue > 0) this.eventBestLastLoadingMsg = `Queue: ${parsed.queue}`;
            } else if (parsed.partial) {
              this.eventBestLastLoadingMsg = parsed.partial;
            }
          } else if (parsed.arr) {
            console.log("getHandRanking", parsed.stats);
            if (!import.meta.env.PROD) {
              console.log(parsed);
            }
            parsed.arr.map(item => {
              if (item[6]) item[6] = item[6].map(toRid);
              if (isGarage) return;
              if (item[3]) item[3] = keyToRids(item[3]);
              if (item[18] && item[18].matches) {
                const matches = {};
                Object.keys(item[18].matches).map(key => {
                  matches[keyToRids(key)] = item[18].matches[key];
                });
                item[18].matches = matches;
              }
            });
            this.eventBestTeamsBigArray = parsed.arr;

            const uniques = new Set([]);
            this.eventBestTeamsBigArray.map(item => {
              if (!item[6]) return;
              item[6].map((rid, ix) => {
                uniques.add(`${rid}~T${item[5][ix]}`);
              })
            })
            uniques.forEach((item, iItem) => {
              if (iItem > 50) return;
              let [rid, tune] = item.split("~T");
              Vue.timeCell(rid, tune, "drag100_a00");
            })
            // this.eventBestTeamsDialog = true;
            this.eventBestTeamsLastCache = JSON.stringify({ ...this.eventBestTeamsTarget, ...this.eventBestTeamsConfig });
          }
        };

        // A read is not a message: a big message (the result) can arrive split
        // over several reads and one read can hold several messages ("}{"
        // between them). Text that does not parse yet waits for the next read.
        let pending = "";
        while (true) { // Loop until the stream is done
          const { done, value } = await reader.read();
          if (done) {
            // console.log('--- Stream finished ---');
            break;
          }

          pending += decoder.decode(value, { stream: true });
          const texts = pending.split("}{").map((text, i, all) => {
            if (all.length === 1) return text;
            if (i === 0) return text + "}";
            if (i === all.length - 1) return "{" + text;
            return "{" + text + "}";
          });
          pending = "";
          for (let i = 0; i < texts.length; i++) {
            let parsed;
            try {
              parsed = JSON.parse(texts[i]);
            } catch (error) {
              if (i === texts.length - 1) {
                pending = texts[i]; // incomplete, the rest is in the next read
              } else {
                console.error('Error parsing chunk:', error);
              }
              continue;
            }
            if (parsed) handleMessage(parsed);
          }
        }
        if (pending) console.error('Hand ranking response ended incomplete:', pending.slice(0, 200));

        this.eventBestTeamsLoading = false;
        window.onbeforeunload = null;
        this.$store.commit('BEFOREUNLOAD_TOUCH');
        this.eventBestLastLoadingMsg = null;

      } catch (error) {
        console.error('Error fetching stream:', error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error.message || error,
          type: "error"
        });
        this.eventBestTeamsLoading = false;
        window.onbeforeunload = null;
        this.$store.commit('BEFOREUNLOAD_TOUCH');
        this.eventBestLastLoadingMsg = null;
      }

    },
    resetBestTeamsConfig() {
      this.eventBestTeamsConfig.forceCarsBool = false;
      this.eventBestTeamsConfig.forceCars = [{}, {}, {}, {}, {}];
      this.eventBestTeamsConfig.forceOppoBool = false;
      this.eventBestTeamsConfig.forceOppoCars = [{}, {}, {}, {}, {}];
      this.eventBestTeamsConfig.blackListBool = false;
      this.eventBestTeamsConfig.blackList = [];
      this.eventBestTeamsBigArray = [];
      this.eventBestTeamsLastCache = null;
      console.log("resetBestTeamsConfig");
    },
    testBestOf() {
      

      this.kingLoading = true;

      axios.get(Vue.preUrl + "/kingTest")
      .then(res => {
        this.clearAllTracks();
        this.clearAllCars();
        this.pushTrackSet(["tCircuit_a00"]);

        // let result = [];
        res.data.map(car => {
          Vue.loadTimesFromKing(car, this.kingTrack.code);
          this.addCar({ rid: car.rid, selectedTune: car.tune });
        })
        // Vue.set(this, "carDetailsList", result);
        // this.applyNewData(res.data, this.mode === 'challenges', this.mode);
        this.updateOptions();
        // this.updateCarLocalStorage();
        this.kingDialog = false;
        if (this.kingForceVerticalView) {
          this.display("vertical", false);
          this.colorsChange("full", false);
        }

        if (res.data.length === 0) {
          this.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: "No times found",
            type: "error"
          });
        }

      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error,
          type: "error"
        });
      })
      .then(() => {
        this.kingLoading = false;
        this.downloadLoading = false;
      });


    },
    noGarageUploaded() {
      let vm = this;

      let action = function() {
        vm.$router.push({ name: "BaseMyGarage" });
        vm.$store.commit("DEFINE_DIALOG", {
          active: false
        });
      }

      vm.$store.commit("DEFINE_DIALOG", {
        active: true,
        title: vm.$t('p_youNeedGarage'),
        actionLabel: vm.$t('m_uploadMyGarage'),
        cancelLabel: vm.$t('m_cancel'),
        actionColor: "green",
        maxWidth: "250px",
        minWidth: "240px",
        error: false,
        disabled: false,
        action: action,
        loading: false,
        maxWidth: "420px"
      });
    },
    refreshLocalTimesByFilter() {
      let params = {}

      if (this.mode === 'challenges') {
        params = {
          filter: this.cgRound.filter
        }
      } else {
        let key = this.isEvents ? 'event' : 'clubReqsGroupModel';
        let filterAtr = 'filter';
        if (key === "event") {
          if (this.eventUseWhatFilter) filterAtr = filterAtr + (this.eventUseWhatFilter+1);
        }
        if (key === "clubReqsGroupModel") {
          if (this.clubUseWhatFilter) filterAtr = filterAtr + (this.clubUseWhatFilter+1);
        }
        let refreshFilter = this.eventFilterForKingLast !== this[key].date;
        this.eventFilterForKingLast = this[key].date;
  
        if (!Object.keys(this.eventFilterForKing).length || refreshFilter) {
          this.eventFilterForKing = JSON.parse(JSON.stringify(this[key][filterAtr]));
        }
        params = {
          filter: this.eventFilterForKing
        }
      }
      

      this.eventAnalyseLoading = true;

      axios.post(Vue.preUrl + "/refreshLocalTimesByFilter", params)
      .then(res => {
        console.log(res.data);
      })
      .catch(error => {
        console.log(error);
      })
      .then(() => {
        this.eventAnalyseLoading = false;
      });
    },
    handRankingShowTuneDialog(car, index) {
      this.T_S.$patch((state) => {
        state._g_car.car = car;
        state._g_car.tuneDialogCarIndex = index;
        state._g_car.carDetailsList = [];
        state._g_car.showMove = false;
        state._g_car.showDelete = true;
        state._g_car.showTunes = true;
        state._g_car.showAvoid = false;
        state._g_car.showRevert = false;
        state._g_car.externalController = true;
        state._g_car.close = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          })
        };
        state._g_car.changed = (tune) => {
          // click on the active tune clears it
          if (tune === car.selectedTune) tune = undefined;
          Vue.set(car, "selectedTune", tune);
          Vue.set(car, "TCode", Vue.getTCod(car.rid, tune));
        };
        state._g_car.newIndex = () => {};
        state._g_car.delete = () => {
          this.T_S.$patch((state) => {
            state._g_car.dialog = false;
          });
          Vue.set(this.eventBestTeamsConfig.forceOppoCars, index, {});
        };
      })
      this.$nextTick().then(() => {
        this.T_S._g_car.dialog = true;
      })
    },
    handRankingExportClick(index) {
      let cars = [];
      let oppos = [];
      let oppoIndex = index=== 0? 1 : 0;


      if (this.eventBestTeamsBigArray[index][6]) {
        this.eventBestTeamsBigArray[index][6].map((rid, irid) => {
          cars.push({ rid: rid, selectedTune: this.eventBestTeamsBigArray[index][5][irid] })
        })
      }
      if (this.eventBestTeamsConfig.forceOppoBool && this.eventBestTeamsConfig.forceOppoCars) {
        this.eventBestTeamsConfig.forceOppoCars.map(car => {
          if (car.rid) {
            oppos.push({ rid: car.rid, selectedTune: car.selectedTune })
          }
        })
      } else if (this.eventBestTeamsBigArray[oppoIndex][6]) {
        this.eventBestTeamsBigArray[oppoIndex][6].map((rid, irid) => {
          oppos.push({ rid: rid, selectedTune: this.eventBestTeamsBigArray[oppoIndex][5][irid] })
        })
      }

      if (this.mode === 'events') {
        this.$router.push({ name: "MainMatchSimulator", params: { event: this.event, cars, oppos } });
      }
      if (this.mode === 'clubs') {
        this.$router.push({ name: "MainMatchSimulator", params: { event: {...this.clubReqsGroupModel, ...this.clubTracksGroupModel, rqLimit: this.eventBestTeamsTarget.rqLimit }, cars, oppos } });
      }

    },
    loadQueryParams() {
      if (this.T_S.mainParams) {
        this.loadParams();
      } else if (this.$route.query && this.$route.query.approve) {
        this.changeMode('compare');
        this.libraryApprove = true;
        setTimeout(() => {
          this.openLibraryDialog();
        }, 100);
      } else if (this.$route.query && this.$route.query.share && this.$route.query.share.includes("~")) {
        // from query string
        this.changeMode('compare');
        this.decodeTemplateString(this.$route.query.share, true);
      } else if (this.$route.query && this.$route.query.cg && this.$route.query.cg.includes("~")) {
        // from query string
        this.changeMode('challenges');

        this.$route.query.cg.split("~").map(x => {
          if (x[0] === "G") {
            this.cgCurrentId = decodeURI(x.substr(1))
          } else if (x[0] === "R") {
            this.cgCurrentRound = Number(decodeURI(x.substr(1))) - 1
          }
        })
        this.$router.replace({ query: null });

      } else if (this.$route.query && this.$route.query.event && this.$route.query.event.includes("~")) {
        // from query string
        this.changeMode('events');

        this.$route.query.event.split("~").map(x => {
          if (x[0] === "G") {
            this.eventCurrentId = decodeURI(x.substr(1))
          }
        })
        this.$router.replace({ query: null });

      } else if (this.$route.query && this.$route.query.clubs !== undefined) {
        // from query string
        this.changeMode('clubs');

        this.$router.replace({ query: null });

      } else {
        let mode = window.localStorage.getItem("mode");
        if (mode && mode !== 'cg') {
          if (this.$route.path === '/') {
            // this.mode = mode;
            this.changeMode(mode);
            return;
          }
        }


        this.changedMode();
      }
    },
    loadParams() {
      if (!this.T_S.mainParams) return;

      if (this.T_S.mainParams.mode === "compare") {
        this.changeMode('compare');

        let carsFromQuery = this.T_S.mainParams.cars;
        let tracksFromQuery = this.T_S.mainParams.tracks;

        this.T_S.mainParams = null;

        if (true) {
          if (tracksFromQuery.length > 0) {
            this.clearAllTracks()
            this.pushTrackSet(tracksFromQuery);
          }
          Vue.set(this, "carDetailsList", []);
          this.prepareCars(carsFromQuery);
          this.updateOptions();
          this.updateCarLocalStorage();

        }

        // this.showCarsFix = false;
        // this.$nextTick().then(() => {
        //   this.showCarsFix = true;
        // });

      } else if (this.T_S.mainParams.mode === "challenges") {
        this.changeMode('challenges');
        // TODO
      } else if (this.T_S.mainParams.mode === "events") {
        this.changeMode('events');

        this.eventPreviewParsed(this.T_S.mainParams.event, true);

      } else if (this.T_S.mainParams.mode === "clubs") {
        this.changeMode('clubs');
        // TODO
      }
      if (this.T_S.mainParams) {
        this.T_S.mainParams = null;
      }
    },
    openCarFullDetail(car) {
      this.T_S._g_cFull.car = Vue.all_carsObj[car.rid];
      this.T_S._g_cFull.dialog = true;
      this.T_S._g_cFull.close = () => {
        this.T_S._g_cFull.dialog = false;
      };
      this.closeTune()
    },
    openCarTuneDialog(ev) {
      let car = ev.car;
      if (car) {
        this.tuneDialogCarRid = car.rid;
        this.tuneDialogCarConfig = car;
        this.tuneDialogCarIndex = ev.index;
        this.tuneDialogActive = true;
        this.tuneDialogTuneWins = [];
        this.tuneDialogTuneLose = [];
        this.tuneDialogisOppo = false;
        Vue.carsCompile("R_Medals");
      }
    },
    mainCarsListGeneralClick(e) {
      let currEl = e.target;
      let code;
      while (true) {
        if (!currEl) break;
        if (currEl.classList.contains("BaseTimeCell_Layout")) {
          code = currEl.getAttribute("data");
          break;
        }
        if (currEl.classList.contains("Main_CarList") || currEl === document.body) break;
        currEl = currEl.parentElement;
      }

      if (code) {
        let carIndex = code.split("_")[0];
        let trackIndex = code.split("_")[1];
        let car = this.carDetailsList[carIndex];
        let track = this.currentTracks[trackIndex];

        console.log(Vue.getTimeFromCache(car.rid, car.selectedTune, track.code), code);
        if (this.editMode) {
          this.initFixTimeDialog(car, track, carIndex, trackIndex, Vue.getTimeFromCache(car.rid, car.selectedTune, track.code));
        }
        return;
      }
      
      console.log(code);
    },
    mainCarsListGeneralHover(e) {
      this.hoverIndex = -1;
      let currEl = e.target;
      let code;
      while (true) {
        if (!currEl) break;
        if (currEl.classList.contains("BaseTimeCell_Layout")) {
          code = currEl.getAttribute("data");
          break;
        }
        if (currEl.classList.contains("Main_CarList") || currEl === document.body) break;
        currEl = currEl.parentElement;
      }

      if (code) {
        let trackIndex = code.split("_")[1];
        
        this.hoverIndex = Number(trackIndex);
        return;
      }
    },
    compareLimitProtection() {
      if (this.currentTracks.length > this.maxTrackNumber) {
        // remove the amount of tracks at start of the array
        let removeCount = this.currentTracks.length - this.maxTrackNumber;
        this.currentTracks.splice(0, removeCount);

      }
      if (this.currentTracks.length >= this.maxTrackNumber) {
        this.T_S._g_track.dialog = false;
      }
    },
    initFixTimeDialog(car, track, carIndex, trackIndex, currentTime) {
      let vm = this;


      let action = function() {
        console.log(vm.$store.state.confirmDialog.advanced.text);

        vm.$store.state.confirmDialog.loading = true;
        let time = Vue.toTimeNumber(vm.$store.state.confirmDialog.advanced.text, track.code);

        axios.post(Vue.preUrl + "/setTimeFix", {
          rid: car.rid,
          tune: car.selectedTune,
          track: track.code,
          isDelete: vm.$store.state.confirmDialog.advanced.text === "clear",
          newTime: vm.$store.state.confirmDialog.advanced.text === "clear" ? 0 : time
        })
        .then(res => {
          vm.$store.state.confirmDialog.active = false;

          let TCodeFull = Vue.getTCodFull(car.rid, car.selectedTune, track.code);
          Vue.timesCache[TCodeFull] = time;
          vm.count++;
          Vue.utils.d_.downloadCount++;

          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            correct: true,
            text: vm.$t('m_saveSuccess')
          });
        })
        .catch(error => {
          console.log(error);
          vm.$store.commit("DEFINE_SNACK", {
            active: true,
            error: true,
            text: error,
            type: "error"
          });
        })
        .then(() => {
          vm.$store.state.confirmDialog.loading = false;
        });
      }


      let blur = function() {
        if (vm.$store.state.confirmDialog.advanced.text === "clear") {
          vm.$store.state.confirmDialog.disabled = false;
          return;
        }
        let stringFormat;
        let numberFormat;
        if (vm.$store.state.confirmDialog.advanced.text.includes(":")) {
          numberFormat = Vue.toTimeNumber(vm.$store.state.confirmDialog.advanced.text, track.code);
          stringFormat = Vue.toTimeString(numberFormat);
        } else {
          numberFormat = Vue.toTimeNumber(vm.$store.state.confirmDialog.advanced.text, track.code);
          stringFormat = Vue.toTimeString(numberFormat);
        }
        if (typeof numberFormat !== "number" || isNaN(numberFormat)) {
          vm.$store.state.confirmDialog.advanced.text = "";
          vm.$store.state.confirmDialog.disabled = true;
          return;
        }
        vm.$store.state.confirmDialog.disabled = false;
        vm.$store.state.confirmDialog.advanced.text = stringFormat;
      }

      vm.$store.commit("DEFINE_DIALOG", {
        active: true,
        title: `${car.rid}\n${car.selectedTune}\n${track.code}\nCurrent: ${Vue.toTimeString(currentTime)}\n`,
        actionLabel: vm.$t("m_save"),
        cancelLabel: vm.$t("m_cancel"),
        actionColor: "green",
        minWidth: "240px",
        error: false,
        disabled: true,
        action: action,
        loading: false,
        maxWidth: "420px",
        advanced: {
          type: "text",
          text: "",
          placeholder: "00:00:00",
          typeText: "normal",
          class: "BaseText_Big",
          blur: blur
        }
      });
    }
    
  }
}
</script>

<style>

</style>