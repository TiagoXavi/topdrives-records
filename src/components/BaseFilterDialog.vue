<template>
  <BaseDialog
    :active="active"
    :isStatic="true"
    :grow="true"
    :transparent="true"
    maxWidth="880px"
    @close="$emit('close');">
    <div class="Main_SearchBody BaseFilterDialog_Box">
      <div class="Main_SearchHeader">
        <div v-if="!isFiltering && !filterOnly" class="Main_SearchFieldBox">
          <input
            v-model="searchInput"
            :id="`SearchInput${id}`"
            :placeholder="$t('m_searchCar')"
            class="D_SearchInput data-hj-allow"
            type="search"
            autocomplete="off"
            @input="searchInputFunc()">
          <button
            v-if="searchInput && searchInput.length > 0 || alreadySearched"
            class="D_Button D_SearchInputClose"
            @click="closeFilterText()">
            <i class="ticon-close_2" aria-hidden="true"/>
          </button>
        </div>
        <button
          v-if="!isFiltering && !filterOnly"
          class="D_Button D_ButtonDark D_ButtonNoActive Main_FiltersButton"
          @click="openFilter()">
          <div>{{ $tc("m_filter", 2) }}</div>
          <div v-if="searchResult && searchResult.length > 0 && !showingLastest" style="font-size: 0.5em;">({{ searchResult.length }})</div>
          <span v-if="filterCount > 0" class="Main_FiltersButtonCount">{{ filterCount }}</span>
        </button>
        <button
          v-else
          class="D_Button D_ButtonDark D_ButtonNoActive Main_FiltersButton"
          @click="applyFilter()">{{ $t("m_done") }}</button>
      </div>
      <div v-if="isFiltering || filterOnly" class="Main_SearchMid BaseFilterDialog_Mid">
        <div class="Main_FilterItems">
          <div class="Main_FilterClearTop">
            <div v-if="config.garageSwitch && T_S._user && T_S._user.hasGarage" class="BaseFilterDialog_MyGarageDefaultBox">
              <BaseSwitch :value="useMyGarage" :loading="Vue.garageObj.loading" :label="`${$t('m_myGarage')}`" :horizontal="true" @change="toggleMyGarage($event, true)" />
            </div>
            <slot name="header">
            </slot>
            <div class="BaseFilterDialog_ButtonsTop">
              <button
                v-if="requirementFilter && (!raceFilter2 || !raceFilter3)"
                class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonBig"
                @click="addDualFilter()">{{ $t("m_multi") }}</button>
              <BaseButtonTouch
                class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonBig"
                @longTouch="initSecretYear()"
                @click="clearFilter()">{{ $t("m_clear") }}</BaseButtonTouch>
            </div>
          </div>
          <div v-if="(hasFilter2 || hasFilter3) && filterOnly" class="Main_FilterChipsFlex">
            <div class="Main_FilterChipsLabel">{{ $t("m_filterPage") }}</div>
            <template v-for="n in 3">
              <BaseChip
                v-if="n === 1 || (n === 2 && hasFilter2) || (n === 3 && hasFilter3)"
                :inputValue="useWhatFilter"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                required="true"
                :value="n-1"
                :label="`${n}`"
                @click="changeUseFilter(n-1)" />
            </template>
          </div>
          <div v-if="type === 'library'" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in libraryTypes">
              <BaseChip
                v-model="searchFilters.typesModel"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :label="$t(`m_${item.toLowerCase()}`)"
                :value="item" />
            </template>
          </div>
          <div v-if="config.tunes === true && internalConfig.tunes !== false" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in searchFilters.tunes">
              <BaseChip
                class="BaseChip_MinWidth BaseChip_DontCrop"
                v-model="searchFilters.tunesModel"
                :value="item" />
            </template>
            <button
              v-if="!extraTunesExpanded"
              class="D_Button D_ButtonDark D_ButtonDarkTransparent"
              @click="extraTunesExpanded = true;">
              <i class="ticon-keyboard_arrow_down Main_FilterChipsShowExpandIcon" aria-hidden="true"/>
            </button>
          </div>

          <BaseExpandDiv :active="extraTunesExpanded">
            <div class="Main_FilterChipsFlex">
              <template v-for="(item, ix) in Vue.extraTunes">
                <BaseChip
                  class="BaseChip_MinWidth BaseChip_DontCrop"
                  v-model="searchFilters.tunesModel"
                  :value="item" />
              </template>
            </div>
          </BaseExpandDiv>

          <div v-if="config.classes !== false && internalConfig.classes !== false" class="Main_FilterChips Main_FilterClassChips">
            <template v-for="(item, ix) in searchFilters.classes">
              <BaseChip
                class="Main_ClassChip"
                activeClass="Main_ClassChipActive"
                :style="`--classC: ${searchFilters.classesColors[ix]}`"
                v-model="searchFilters.classesModel"
                :counter="counters[`classes_${item}`]"
                :value="item" />
            </template>
          </div>


          <template v-if="config.garage || config.garageRT || isGarageReady">
            <div class="Main_FilterDual">
              <BaseDualSlider
                v-model="searchFilters.upgradesModel"
                :min="searchFilters.upgradesStart"
                :max="searchFilters.upgradesEnd"
                :label="$t('c_upgrades')"
                class="Main_FilterSlider"
              />
              <BaseDualSlider
                v-model="searchFilters.fusesModel"
                :min="searchFilters.fusesStart"
                :max="searchFilters.fusesEnd"
                :label="$t('c_fuses')"
                class="Main_FilterSlider"
              />
            </div>
            <div class="Main_FilterDual">
              <BaseDualSlider
                v-model="searchFilters.winRateModel"
                :min="searchFilters.winRateStart"
                :max="searchFilters.winRateEnd"
                :label="$t('c_winRate')"
                suffix="%"
                class="Main_FilterSlider"
              />
              <BaseDualSlider
                v-model="searchFilters.racesModel"
                :min="searchFilters.racesStart"
                :max="searchFilters.racesEnd"
                :label="$t('c_races')"
                :step="50"
                :rightPlus="true"
                class="Main_FilterSlider"
              />
            </div>
            <div class="Main_FilterDual">
              <BaseDualSlider
                v-model="searchFilters.unitsModel"
                :min="searchFilters.unitsStart"
                :max="searchFilters.unitsEnd"
                :label="$t('c_units')"
                :rightPlus="true"
                class="Main_FilterSlider"
              />
              <BaseDualSlider
                v-model="searchFilters.daysModel"
                :min="searchFilters.daysStart"
                :max="searchFilters.daysEnd"
                :label="$t('c_days')"
                :step="20"
                :rightPlus="true"
                class="Main_FilterSlider"
              />
            </div>
            <div class="BaseFilterDialog_GarageModeRoot">
              <button
                v-if="!showCustomGarageFilterMode"
                class="D_Button D_ButtonDark D_ButtonDarkTransparent Main_FilterChipsShowExpand"
                @click="showCustomGarageFilterMode = true;">
                <span>{{ $t("m_garageFilterMode") }}</span>
                <i class="ticon-keyboard_arrow_down Main_FilterChipsShowExpandIcon" aria-hidden="true"/>
              </button>
              <BaseExpandDiv :active="showCustomGarageFilterMode">
                <div class="Main_FilterChipsFlex" style="position: relative; margin-top: 5px;">
                  <div class="Main_FilterChipsLabel">{{ $t("m_garageFilterMode") }}</div>
                  <template v-for="(item, ix) in garageModes">
                    <BaseChip
                      v-model="garageMode"
                      :value="item" 
                      :label="$t(`m_${item}`)"
                      :counter="counters[`garage_${item}`]"
                      required="true"
                      class="BaseChip_MinWidth BaseChip_DontCrop"
                    />
                  </template>
                  <!-- <BaseMonoSlider :value="1" style="display: none;"/> -->
                </div>
              </BaseExpandDiv>
              <BaseExpandDiv :active="showCustomGarageFilterMode && (garageMode === 'showAllCopies' || garageMode === 'hideAllCopies')">
                <div class="BaseFilterDialog_GarageModeInner">
                  <div class="BaseFilterDialog_GarageModeLeft">{{ $t('m_ifMatches') }}</div>
                  <div class="BaseFilterDialog_GarageModeRight">
                    <BaseMonoSlider
                      v-model="garageModeQty"
                      :min="1"
                      :max="9"
                      :step="1"
                      :label="$tc('m_copy', garageModeQty)"
                      class="BaseFilterDialog_GarageModeSlider"
                    />
                  </div>
                </div>
              </BaseExpandDiv>
            </div>
          </template>
          
          

          <div v-if="config.garageRT" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in searchFilters.garageThingsRT">
              <BaseChip
                class="BaseChip_MinWidth BaseChip_DontCrop"
                v-model="searchFilters.garageThingsModel"
                :value="item" />
            </template>
          </div>


          
          <BaseDualSlider
            v-if="config.rq !== false && internalConfig.rq !== false"
            v-model="searchFilters.rqModel"
            :min="searchFilters.rqStart"
            :max="searchFilters.rqEnd"
            label="RQ"
            class="Main_FilterSlider" />
          <BaseDualSlider
            v-if="config.year !== false && internalConfig.year !== false"
            v-model="searchFilters.yearModel"
            :min="searchFilters.yearStart"
            :max="searchFilters.yearEnd"
            :label="$tc('c_year', 1)"
            class="Main_FilterSlider"
            @ctrlClick="initSecretYear()" />
          <div v-if="showSecret" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in secretYearList">
              <BaseChip
                v-model="searchFilters.year2Model"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Small"
                :value="item" />
            </template>
          </div>
          <div class="Main_FilterThree">
            <div v-if="config.tyres !== false && internalConfig.tyres !== false" class="Main_FilterChipsInside">
              <template v-for="(item, ix) in searchFilters.tyres">
                <BaseChip
                  v-model="searchFilters.tyresModel"
                  class="BaseChip_MinWidth"
                  :label="$t(`c_${item.toLowerCase()}2`)"
                  :counter="counters[`tyres_${item}`]"
                  :value="item" />
              </template>

            </div>
            <div v-if="config.drives !== false && internalConfig.drives !== false" class="Main_FilterChipsInside">
              <template v-for="(item, ix) in searchFilters.drives">
                <BaseChip
                  v-model="searchFilters.drivesModel"
                  class="BaseChip_MinWidth"
                  :counter="counters[`drives_${item}`]"
                  :value="item" />
              </template>

            </div>
            <div v-if="config.clearances !== false && internalConfig.clearances !== false" class="Main_FilterChipsInside">
              <template v-for="(item, ix) in searchFilters.clearances">
                <BaseChip
                  v-model="searchFilters.clearancesModel"
                  class="BaseChip_MinWidth"
                  :label="$t(`c_${item.toLowerCase()}`)"
                  :counter="counters[`clearances_${item}`]"
                  :value="item" />
              </template>

            </div>
          </div>
          <div v-if="config.topSpeed !== false && internalConfig.topSpeed !== false" class="Main_FilterDual">
            <BaseDualSlider
              v-model="searchFilters.topSpeedModel"
              :min="searchFilters.topSpeedStart"
              :max="searchFilters.topSpeedEnd"
              :label="$t('c_topSpeed')"
              class="Main_FilterSlider" />
            <BaseDualSlider
              v-model="searchFilters.acelModel"
              :min="searchFilters.acelStart"
              :max="searchFilters.acelEnd"
              :step="0.1"
              :logarithm="true"
              logSmooth="start"
              :logPower="5"
              label="0-60mph"
              class="Main_FilterSlider" />
          </div>
          <div v-if="config.hand !== false && internalConfig.hand !== false" class="Main_FilterDual">
            <BaseDualSlider
              v-model="searchFilters.handModel"
              :min="searchFilters.handStart"
              :max="searchFilters.handEnd"
              :label="$t('c_handling')"
              class="Main_FilterSlider" />
            <BaseDualSlider
              v-model="searchFilters.mraModel"
              :min="searchFilters.mraStart"
              :max="searchFilters.mraEnd"
              label="MRA"
              class="Main_FilterSlider" />
          </div>
          <div v-if="config.weight !== false && internalConfig.weight !== false" class="Main_FilterDual">
            <BaseDualSlider
              v-model="searchFilters.weightModel"
              :min="searchFilters.weightStart"
              :max="searchFilters.weightEnd"
              :label="$t('c_weight')"
              :step="20"
              class="Main_FilterSlider" />
            <BaseDualSlider
              v-model="searchFilters.seatsModel"
              :min="searchFilters.seatsStart"
              :max="searchFilters.seatsEnd"
              :label="$t('c_seats')"
              class="Main_FilterSlider"
              @ctrlClick="initSecretYear()" />
          </div>
          <BaseDualSlider
            v-if="(config.weight === false || internalConfig.weight === false) && config.seats !== false && internalConfig.seats !== false"
            v-model="searchFilters.seatsModel"
            :min="searchFilters.seatsStart"
            :max="searchFilters.seatsEnd"
            :label="$t('c_seats')"
            class="Main_FilterSlider"
            @ctrlClick="initSecretYear()" />
          <div v-if="showSecret" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in secretSeatsList">
              <BaseChip
                v-model="searchFilters.seats2Model"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :value="item" />
            </template>
          </div>
          <div v-if="config.ola !== false && internalConfig.ola !== false" class="Main_FilterDual">
            <BaseDualSlider
              v-model="searchFilters.olaModel"
              :min="searchFilters.olaStart"
              :max="searchFilters.olaEnd"
              label="OLA"
              class="Main_FilterSlider" />
            <BaseDualSlider
              v-model="searchFilters.hillModel"
              :min="searchFilters.hillStart"
              :max="searchFilters.hillEnd"
              :step="5"
              label="HCB"
              class="Main_FilterSlider" />
          </div>
          <div v-if="config.countrys !== false && internalConfig.countrys !== false" class="Main_FilterChips2">
            <template v-for="(item, ix) in searchFilters.countrys">
              <BaseChip
                v-model="searchFilters.countrysModel"
                class="BaseChip_ChipFlag"
                :counter="counters[`countrys_${item}`]"
                :value="item" >
                <BaseFlag :flag="item" />
              </BaseChip>
            </template>
          </div>
          <div v-if="config.prizes !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.prizesModel || raceFilterResolved.prizesModel.length === 0)" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in searchFilters.prizes">
              <BaseChip
                v-model="searchFilters.prizesModel"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :counter="counters[prizesCounterKey(item)]"
                :label="$t(`c_${item.toLowerCase()}`)"
                :value="item" />
            </template>
          </div>
          <div v-if="config.bodyTypes !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.bodyTypesModel || raceFilterResolved.bodyTypesModel.length === 0)" class="Main_FilterChipsFlex" style="margin: 0 10px;">
            <template v-for="(item, ix) in searchFilters.bodyTypes">
              <BaseChip
                v-model="searchFilters.bodyTypesModel"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :label="$t(`c_${item.toLowerCase()}`)"
                :counter="counters[`bodyTypes_${item}`]"
                :value="item" />
            </template>
          </div>
          <div v-if="config.fuel !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.fuelModel || raceFilterResolved.fuelModel.length === 0)" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in searchFilters.fuel">
              <BaseChip
                v-model="searchFilters.fuelModel"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :label="$t(`c_${item.toLowerCase()}`)"
                :counter="counters[`fuel_${item}`]"
                :value="item" />
            </template>
          </div>
          <div class="Main_FilterDualCenter">
            <div v-if="config.engine !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.engineModel || raceFilterResolved.engineModel.length === 0)" class="Main_FilterChipsFlex" style="position: relative; margin-top: 5px;">
              <div class="Main_FilterChipsLabel">{{ $t("c_enginePos") }}</div>
              <template v-for="(item, ix) in searchFilters.engine">
                <BaseChip
                  v-model="searchFilters.engineModel"
                  class="BaseChip_MinWidth BaseChip_DontCrop"
                  :label="$t(`c_${item.toLowerCase()}Engine`)"
                  :counter="counters[`engine_${item}`]"
                  :value="item" />
              </template>
            </div>
            <div v-if="config.brake !== false && internalConfig.brake !== false" class="Main_FilterChipsFlex" style="position: relative; margin-top: 5px;">
              <div class="Main_FilterChipsLabel">{{ $t("c_brakeClass") }}</div>
              <template v-for="(item, ix) in searchFilters.brake">
                <BaseChip
                  v-model="searchFilters.brakeModel"
                  class="BaseChip_MinWidth BaseChip_DontCrop"
                  :counter="counters[`brake_${item}`]"
                  :value="item" />
              </template>
            </div>
          </div>
          <div class="Main_FilterDualCenter">
            <div v-if="config.tcs !== false && internalConfig.tcs !== false" class="Main_FilterChipsFlex" style="position: relative; margin-top: 5px;">
              <div class="Main_FilterChipsLabel">{{ $t("c_tcs") }}</div>
              <BaseChip
                v-model="searchFilters.tcsModel"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Icon"
                :counter="counters[`tcs_true`]"
                :value="true"
                :oneOnly="true">
                <i class="ticon-correct_1 Main_FilterGreenIcon" aria-hidden="true"/>
              </BaseChip>
              <BaseChip
                v-model="searchFilters.tcsModel"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Icon"
                :counter="counters[`tcs_false`]"
                :value="false"
                :oneOnly="true">
                <i class="ticon-close_3 Main_FilterRedIcon" aria-hidden="true"/>
              </BaseChip>
            </div>
            <div v-if="config.abs !== false && internalConfig.abs !== false" class="Main_FilterChipsFlex" style="position: relative; margin-top: 5px;">
              <div class="Main_FilterChipsLabel">{{ $t("c_abs") }}</div>
              <BaseChip
                v-model="searchFilters.absModel"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Icon"
                :counter="counters[`abs_true`]"
                :value="true"
                :oneOnly="true">
                <i class="ticon-correct_1 Main_FilterGreenIcon" aria-hidden="true"/>
              </BaseChip>
              <BaseChip
                v-model="searchFilters.absModel"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_Icon"
                :counter="counters[`abs_false`]"
                :value="false"
                :oneOnly="true">
                <i class="ticon-close_3 Main_FilterRedIcon" aria-hidden="true"/>
              </BaseChip>
            </div>
          </div>
          <template v-if="config.tags !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.tagsModel || raceFilterResolved.tagsModel.length === 0)" >
            <div class="Main_FilterChipsFlex">
              <template v-for="(item, ix) in searchFilters.tags_challenge">
                <BaseChip
                  v-model="tagsModel"
                  v-if="!$store.state.oldTags.includes(item) && !$store.state.upcomingTags.includes(item)"
                  :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                  :counter="counters[`tags_${item}`]"
                  :value="item" />
              </template>
            </div>
            <div v-if="$store.state.showUpcomingTags" class="Main_FilterChipsFlex">
              <template>
                <template v-for="(item, ix) in searchFilters.tags_challenge">
                  <BaseChip
                    v-model="tagsModel"
                    v-if="$store.state.upcomingTags.includes(item)"
                    :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                    class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                    :counter="counters[`tags_${item}`]"
                    :value="item" />
                </template>
              </template>
            </div>
            <div class="Main_FilterChipsFlex">
              <div v-for="(item, ix) in searchFilters.tags_expansion">
                <BaseChip
                  v-model="tagsModel"
                  :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                  :counter="counters[`tags_${item}`]"
                  :value="item" />
                <template v-if="item === 'World Expo'">
                  <BaseChip
                    :inputValue="roadTrip.every(x => tagsModel.includes(x))"
                    class="BaseGameTag_World_Expo BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter2"
                    @click="toggleRoadTrip">*</BaseChip>
                </template>
              </div>
            </div>
            <button
              v-if="!oldTagsExpanded"
              class="D_Button D_ButtonDark D_ButtonDarkTransparent Main_FilterChipsShowExpand"
              @click="oldTagsExpanded = true; $store.commit('CHANGE_OLD_TAGS', true);">
              <span>{{ $t("m_showOldTags") }}</span>
              <i class="ticon-keyboard_arrow_down Main_FilterChipsShowExpandIcon" aria-hidden="true"/>
            </button>
            <BaseExpandDiv :active="oldTagsExpanded">
              <div class="Main_FilterChipsFlex">
                <template>
                  <template v-for="(item, ix) in searchFilters.tags_challenge">
                    <BaseChip
                      v-model="tagsModel"
                      v-if="$store.state.oldTags.includes(item)"
                      :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                      class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                      :counter="counters[`tags_${item}`]"
                      :value="item" />
                  </template>
                </template>
              </div>
            </BaseExpandDiv>
            <div class="Main_FilterChipsFlex">
              <template v-for="(item, ix) in searchFilters.tags_permanent">
                <BaseChip
                  v-model="tagsModel"
                  :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                  :counter="counters[`tags_${item}`]"
                  :value="item" />
              </template>
            </div>
            <div class="Main_FilterChipsFlex">
              <template v-for="(item, ix) in searchFilters.tags_color">
                <BaseChip
                  v-model="tagsModel"
                  :class="`BaseGameTag_${item.replaceAll(' ', '_').replaceAll(',', '').replaceAll('/', '')}`"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                  :counter="counters[`tags_${item}`]"
                  :value="item" />
              </template>
            </div>
          </template>
          <div v-if="config.tags !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.tagsModel || raceFilterResolved.tagsModel.length === 0)" class="Main_FilterChipsFlex">
            <button v-if="!multi" class="D_Button D_ButtonDark D_ButtonDarkTransparent" @click="enableMulti()">{{ $t("m_multiTags") }}</button>
            <template v-else>
              <template v-for="numb in multiPages">
                <BaseChip
                  v-model="multiPage"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseGameTag_Filter"
                  required
                  :value="numb">
                  <span>{{ numb }}</span>
                  <div v-if="searchFilters[getTagsModelKey(numb)].length > 0" class="D_ButtonNote">{{ searchFilters[getTagsModelKey(numb)].length }}</div>
                </BaseChip>
              </template>
            </template>
          </div>
          <div v-if="config.brands !== false && (!cgAddingYouCar || !raceFilterResolved || !raceFilterResolved.brandsModel || raceFilterResolved.brandsModel.length === 0)" class="Main_FilterChipsFlex BaseFilterDialog_BrandsBox">
            <template v-for="(item, ix) in searchFilters.brands">
              <BaseChip
                v-model="searchFilters.brandsModel"
                class="BaseChip_MinWidth BaseChip_DontCrop BaseFilterDialog_BrandChip"
                :counter="counters[`brands_${item}`]"
                :value="item">
                <div class="BaseFilterDialog_BrandLeft">
                  <div :class="`Car_Logo_${item.replaceAll(' ', '_')}`" class="Main_Brand"></div>
                </div>
                <span>{{ dicio[item] || item }}</span>
              </BaseChip>
            </template>
          </div>
          <BaseDualSlider
            v-if="config.rScore !== false"
            v-model="searchFilters.rScoreModel"
            :min="searchFilters.rScoreStart"
            :max="searchFilters.rScoreEnd"
            :step="20"
            :label="$t('c_R_Medals_score')"
            :logarithm="true"
            logSmooth="start"
            :logPower="5"
            class="Main_FilterSlider"
          />
          <div v-if="config.customTags !== false && type === 'compare'" class="Main_FilterChipsFlex">
            <template v-for="(item, ix) in customTagsList">
              <BaseChip
                v-model="searchFilters.customTagsModel"
                class="BaseChip_MinWidth BaseChip_DontCrop"
                :value="item" />
            </template>
          </div>
          <div class="D_Center" style="gap: 15px;">
            <button
              v-if="!cgAddingYouCar"
              class="D_Button D_ButtonDark D_ButtonDarkTransparent D_ButtonBig"
              @click="clearFilter()">{{ $t("m_clear") }}</button>
            <button
              class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonBig"
              @click="applyFilter()">{{ $t("m_done") }}</button>
          </div>
        </div>
      </div>
      <div v-else-if="loading" class="Main_SearchMid Main_SearchMidT BaseFilterDialog_Mid">
        <BaseContentLoader
          :contents="true"
          itemWidth="220px"
          :itemHeight="210"
          style="padding: 10px 10px 10px 20px; width: 100%;"
          type="block"
          count="6" />
      </div>
      <!-- library -->
      <div v-else-if="galleryList.length > 0 && type === 'library'" class="Main_SearchMid Main_SearchMidT BaseFilterDialog_Mid">
        <BaseGalleryItem
          v-for="(item, index) in galleryList"
          :key="index"
          :config="item"
          :showDelete="user && (item.user === user.username || user.mod)"
          :showApprove="item.approve && user && user.mod"
          @delete="$emit('mutateTemplate', { config: $event, isDelete: true });"
          @approve="$emit('mutateTemplate', { config: $event, isDelete: false });"
          @push="$emit('templateClick', $event); $emit('close');" />
        <div v-if="galleryLastKey" class="D_Center" style="width: 100%">
          <button
            :class="`${ loadingShowMore ? 'D_Button_Loading ' : '' }`"
            class="D_Button D_ButtonDark D_ButtonDark2 D_ButtonBig"
            @click="changeFilterT(galleryLastKey)">{{ $t("m_showMore") }}</button>
        </div>
      </div>
      <!-- classic -->
      <div v-else-if="searchResult && searchResult.length > 0" class="Main_SearchMid BaseFilterDialog_Mid">
        <div v-if="showingLastest" class="Main_SearchLastestTitle">{{ $t("m_lastContribution") }}</div>
        <div v-else-if="sortEnabled" class="BaseFilterDialog_ToolBox">
          <div class="BaseFilterDialog_SortBox">
            <!-- <div class="BaseFilterDialog_ToolTitle">{{ $t("m_sort") }}</div> -->
            <div class="BaseFilterDialog_ToolList">
              <template v-for="item in sortList">
                <BaseChip
                  :inputValue="sortModel"
                  :value="item"
                  class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_SortStyle"
                  @click="sortClick(item)">
                  <span>{{ $tc(`c_${item}`, 1) }}</span>
                  <i
                    v-if="sortModel === item"
                    :class="`ticon-sort${sortInverted ? '_inverted' : ''} BaseFilterDialog_SortIcon`"
                    aria-hidden="true"/>
                </BaseChip>
              </template>
              <button
                class="D_Button BaseFilterDialog_MoreButton" @click="showMoreSort = !showMoreSort">
                <i :class="{ BaseFilterDialog_MoreActive: showMoreSort }" class="ticon-keyboard_arrow_down BaseFilterDialog_MoreIcon" aria-hidden="true"/>
              </button>
            </div>
            <div class="BaseFilterDialog_SortBoxRight">
              <BaseSwitch v-if="config.garageSwitch && T_S._user && T_S._user.hasGarage" :value="useMyGarage" :loading="Vue.garageObj.loading" :label="`${$t('m_myGarage')}`" :horizontal="true" @change="toggleMyGarage($event, true)" />
              <BaseSwitch v-model="statsView" name="statsView" :label="$t('m_statsView')" :horizontal="true" />
            </div>
          </div>
          <BaseExpandDiv :active="showMoreSort">
            <div class="BaseFilterDialog_SortBox BaseFilterDialog_SortMoreBox">
              <div class="BaseFilterDialog_ToolList">
                <template v-for="item in sortListMore">
                  <template v-if="typeof item === 'string'">
                    <BaseChip
                      :inputValue="sortModel"
                      :value="item"
                      class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_SortStyle"
                      @click="sortClick(item)">
                      <span>{{ $tc(`c_${item}`, 1) }}</span>
                      <i
                        v-if="sortModel === item"
                        :class="`ticon-sort${sortInverted ? '_inverted' : ''} BaseFilterDialog_SortIcon`"
                        aria-hidden="true"/>
                    </BaseChip>
                  </template>
                  <template v-else>
                    <BaseChip
                      :inputValue="sortModel"
                      :value="item.join('_')"
                      class="BaseChip_MinWidth BaseChip_DontCrop BaseChip_SortStyle"
                      @click="sortClick(item)">
                      <span>
                        <template v-for="(word, ix) in item">
                          <template v-if="ix > 0">*</template>
                          <template>{{ $tc(`c_${word}`, 1) }}</template>
                        </template>
                      </span>
                      <i
                        v-if="sortModel === item.join('_')"
                        :class="`ticon-sort${sortInverted ? '_inverted' : ''} BaseFilterDialog_SortIcon`"
                        aria-hidden="true"/>
                    </BaseChip>
                  </template>
                </template>
              </div>
            </div>
          </BaseExpandDiv>
        </div>
        <div v-if="showStats && !showingLastest" class="BaseFilterDialog_ColumnHeaders">
          <div class="Main_SearchItemImg" style="background-color: transparent; height: 1px;"></div>
          <div class="Main_SearchItemLeft"></div>
          <div v-if="sortModelSpecial" class="Main_SearchItemColumn BaseFilterDialog_ColumnHeader Main_SearchItemValue_Special">
            <span class="BaseFilterDialog_ColumnHeaderTxt">Score</span>
          </div>
          <div
            v-for="column in columns"
            :class="`Main_SearchItemValue_${column.type} ${sortModel === column.type ? 'Main_SearchItemColumnActive' : ''}`"
            class="Main_SearchItemColumn BaseFilterDialog_ColumnHeader"
            @click="sortClick(column.type)">
            <span class="BaseFilterDialog_ColumnHeaderTxt">{{ column.nick }}</span>
          </div>
        </div>
        <template v-for="(item, index) in searchResult">
          <button
            v-if="index < searchMax || showAllFilter"
            :style="{ '--color': Vue.all_carsObj[item.rid].color }"
            :class="{
              Main_SearchItemAdded: added === item.s_id,
              Main_SearchItemMarked: markedList.includes(item.rid)
            }"
            class="Main_SearchItem BaseBestTune_HoverAction"
            @click="added === item.s_id ? '' : addCar(index, $event, item)">
            <div v-if="!showAllFilter" class="Main_SearchItemImg">
              <img :src="Vue.all_carsObj[item.rid].photo" :key="item.rid" loading="lazy" class="MainGallery_Img" alt="">
              <div v-if="item.tune" class="Main_SearchItemImgRq">{{ Vue.all_carsObj[item.rid].rq }}</div>
            </div>
            <div v-else class="Main_ImgPlaceholder"></div>

            <!-- <div v-if="item.tune" class="Main_SearchItemLeft">{{ item.tune }}</div> -->
            <div v-if="item.tune" class="Main_SearchItemLeft">
              <BaseBestTune :tune="item.tune" />
            </div>
            <div v-else class="Main_SearchItemLeft">{{ Vue.all_carsObj[item.rid].class }}{{ Vue.all_carsObj[item.rid].rq }}</div>

            <div v-if="!showingLastest && sortModel && sortModel !== 'rq' && sortModel !== 'name' && (!showStats || sortModelSpecial)" :class="`Main_SearchItemValue_${sortModel} ${sortModelSpecial ? 'Main_SearchItemValue_Special' : ''}`" class="Main_SearchItemValue">
              <template v-if="sortModel === 'acel' && typeof Vue.all_carsObj[item.rid][sortModel] === 'number'">{{ Vue.all_carsObj[item.rid][sortModel].toFixed(1) }}</template>
              <template v-else-if="sortModel === 'mra' && typeof Vue.all_carsObj[item.rid][sortModel] === 'number'">{{ Vue.all_carsObj[item.rid][sortModel].toFixed(2) }}</template>
              <template v-else-if="sortModelSpecial">{{ item[sortModel] }}</template>
              <template v-else-if="sortModel === 'rScore'">{{ Vue.all_carsObj[item.rid].R_Medals_score }}</template>
              <template v-else>{{ Vue.all_carsObj[item.rid][sortModel] }}</template>
            </div>
            <div v-if="!showStats || showingLastest" class="Main_SearchItemRight">
              <span v-html="item.locatedName || Vue.all_carsObj[item.rid].name" class="Main_SearchItemName" /><i v-if="Vue.all_carsObj[item.rid].prize" class="ticon-trophy Main_SearchTrophy" aria-hidden="true"/><span v-if="item.user" class="Main_SearchResultUser"><span :class="`Main_UserT${Vue.utils.highlightsUsers[item.user]}`">{{ item.user }}</span></span><span v-else-if="Vue.all_carsObj[item.rid].mra && sortModel !== 'mra'" class="Main_SearchItemYear">{{ Vue.all_carsObj[item.rid].mra }}</span>
            </div>
            <template v-else>
              <div
                v-for="column in columns"
                :class="`Main_SearchItemValue_${column.type} ${sortModel === column.type ? 'Main_SearchItemColumnActive' : ''}  Main_SearchItemMedal_${Vue.all_carsObj[item.rid][column.type+'_']}`"
                class="Main_SearchItemColumn">{{ typeof Vue.all_carsObj[item.rid][column.type] === 'number' ? Vue.all_carsObj[item.rid][column.type].toFixed(column.fixed) : (Vue.all_carsObj[item.rid][column.type] || "~") }}</div>
            </template>
          </button>
        </template>
        <div v-if="!showAllFilter">
          <button
            v-if="searchResult && searchResult.length > searchMax"
            class="D_Button D_ButtonDark D_ButtonDark2 Main_SearchMore"
            @click="searchMax = searchMax + 61">{{ $t("m_showMore") }}</button>
        </div>
      </div>
      <div v-else-if="alreadySearched" class="Main_SearchEmpty BaseFilterDialog_Mid">
        <i class="ticon-search_big Main_SearchEmptyAddIcon" aria-hidden="true"/>
        <div class="Main_SearchEmptyText">{{ $t("m_nothingFound") }}</div>
      </div>
      <div v-else class="Main_SearchEmpty BaseFilterDialog_Mid BaseFilterDialog_Mid">
        <i class="ticon-line Main_SearchEmptyAddIcon" aria-hidden="true"/>
      </div>
    </div>
  </BaseDialog>
</template>

<script>
import BaseDialog from './BaseDialog.vue'
import BaseChip from './BaseChip.vue'
import BaseDualSlider from './BaseDualSlider.vue'
import BaseFlag from './BaseFlag.vue'
import BaseContentLoader from './BaseContentLoader.vue'
import BaseGalleryItem from './BaseGalleryItem.vue'
import BaseExpandDiv from './BaseExpandDiv.vue'
import BaseCheckBox from './BaseCheckBox.vue'
import BaseButtonTouch from './BaseButtonTouch.vue'
import BaseSwitch from './BaseSwitch.vue'
import BaseBestTune from './BaseBestTune.vue'
import BaseGameTag from './BaseGameTag.vue' //css
import custom_tags from '../database/custom_tags.json'
import { tdrStore } from '@/tdrStore.js';
import { debug } from 'logrocket'

var id = 0;

export default {
  name: 'BaseFilterDialog',
  components: {
    BaseDialog,
    BaseChip,
    BaseDualSlider,
    BaseFlag,
    BaseContentLoader,
    BaseGalleryItem,
    BaseExpandDiv,
    BaseCheckBox,
    BaseButtonTouch,
    BaseSwitch,
    BaseBestTune,
    BaseMonoSlider: () => import('@/components/BaseMonoSlider.vue')
  },
  model: {
    prop: 'active',
    event: 'close'
  },
  props: {
    active: {
      type: [Boolean, String],
      default: false
    },
    config: {
      type: Object,
      default() {
        return {}
      }
    },
    // all_cars: {
    //   type: Array,
    //   default() {
    //     return []
    //   }
    // },
    raceFilter: {
      type: Object,
      default() {
        return {}
      }
    },
    markedList: {
      type: Array,
      default() {
        return []
      }
    },
    raceFilter2: {
      type: [Object, Boolean],
      default: false
    },
    raceFilter3: {
      type: [Object, Boolean],
      default: false
    },
    useWhatFilter: {
      type: Number,
      default: 0
    },
    cgAddingOppoCar: {
      type: Boolean,
      default: false
    },
    cgAddingYouCar: {
      type: Boolean,
      default: false
    },
    filterOnly: {
      type: Boolean,
      default: false
    },
    libraryApprove: {
      type: Boolean,
      default: false
    },
    sortEnabled: {
      type: Boolean,
      default: true
    },
    enableCounters: {
      type: Boolean,
      default: false
    },
    requirementFilter: {
      type: Boolean,
      default: false
    },
    keepMemory: {
      type: Boolean,
      default: false
    },
    forceNonPrize: {
      type: Boolean,
      default: false
    },
    isApp: {
      type: Boolean,
      default: false
    },
    type: {
      type: String,
      default: "compare"
    },
    initialFilterString: {
      type: String,
      default: null
    },
    initialFilterString2: {
      type: String,
      default: null
    },
    initialFilterString3: {
      type: String,
      default: null
    },
    ridsMutationName: {
      type: String,
      default: "FILTER_EMIT_RIDS"
    },
    importFilterName: {
      type: String,
      default: "FILTER_IMPORT"
    },
    refName: {
      type: String,
      default: "FILTER_REF"
    }
  },
  data() {
    return {
      Vue: Vue,
      T_S: tdrStore(),
      id: 0,
      today: new Date(),
      msPerDay: 1000 * 60 * 60 * 24,
      loading: false,
      loadingShowMore: false,
      firstTimeOpen: true,
      searchInput: '',
      isFiltering: false,
      debounceFilter: null,
      debounceCounter: null,
      searchMax: 60,
      showAllFilter: false,
      searchResult: [],
      searchResultLength: null,
      // searchFocus: false,
      secretYear: false,
      secretYearList: [],
      secretSeatsList: [],
      user: null,
      unsubscribe: null,
      galleryList: [],
      galleryLastKey: undefined,
      showingLastest: false,
      alreadySearched: false,
      filterCount: 0,
      sortModel: null,
      sortModelSpecial: null,
      sortInverted: false,
      showMoreSort: false,
      factor: false,
      statsView: false,
      oldTagsExpanded: false,
      extraTunesExpanded: false,
      showCustomGarageFilterMode: false,
      garageMode: "normal",
      garageModes: ["normal", "showAllCopies", "hideAllCopies", "ownedCounter", "5fuseCounter", "notOwned"],
      garageModeQty: 1,
      added: null,
      addedTimeout: null,
      garageCarFuseList: ["engine", "weight", "chassis"],
      counters: {},
      countersDefault: null,
      rScorePreparing: null,
      countersBetween: {
        rq: 0,
        year: 0,
        topSpeed: 0,
        acel: 0,
        hand: 0,
        mra: 0,
        weight: 0,
        seats: 0,
        hill: 0,
        ola: 0,
      },
      counterKeys: ["classes", "tyres", "drives", "clearances", "countrys", "prizes", "bodyTypes", "fuel", "engine", "brake", "tags", "brands"],
      showFilterInstance: false,
      instance: 1,
      filterInstances: [1, 2],
      multi: false,
      multiPage: 1,
      multiPages: [1, 2, 3],
      sortList: [
        "topSpeed",
        "acel",
        "hand",
        "mra",
        "weight"
      ],
      sortListMore: [
        "rq",
        "year",
        "name",
        "seats",
        "ola",
        "hill",
        "rScore",
        ["mra", "acel"],
        ["mra", "acel", "topSpeed"],
        ["mra", "topSpeed"],
        ["hand", "acel"],
        ["hand", "weight"],
        ["hand", "weight", "acel"],
        ["hand", "mra", "acel"],
        ["hand", "ola"],
      ],
      columns: [
        { type: "topSpeed", fixed: 0, nick: "Speed" },
        { type: "acel", fixed: 1, nick: "0-60" },
        { type: "hand", fixed: 0, nick: "Hand" },
        { type: "mra", fixed: 2, nick: "MRA" },
        { type: "weight", fixed: 0, nick: "Weight" },
        { type: "year", fixed: 0, nick: "Year" },
      ],
      clearFilterObj: {},
      internalConfig: {},
      activeKeys: {},
      searchFilters: {
        yearStart: 1910,
        yearEnd: 2026,
        yearModel: [],
        year2Model: [],
        seats2Model: [],
        rqStart: 10,
        rqEnd: 120,
        rqModel: [],
        topSpeedStart: 25,
        topSpeedEnd: 375,
        topSpeedModel: [],
        acelStart: 1.4,
        acelEnd: 40,
        acelModel: [],
        handStart: 30,
        handEnd: 110,
        handModel: [],
        mraStart: 0,
        mraEnd: 160,
        mraModel: [],
        weightStart: 300,
        weightEnd: 7000,
        weightModel: [],
        seatsStart: 1,
        seatsEnd: 9,
        seatsModel: [],
        hillStart: 0,
        hillEnd: 60,
        hillModel: [],
        olaStart: 0,
        olaEnd: 100,
        olaModel: [],
        rScoreStart: 0,
        rScoreEnd: 4000,
        rScoreModel: [],
        tunes: ["332", "323", "233", "111", "000", "Best"],
        tunesModel: [],
        classes: ["F","E","D","C","B","A","S"],
        classesColors: ["#878787","#76F273","#1CCCFF","#FFF62B","#FF3538","#8C5CFF","#FFAF17"],
        classesModel: [],
        tyres: ["Performance", "Standard", "All-surface", "Off-road", "Slick"],
        tyresModel: [],
        drives: ["FWD", "RWD", "4WD"],
        drivesModel: [],
        clearances: ["Low", "Mid", "High"],
        clearancesModel: [],
        countrys: ["DE", "US", "GB", "JP", "IT", "FR", "AU", "SE", "KR", "CZ", "CN", "BR", "NL", "MY", "IN", "AT", "DK", "ZA", "MX", "HR", "AR", "AE", "NZ", "CH", "DZ"],
        countrysModel: [],
        prizes: ["Prize Cars", "Non-Prize Cars", "Released Cars", "Unreleased Cars"],
        prizesModel: [],

        garageThings: ["Can be upgraded", "Can be fused"],
        garageThingsRT: ["Locked", "Unlocked", "Upgraded", "Fused", "Fusing", "Servicing", "Full", "Not full", "Unique", "Can be upgraded", "Can be fused", "Counter owned", "Counter 5+ fuse", "No one full", "No one 5+ fuses", "Not every full", "Duplicate", "Legacy Up", "Legacy Down", "5+ fuses", "4- fuses", "E. can upgraded", "Triplicate", "Quadriplicate+"],
        garageThingsModel: [],

        upgradesStart: 0,
        upgradesEnd: 24,
        upgradesModel: [],

        fusesStart: 0,
        fusesEnd: 6,
        fusesModel: [],
        
        racesStart: 0,
        racesEnd: 20000,
        racesModel: [],

        winRateStart: 0,
        winRateEnd: 100,
        winRateModel: [],

        unitsStart: 1,
        unitsEnd: 9,
        unitsModel: [],

        daysStart: 0,
        daysEnd: 3500,
        daysModel: [],


        customTagsModel: [],
        bodyTypes: ["Convertible", "Coupe", "Estate", "Hatchback", "MPV", "Pickup", "Roadster", "Saloon", "SUV", "Van"],
        bodyTypesModel: [],
        fuel: ["Bioethanol", "Diesel", "Electric", "Hybrid", "Hydrogen", "Misc", "Petrol"],
        fuelModel: [],
        engine: ["Front", "Mid", "Mid-rear", "Mixed", "Rear"],
        engineModel: [],
        brake: ["A", "B", "C"],
        brakeModel: [],
        typesModel: [],
        tcsModel: [],
        absModel: [],
        approveModel: false,
        tags_challenge: [
          "50 Years of GTI",
          "5th Anniversary",
          "Around the World",
          "As Seen on YT",
          "Audi Sport Racing Legends",
          "Boss Rush Collection",
          "Call of the Wild",
          "Chariots of the Gods",
          "Christmas Collection",
          "Christmas Collection 22",
          "Coast to Coast",
          "Cutting Edge",
          "Desperados",
          "Electric Excellence",
          "Famous Tracks",
          "Filberto's Collection",
          "Filberto's Collection 2",
          "Gaz's Collection",
          "Gaz's Collection 2",
          "Gunter's Collection",
          "Halloween '26",
          "Harriet's Collection",
          "Heavy Metal",
          "Hugo's Collection",
          "Immortalised in Carbon",
          "In the Shadows",
          "In the Shadows 24",
          "Interstellar",
          "Legrand's Collection",
          "Lina's Collection",
          "Lina's Collection 2",
          "Lotus Grand Prix Legends",
          "Loves Me, Loves Me Not",
          "Marilyn's Collection",
          "Marilyn's Collection 2",
          "New Beginnings",
          "Nightmare Fuel",
          "Niklas' Collection",
          "Niklas' Collection 2",
          "Old Guard",
          "Photo Finish",
          "Racing Royalty",
          "Rest of the World",
          "Ride of the Valkyries",
          "Riders on the Storm",
          "Roads Most Travelled",
          "Sakura Festival",
          "Sara's Collection",
          "Silver Screen",
          "Sub-Zero",
          "Summer Games",
          "Summer Games 24",
          "Summer Games 25",
          "Summer Games 26",
          "Supercar",
          "TD 9th Anniversary",
          "Team Edwards",
          "Team Steel",
          "The Great Outdoors",
          "The Horror Show",
          "The Unicorns",
          "Touma's Collection",
          "Trading Paint",
          "Two Tone",
          "Winter Wonderland",
          "Ximena's Collection",
          "Ximena's Collection 2",
          "Year of the Dragon",
          "Year of the G.O.A.T",
          "Year of the Horsepower",
          "Year of the Ox",
          "Year of the Rabbit",
          "Year of the Rat",
          "Year of the Snake",
          "Year of the Tiger",
        ],
        tags_expansion: [
          "Arte Della Corsa",
          "Detroit Motor City",
          "Midnight Racers",
          "Rogue Agents",
          "Ministry of Racing",
          "Crown Pursuit",
          "Autobahn Icons",
          "German Powerhaus",
          "French Riviera",
          "Asia-Pacific Revival",
          "European Grand Tour",
          "American Overdrive",
          "European New Wave",
          "Asia-Pacific Grand Prix",
          "Pacific Coast Highway",
          "Learn the Savannah Way",
          "Loch to Loch",
          "Amalfi Coast Cruising",
          "Enter the Black Forest",
          "World Expo",
          "Japan Pro Tour",
          "American Frontier",
          "European Revolution",
          "Great Exhibition",
          "Italian Renaissance",
          "German Renaissance",
          "French Renaissance",
          "American Dream",
          "Originals"
        ],
        tags_permanent: [
          "5000 Cars Special",
          "Concept",
          "Christmas Variants",
          "Drivers Choice",
          "Eco Friendly",
          "Halloween 2026 Variants",
          "Hot Hatch",
          "Hypercar",
          "Iconic Variant",
          "Innovative",
          "Lotus Variants",
          "Motorsport",
          "Muscle Car",
          "None",
          "Oddities",
          "Reclassified",
          "Road",
          "Sleeper",
          "Street Racer",
          "Style Icon",
          "Team Favourite",
          "Track",
          "Ultra Expensive",
          "Wild Ride",
        ],
        tags_color: [
          "Beige",
          "Black",
          "Blue",
          "Brown",
          "Gold",
          "Green",
          "Orange",
          "Pink",
          "Purple",
          "Red",
          "Silver/Grey",
          "Turquoise",
          "White",
          "Yellow"
        ],
        tags: [],
        tagsModel: [],
        tags2Model: [],
        tags3Model: [],
        brands: [
          "AC",
          "Acura",
          "Alfa Romeo",
          "Alpine",
          "AMC",
          "Apollo",
          "Arash",
          "Ariel",
          "Aston Martin",
          "Audi",
          "Austin",
          "BAC",
          "Bentley",
          "Bizzarrini",
          "BMW",
          "Brabham",
          "Bristol",
          "Bufori",
          "Bugatti",
          "Buick",
          "Cadillac",
          "Caterham",
          "Chevrolet",
          "Chrysler",
          "Citroen",
          "De Tomaso",
          "DMC",
          "Dodge",
          "Donkervoort",
          "Drako",
          "DS",
          "Eagle",
          "Fiat",
          "Ford",
          "Geo",
          "Ginetta",
          "Giocattolo",
          "GMC",
          "Hennessey",
          "Holden",
          "Honda",
          "Hudson",
          "Hummer",
          "Hyundai",
          "Infiniti",
          "Jaguar",
          "Koenigsegg",
          "KTM",
          "Lamborghini",
          "Lancia",
          "Land Rover",
          "Lincoln",
          "Lotus",
          "Maserati",
          "Matra",
          "Mazda",
          "McLaren",
          "McMurtry",
          "Mercedes-Benz",
          "Mercury",
          "MG",
          "Mini",
          "Mitsubishi",
          "Mitsuoka",
          "Morgan",
          "Morris",
          "Nissan",
          "Oldsmobile",
          "Pagani",
          "Peugeot",
          "Pininfarina",
          "Plymouth",
          "Pontiac",
          "Porsche",
          "Radford",
          "Radical",
          "RAESR",
          "RAM",
          "Renault",
          "Rezvani",
          "Rimac",
          "Rover",
          "RUF",
          "Saleen",
          "Saturn",
          "SCG",
          "Skoda",
          "Smart",
          "Spyker",
          "Subaru",
          "Suzuki",
          "Talbot",
          "TVR",
          "Ultima",
          "Vauxhall",
          "Volkswagen",
          "Volvo",
          "W Motors",
          "Zenos",
          "Zenvo"
        ],
        brandsModel: [],
      },
      libraryTypes: [
        "Best of",
        "Event",
        "Other"
      ],
      roadTrip: ["Amalfi Coast Cruising","Enter the Black Forest","Learn the Savannah Way","Loch to Loch","Pacific Coast Highway","World Expo"],
      custom_tags,
      showSecret: false,
      secretInitialized: false,
      memoryFilter: null,
      dicio: { Citroen: 'Citroën', Skoda: 'Škoda', "Mercedes-Benz": "Mercedes" },
      useMyGarage: false
    }
  },
  watch: {
    active: function() {
      if (this.active) {
        // My garage changed with this picker: the list again, not the one kept in memory
        if (this.syncMyGarage()) this.memoryFilter = null;
        this.openDialogSearch();
        if (this.filterOnly) {
          window.addEventListener('keyup', this.handleKeyUp);
        }
      } else {
        this.showSecret = false;
        window.removeEventListener('keyup', this.handleKeyUp);
      }
    }
  },
  created() {
    // if (this.enableCounters) {
    //   this.$watch('searchFilters', this.calcCounters, { immediate: false, deep: true });
    // }
  },
  beforeMount() {
    this.clearFilter();
    id++;
    this.id = id;
    console.log("BaseDialog loaded id", this.id);

    let statsView = window.localStorage.getItem("statsView");
    if (statsView) {
      statsView = JSON.parse(statsView);
      this.statsView = statsView;
    }

    if (this.config.garageSwitch) {
      let useMyGarage = window.localStorage.getItem("useMyGarage");
      if (useMyGarage) {
        useMyGarage = JSON.parse(useMyGarage);
        this.useMyGarage = useMyGarage;
      }
    }

    this.searchFilters.tags = [];
    this.searchFilters.tags_challenge.map(x => this.searchFilters.tags.push(x));
    this.searchFilters.tags_expansion.map(x => this.searchFilters.tags.push(x));
    this.searchFilters.tags_permanent.map(x => this.searchFilters.tags.push(x));
    this.searchFilters.tags_color.map(x => this.searchFilters.tags.push(x));
    
  },
  mounted() {
    let vm = this;
    this.debounceFilter = Vue.debounce(this.changeFilterViaText, 500);
    this.debounceCounter = Vue.debounce(this.calcCounters, 300);
    this.user = this.$store.state.user;

    if (this.enableCounters) {
      this.createCounters();
      this.watchCounters();
    }
    if (this.isApp) {
      this.$watch('enableCounters', () => {
        if (this.enableCounters === true && Object.keys(this.counters).length === 0) {
          this.createCounters();
          this.watchCounters();
        }
      }, { immediate: false, deep: false });
    }

    if (this.libraryApprove) {
      this.searchFilters["approveModel"] = true;
    }

    if (this.forceNonPrize) {
      this.searchFilters.prizesModel = ["Non-Prize Cars"];
    }

    if (this.$listeners && this.$listeners.getApplyFilterFunc) {
      this.$emit("getApplyFilterFunc", this.applyFilter);
      return;
    }


    vm.unsubscribe = vm.$store.subscribe(mutation => {

      if (mutation.type == "CHANGE_USER") {
        vm.user = mutation.payload.user;
      }

      if (mutation.type == "LOGOUT") {
        vm.user = null;
      }

      if (mutation.type == "REFRESH_LIBRARY") {
        vm.changeFilterT();
      }

      if (mutation.type == "LIBRARY_NEW_DIALOG") {
        vm.firstTimeOpen = true;
      }

      if (mutation.type == vm.ridsMutationName) {
        if (vm.type === 'event') {
          this.cgResetFilterForAdd();
          this.applyFilter();
          return;
        }
        if (vm.type === 'cg') {
          vm.cgResetFilterForAdd();
        }
        if (mutation.payload.removePrizes) {
          this.searchFilters.prizesModel = ["Non-Prize Cars"];
        }
        let rqMax = mutation.payload.rqMax || 130;
        let rqMin = mutation.payload.rqMin || 10;
        let total = mutation.payload.total || 15000;
        let listOfRids = [];

        Vue.all_carsArr.map((x, ix) => {
          if (x.rq > rqMax || x.rq < rqMin) return;
          if (vm.checkMatchFilter(x) && listOfRids.length < total) {
            listOfRids.push({ rid: x.rid, rq: x.rq });
          }
        })
        vm.$emit("listRids", listOfRids);
      }

      if (mutation.type == vm.importFilterName) {
        vm.importFilter(mutation.payload.filter);
      }

      if (mutation.type == vm.refName) {
        this.$store.commit(mutation.payload.returnName, {
          returnRef: this
        });
      }

    })
  },
  beforeDestroy() {
    window.removeEventListener('keyup', this.handleKeyUp);
    this.unsubscribe();
  },
  computed: {
    customTagsList() {
      return Object.keys(this.custom_tags);
    },
    showStats() {
      return this.statsView && this.sortEnabled;
    },
    tagsModel: {
      get: function() {
        if (this.multiPage === 1) {
          return this.searchFilters.tagsModel;
        }
        if (this.multiPage === 2) {
          return this.searchFilters.tags2Model;
        }
        if (this.multiPage === 3) {
          return this.searchFilters.tags3Model;
        }
      },
      set: function(newValue) {
        if (this.multiPage === 1) {
          this.searchFilters.tagsModel = newValue;
        }
        if (this.multiPage === 2) {
          this.searchFilters.tags2Model = newValue;
        }
        if (this.multiPage === 3) {
          this.searchFilters.tags3Model = newValue;
        }
      }
    },
    raceFilterResolved: {
      get: function() {
        if (this.useWhatFilter === 0) {
          return this.raceFilter;
        }
        if (this.useWhatFilter === 1) {
          return this.raceFilter2;
        }
        if (this.useWhatFilter === 2) {
          return this.raceFilter3;
        }
      },
      set: function(newValue) {

      }
    },
    hasFilter2() {
      return this.filterOnly && this.raceFilter2;
    },
    hasFilter3() {
      return this.filterOnly && this.raceFilter3;
    },
    initialFilterStringResolved() {
      if (this.useWhatFilter === 0) {
        return this.initialFilterString;
      }
      if (this.useWhatFilter === 1) {
        return this.initialFilterString2;
      }
      if (this.useWhatFilter === 2) {
        return this.initialFilterString3;
      }
    },
    isGarageReady() {
      return this.config.garageSwitch && this.T_S._user && this.T_S._user.hasGarage && this.useMyGarage;
    },
    // the garage filters (upgrades, fuses... and the garage filter modes) apply: a garage page (config.garage),
    // or My garage on in a dialog with the switch
    garageFiltersOn() {
      return !!(this.config.garage || this.isGarageReady);
    },
    garageCounterMode() {
      return this.garageMode === "ownedCounter" || this.garageMode === "5fuseCounter";
    }
  },
  methods: {
    openDialogSearch() {
      if (this.type === 'cg' || this.type === 'event' || this.type === 'carPicker') {
        if (this.keepMemory && this.memoryFilter === JSON.stringify(this.raceFilter)) {
          // nothing
          this.focus();
          return;
        } else {
          if (this.keepMemory) this.memoryFilter = JSON.stringify(this.raceFilter);
          this.cgResetFilterForAdd();
        }
      }
      if (this.firstTimeOpen && this.type === 'compare') {
        this.changeFilter();
      }
      if (this.firstTimeOpen && this.type === 'library') {
        this.changeFilterT();
      }
      this.firstTimeOpen = false;

      this.isFiltering = false;
      this.searchInput = '';
      this.focus();
    },
    focus() {
      if (!this.filterOnly) {
        setTimeout(() => {
          try {
            document.querySelector(`#SearchInput${this.id}`).focus();
            document.querySelector(`#SearchInput${this.id}`).select();
          } catch (error) {}
        }, 10);
      }
      setTimeout(() => {
        document.querySelectorAll(".Main_SearchMid").forEach(x => {x.scrollTo({ top: 0 })});
      }, 10);
    },
    closeDialogSearch() {
      this.cgAddingYouCar = false;
      this.cgAddingOppoCar = false;
    },
    searchInputFunc(e) {
      this.debounceFilter();
    },
    openFilter() {
      this.isFiltering = !this.isFiltering;
      document.querySelectorAll(".Main_SearchMid").forEach(x => {x.scrollTo({ top: 0 })});
      if (this.useMyGarage && this.T_S._user && this.T_S._user.hasGarage && !Vue.garageObj.loaded) {
        this.loadMyGarage();
      }
      this.calcCounters();
    },
    applyFilter() {
      if (this.filterOnly) {
        this.changeFilter();

        let clearFilterInitial;
        if (this.initialFilterStringResolved) clearFilterInitial = this.resolveFilterCount(JSON.parse(this.initialFilterStringResolved));
        if (JSON.stringify(clearFilterInitial, Object.keys(clearFilterInitial || []).sort()) !== JSON.stringify(this.clearFilterObj, Object.keys(this.clearFilterObj || []).sort())) {
          this.$emit("clearFilterUpdate", this.insertKeyModel(this.clearFilterObj));
        } else {
          this.$emit("clearFilterUpdate", null);  
        }

        this.$emit("filterUpdate", this.searchFilters);
      } else if (this.type === 'compare' || this.type === 'library' || this.type === 'carPicker' || this.cgAddingYouCar || this.cgAddingOppoCar) {
        this.isFiltering = false;
        this.changeFilter();
        document.querySelectorAll(".Main_SearchMid").forEach(x => {x.scrollTo({ top: 0 })});
      } else {
        // configuring requirements
        this.searchActive = false;
        this.cgAddingYouCar = false;
        this.cgAddingOppoCar = false;

        if (JSON.stringify(this.raceFilter) !== this.cgRoundFilterString) {
          this.$emit('cgRoundFilterToSave', JSON.parse(JSON.stringify(this.raceFilter)));
        } else {
          this.$emit('cgRoundFilterToSave', null);
        }

        setTimeout(() => {
          this.isFiltering = false;
        }, 99);
      }
    },
    changeFilterViaText() {
      this.changeFilter();
    },
    changeFilter() {
      if (this.type === 'library') {
        this.changeFilterT();
        return;
      }
      let vm = this;

      // console.log("changeFilter");
      // this.searchLoading = false;
      let result = [];
      let bestTopSpeed = [];
      let bestAccel = [];
      let bestHand = [];
      let bestMra = [];
      let bestWeight = [];
      // let searchStr = this.searchInput.toLowerCase().replace(/  +/g, ' ').split(" ");
      let searchStr = this.searchInput.trim().toLowerCase().replace(/  +/g, ' ').normalize('NFD').replace(/\p{Diacritic}/gu, "");
      let strIndex = -1;
      let currId = 0;
      let tryFind;
      let foundExact = false;
      let sortString = this.sortModel ? this.sortModel.toString() : '';
      this.clearFilterObj = this.resolveFilterCount();
      this.resetCounters();


      // if (this.type === 'cg' && this.cgAddingYouCar) {
      //   vm.internalConfig = {};
      //   Object.keys(this.clearFilterObj).forEach(key => {
      //     vm.internalConfig[key] = false;
      //   })
      // }
      // nothing typed or filtered (the first time and when cleared): the default list, every car. With My garage
      // on, the garage cars instead, built below
      let garageList = this.garageListOn();
      if (!this.filterOnly && !garageList && searchStr === "" && this.filterCount === 0 && (!this.isFiltering || !this.enableCounters) && !this.sortModel) {
        this.searchMax = 60;
        this.searchResult = Vue.all_carsArr;
        this.searchResultLength = Vue.all_carsArr.length;
        this.searchLoading = false;
        this.showingLastest = false;
        this.alreadySearched = false;
        this.showAllFilter = false;
        return [];
      }

      if (this.filterOnly && !this.enableCounters) {
        return [];
      }

      
      if (this.useMyGarage && this.T_S._user && this.T_S._user.hasGarage && !Vue.garageObj.loaded) {
        this.loadMyGarage();
        return;
      }

      // resolved once, checkMatchFilter would rebuild it for every single car
      let filterContext = this.resolveFilterContext();

      // search and/or filter
      Vue.all_carsArr.map((x, ix) => {

        if (foundExact) return;
        // if (sortString.includes("mra") && !x.mra) return;
        // if (sortString.includes("acel") && !x.acel) return;
        if (x.rid === this.searchInput) {
          result = [];
          foundExact = true;
        }

        let shouldPush = foundExact;
        if (searchStr && searchStr !== "") {
          strIndex = x.name.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, "").indexOf(searchStr);
        } else {
          strIndex = -2;
        }

        // "" matched everything / null is out / "classes" failed only that counter group
        let failedGroup = null;

        if (strIndex > -1 || strIndex === -2) {
          failedGroup = this.matchFilterFail(x, undefined, undefined, this.enableCounters, filterContext);
          if (failedGroup === "") {
            shouldPush = true;
          }
        }

        if (searchStr === "nomra") {
          if (x.mra === null && x.topSpeed > 100) {
            if (this.checkMatchFilter(x)) {
              shouldPush = true;
            }
          }
        }

        if (searchStr === "nobrake") {
          // if (x.brake === null && x.topSpeed > 95) {
          if (x.brake === null) {
            if (this.checkMatchFilter(x)) {
              shouldPush = true;
            }
          }
        }

        // the garage filter mode chips count what every mode would list, for the cars that pass the other filters
        if (this.enableCounters && shouldPush && this.garageFiltersOn && Vue.garageObj.loaded) {
          this.garageModesToCounters(x, filterContext);
        }

        // "Not owned" (My garage on) works as without the garage
        let garageNotOwned = this.garageFiltersOn && this.garageMode === "notOwned";
        if (this.useMyGarage && Vue.garageObj.loaded && !garageNotOwned) {
          if (!Vue.garageByRid[x.rid]) {
            shouldPush = false;
            failedGroup = null;
          }
        }
        if (this.garageFiltersOn && Vue.garageObj.loaded && !this.garageModeKeepsCar(x)) {
          shouldPush = false;
          failedGroup = null;
        }
        // My garage on: the copies that pass the garage filters (upgrades, fuses... and the counter modes), the
        // list shows their tunes. No copy passing, the car is out
        let garageCopies = null;
        if (this.useMyGarage && Vue.garageObj.loaded && !garageNotOwned && Vue.garageByRid[x.rid] && (shouldPush || failedGroup !== null)) {
          garageCopies = Vue.garageByRid[x.rid].filter(hCar => {
            return this.garageCopyPasses(filterContext, hCar) && (!this.garageCounterMode || this.garageCopyCounts(filterContext, hCar));
          });
          if (garageCopies.length === 0) {
            shouldPush = false;
            failedGroup = null;
          }
        }

        if (shouldPush) failedGroup = "";

        // a car that only failed ONE group still feeds that group's counters, so the
        // chips of a same group never hide each other, every other filter still applies
        if (this.enableCounters && failedGroup !== null) {
          this.carStatsToCounters(x, failedGroup || null);
        }

        if (shouldPush) {

          let prePush = { rid: x.rid, s_id: currId++ };
          
          if (strIndex > -1) {
            prePush.locatedName = x.name.substr(0, strIndex)+'<b>'+x.name.substr(strIndex, searchStr.length)+'</b>'+x.name.substr(strIndex + searchStr.length);
            prePush.locatedIndex = strIndex;
            if (x.name[strIndex - 1] === ' ') {
              prePush.locatedPlus = true;
            }
          } else {
            prePush.locatedName = x.name;
          }

          bestTopSpeed.push(x.topSpeed);
          bestHand.push(x.hand);
          bestWeight.push(x.weight);
          if (x.acel) bestAccel.push(x.acel);
          if (x.mra) bestMra.push(x.mra);

          if (this.useMyGarage && Vue.garageObj.loaded && !garageNotOwned) {
            // create a new copy for every unique tune of the car
            // if custom tune, check possibility or add without tune
            // if (x.rid === "Skoda_966_Supersport_1953") debugger;
            let tunes = this.garageTunes(garageCopies || Vue.garageByRid[x.rid]);
            tunes.sort().reverse();
            tunes.map(tune => {
              let pushObj = JSON.parse(JSON.stringify(prePush));
              pushObj.tune = tune;
              pushObj.s_id = currId++;
              result.push(pushObj);
            })

          } else {
            // NO GARAGE
            result.push(prePush);
          }


        }


      })

      this.searchResultLength = result.length;

      bestTopSpeed.sort((a, b) => b - a);
      bestHand.sort((a, b) => b - a);
      bestWeight.sort((a, b) => a - b);
      bestAccel.sort((a, b) => a - b);
      bestMra.sort((a, b) => b - a);

      bestTopSpeed = [...new Set(bestTopSpeed)];
      bestHand = [...new Set(bestHand)];
      bestWeight = [...new Set(bestWeight)];
      bestAccel = [...new Set(bestAccel)];
      bestMra = [...new Set(bestMra)];

      bestTopSpeed = bestTopSpeed.splice(0, 3);
      bestHand = bestHand.splice(0, 3);
      bestWeight = bestWeight.splice(0, 3);
      bestAccel = bestAccel.splice(0, 3);
      bestMra = bestMra.splice(0, 3);

      // class and photo
      result.map(x => {
        x.topSpeed_ = bestTopSpeed.indexOf(x.topSpeed);
        x.hand_ = bestHand.indexOf(x.hand);
        x.weight_ = bestWeight.indexOf(x.weight);
        x.acel_ = bestAccel.indexOf(x.acel);
        x.mra_ = bestMra.indexOf(x.mra);

        // Vue.set(x, "class", Vue.resolveClass(x.rq, x.class, "letter"));
        // Vue.set(x, "classColor", Vue.resolveClass(x.rq, x.class, "color"));    
        // try {
        //   Vue.set(x, "ridPhoto", '');
        //   setTimeout(() => {
        //     Vue.set(x, "ridPhoto", Vue.carPhoto(x));
        //   }, 1);
        // } catch (error) {
        //   Vue.set(x, "ridPhoto", '');
        // }    
      })

      let kSort = this.sortModel;
      if (kSort === "rScore") kSort = "R_Medals_score"; // the car value of the rScore sort
      let reversed = this.sortInverted;
      // inteligent sort (default)
      if (searchStr && searchStr !== "" && kSort === null) {
        result.sort(function(a, b) {
          if (a.locatedPlus && !b.locatedPlus) return -1;
          if (b.locatedPlus && !a.locatedPlus) return 1;
          return a.locatedIndex - b.locatedIndex;
        });
      }
      // sort alphabetical
      if (!searchStr && kSort === null) {
        result.sort(function(a, b) {
          if (Vue.all_carsObj[a.rid].rq === Vue.all_carsObj[b.rid].rq) {
            return Vue.all_carsObj[a.rid].name.localeCompare(Vue.all_carsObj[b.rid].name);
          } else {
            return Vue.all_carsObj[b.rid].rq - Vue.all_carsObj[a.rid].rq;
          }
        });
      }
      // sort
      if (kSort) {
        let plus = 1;
        let minus = -1;
        if (kSort === "acel") {
          reversed = !reversed;
        }
        if (reversed) {
          let temp = plus;
          plus = minus;
          minus = temp;
        }
        if (this.sortModelSpecial) {
          result.map(car => {
            let newValue = 0;
            this.sortModelSpecial.map((item, xItem) => {
              let reducedValue = Vue.all_carsObj[car.rid][item] || 0;

              if (kSort === 'mra_acel'){
                if (item === "mra") reducedValue = Math.pow(reducedValue, 0.6) / 2;
                if (item === "acel") reducedValue = reducedValue / 25;
              }
              if (kSort === 'mra_acel_topSpeed'){
                if (item === "acel") reducedValue = reducedValue / 1;
                if (item === "topSpeed") reducedValue = reducedValue / 50;
              }
              if (kSort === 'mra_topSpeed'){
                if (item === "topSpeed") reducedValue = Math.pow(reducedValue, 2) / 20000;
              }
              if (kSort === 'hand_acel') {
                if (item === "hand") reducedValue = Math.pow(reducedValue, 3) / 100;
                if (item === "acel") reducedValue = reducedValue * 10;
              }
              if (kSort === 'hand_weight') {
                if (item === "hand") reducedValue = Math.pow(reducedValue, 3) / 100;
                if (item === "weight") reducedValue = Math.pow(reducedValue - 200, 0.4) * 3;
              }
              if (kSort === 'hand_weight_acel') {
                if (item === "hand") reducedValue = Math.pow(reducedValue, 3) / 10;
                if (item === "acel") reducedValue = reducedValue * 5;
                if (item === "weight") reducedValue = Math.pow(reducedValue - 200, 0.4);
              }
              if (kSort === 'hand_mra_acel') {
                if (item === "hand") reducedValue = Math.pow(reducedValue, 3) / 90000;
                if (item === "mra") reducedValue = Math.pow(reducedValue, 2) / 9000;
                if (item === "acel") reducedValue = reducedValue / 90;
              }
              if (kSort === 'hand_ola') {
                if (item === "hand") reducedValue = Math.pow(reducedValue, 3) / 5000;
                if (item === "ola") {
                  if (Vue.all_carsObj[car.rid].topSpeed < 101) reducedValue = 0;
                  else if (!Vue.all_carsObj[car.rid].mra) reducedValue = 0;
                  else reducedValue = (Math.pow(Vue.all_carsObj[car.rid].topSpeed - 100, 0.4) * 10) / (Vue.all_carsObj[car.rid].mra || 10000);
                }
              }

              if (xItem === 0) {
                newValue = reducedValue;
              } else {
                if (item === "acel" || item === "weight") {
                  newValue = newValue / (reducedValue || 10000);
                } else {
                  newValue = newValue * reducedValue;
                }
              }
            })
            if (isNaN(newValue)) {
              newValue = 0;
            }
            if (kSort === 'mra_acel') {
              newValue = newValue * 4;
            }
            if (kSort === 'mra_acel_topSpeed') {
              newValue = newValue * 2;
            }
            // if (kSort === 'mra_topSpeed') {
            //   newValue = newValue / 2;
            // }
            if (kSort === 'hand_weight_acel') {
              newValue = newValue * 0.6;
            }
            car[kSort] = Math.round(newValue);
          })
        }

        let sortSpec = this.sortModelSpecial;
        result.sort(function(a, b) {
          if (kSort === "name") {
            if (reversed) {
              return Vue.all_carsObj[b.rid].name.localeCompare(Vue.all_carsObj[a.rid].name);
            } else {
              return Vue.all_carsObj[a.rid].name.localeCompare(Vue.all_carsObj[b.rid].name);
            }
          } else {
            if (sortSpec) {
              if (reversed) {
                if (a[kSort] && !b[kSort]) return plus;
                if (b[kSort] && !a[kSort]) return minus;
                return a[kSort] - b[kSort];
              } else {
                if (b[kSort] && !a[kSort]) return plus;
                if (a[kSort] && !b[kSort]) return minus;
                return b[kSort] - a[kSort];
              }
            } else {
              if (reversed) {
                if (Vue.all_carsObj[a.rid][kSort] && !Vue.all_carsObj[b.rid][kSort]) return plus;
                if (Vue.all_carsObj[b.rid][kSort] && !Vue.all_carsObj[a.rid][kSort]) return minus;
                return Vue.all_carsObj[a.rid][kSort] - Vue.all_carsObj[b.rid][kSort];
              } else {
                if (Vue.all_carsObj[b.rid][kSort] && !Vue.all_carsObj[a.rid][kSort]) return plus;
                if (Vue.all_carsObj[a.rid][kSort] && !Vue.all_carsObj[b.rid][kSort]) return minus;
                return Vue.all_carsObj[b.rid][kSort] - Vue.all_carsObj[a.rid][kSort];
              }
            }
          }
        });
        // result.map(car => {
        //   if (car[kSort] === 0) car[kSort] = "~";
        // })
      }

      this.searchMax = 60;

      this.searchResult = result;
      this.searchLoading = false;
      this.showingLastest = false;
      this.alreadySearched = true;
      this.showAllFilter = false;

    },
    changeFilterT(lastKey = false) {
      let vm = this;
      if (!lastKey) this.loading = true;
      else this.loadingShowMore = true;
      let searchStr = this.searchInput.trim().toLowerCase().replace(/  +/g, ' ').normalize('NFD').replace(/\p{Diacritic}/gu, "");
      let clearFilters = this.resolveFilterCount();
      

      let params = {
        input: searchStr
      };
      Object.keys( clearFilters ).forEach( key => {
        if (key === "rq" || key === "year") {
          params[`min${key}`] = clearFilters[key][0];
          params[`max${key}`] = clearFilters[key][1];
        } else if (key === "classes") {
          params["class"] = clearFilters[key];
        } else if (key === "approve") {
          params["approve"] = clearFilters[key];
        } else {
          params[key.slice(0, -1)] = clearFilters[key];
        }
      })

      if (lastKey) {
        params.LastEvaluatedKey = lastKey;
      }


      axios.post(Vue.preUrlCharlie + "/searchTemplate", params)
      .then(res => {
        if (res.data.Items && Array.isArray(res.data.Items)) {
          res.data.Items = res.data.Items.map(x => {
            let colors = [];
            if (x.class) {
              x.class.map(c => {
                colors.push(Vue.resolveClass(0, c, "color"))
              })
            }
            return {
              ...x,
              ...Vue.decodeTdr(x.template),
              classesColors: colors
            }
          })
        }
        if (lastKey) {
          this.galleryList = [
            ...this.galleryList,
            ...res.data.Items
          ]
        } else {
          this.galleryList = res.data.Items;
        }
        if (res.data.LastEvaluatedKey) this.galleryLastKey = res.data.LastEvaluatedKey;
        else this.galleryLastKey = undefined;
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
        this.loading = false;
        this.loadingShowMore = false;
      });

    },
    createCounters() {
      if (!this.enableCounters) return;
      this.counterKeys.map(key => {
        if (Array.isArray(this.searchFilters[key])) {
          this.searchFilters[key].map(item => {
            Vue.set(this.counters, `${key}_${item}`, 0);
          })
        }
      })

      Vue.set(this.counters, `abs_true`, 0);
      Vue.set(this.counters, `abs_false`, 0);
      Vue.set(this.counters, `tcs_true`, 0);
      Vue.set(this.counters, `tcs_false`, 0);
      Vue.set(this.counters, `prizes_true`, 0);
      Vue.set(this.counters, `prizes_false`, 0);
      Vue.set(this.counters, `prizes_released`, 0);
      Vue.set(this.counters, `prizes_unreleased`, 0);
      this.garageModes.map(mode => {
        Vue.set(this.counters, `garage_${mode}`, 0);
      })

      // console.log(this.counters);
      this.countersDefault = JSON.stringify(this.counters);
    },
    // the counters follow the filters and the garage filter mode (the copies qty of show / hide all copies too)
    watchCounters() {
      this.$watch('searchFilters', this.debounceCounter, { immediate: false, deep: true });
      this.$watch('garageMode', this.debounceCounter);
      this.$watch('garageModeQty', this.debounceCounter);
    },
    resetCounters() {
      if (!this.enableCounters) return;
      this.counters = JSON.parse(this.countersDefault);
    },
    // onlyKey null = the car matched every filter, it counts everywhere
    // onlyKey "classes" = the car failed only that group, it counts for that group alone
    carStatsToCounters(car, onlyKey) {
      if (!this.enableCounters) return;
      if (!onlyKey || onlyKey === "classes") this.counters[`classes_${car.class}`] += 1;
      if (!onlyKey || onlyKey === "tyres") this.counters[`tyres_${car.tyres}`] += 1;
      if (!onlyKey || onlyKey === "drives") this.counters[`drives_${car.drive}`] += 1;
      if (!onlyKey || onlyKey === "clearances") this.counters[`clearances_${car.clearance}`] += 1;
      if (!onlyKey || onlyKey === "countrys") this.counters[`countrys_${car.country}`] += 1;
      if (!onlyKey || onlyKey === "fuel") this.counters[`fuel_${car.fuel}`] += 1;
      if (!onlyKey || onlyKey === "engine") this.counters[`engine_${car.engine}`] += 1;
      if (!onlyKey || onlyKey === "brake") this.counters[`brake_${car.brake}`] += 1;
      if (!onlyKey || onlyKey === "brands") this.counters[`brands_${car.brand}`] += 1;

      if (!onlyKey || onlyKey === "bodyTypes") car.bodyTypes.map(item => {
        this.counters[`bodyTypes_${item}`] += 1;
      })
      if (!onlyKey || onlyKey === "tags") car.tags.map(item => {
        this.counters[`tags_${item}`] += 1;
      })

      if (!onlyKey || onlyKey === "abs") {
        if (car.abs) this.counters[`abs_true`] += 1;
        else this.counters[`abs_false`] += 1;

      }
      if (!onlyKey || onlyKey === "tcs") {
        if (car.tcs) this.counters[`tcs_true`] += 1;
        else this.counters[`tcs_false`] += 1;
      }
      if (!onlyKey || onlyKey === "prizes") {
        if (car.prize) this.counters[`prizes_true`] += 1;
        else this.counters[`prizes_false`] += 1;
        if (car.prize) this.counters[Vue.isCarReleased(car) ? `prizes_released` : `prizes_unreleased`] += 1;
      }


      // this.counters[`classes_${car.year}`] += 1 // between
      // this.counters[`classes_${car.topSpeed}`] += 1 // between
      // this.counters[`classes_${car.acel}`] += 1 // between
      // this.counters[`classes_${car.hand}`] += 1 // between
      // this.counters[`classes_${car.mra}`] += 1 // between
      // this.counters[`classes_${car.weight}`] += 1 // between
      // this.counters[`classes_${car.seats}`] += 1 // between
    },
    // the garage filter mode chips: the rows each mode would list, the other filters as they are. A row per copy
    // (per tune of the copies with My garage on, as the list), one per car on the counter modes, the cars out of the
    // garage on "Not owned"
    garageModesToCounters(car, context) {
      let copies = Vue.garageByRid[car.rid];
      if (!copies) {
        this.counters.garage_notOwned += 1;
        return;
      }
      let rows = list => this.useMyGarage ? this.garageTunes(list).length : list.length;
      let passing = copies.filter(hCar => this.garageCopyPasses(context, hCar, "normal"));
      this.counters.garage_normal += rows(passing);
      this.counters.garage_showAllCopies += rows(copies.filter(hCar => this.garageCopyPasses(context, hCar, "showAllCopies")));
      this.counters.garage_hideAllCopies += rows(copies.filter(hCar => this.garageCopyPasses(context, hCar, "hideAllCopies")));
      if (passing.length > 0) this.counters.garage_ownedCounter += 1;
      if (passing.some(hCar => this.carNumFuses(hCar) >= 5)) this.counters.garage_5fuseCounter += 1;
    },
    // the R score of each car (R_Medals_score) comes from carsCompile, the same as MainCars. Only loaded
    // when the R score filter or sort is used, once; the open filter runs again when it arrives
    prepareRScore() {
      if (Vue.utils.R_MedalsLoaded) return Promise.resolve();
      if (!this.rScorePreparing) {
        this.rScorePreparing = Vue.carsCompile("R_Medals").then(() => {
          this.rScorePreparing = null;
          if (this.active && (this.isFiltering || this.filterOnly)) this.changeFilter();
        });
      }
      return this.rScorePreparing;
    },
    prizesCounterKey(item) {
      if (item === "Prize Cars") return "prizes_true";
      if (item === "Released Cars") return "prizes_released";
      if (item === "Unreleased Cars") return "prizes_unreleased";
      return "prizes_false";
    },
    calcCounters() {
      if (!this.enableCounters) return;
      if (this.countersDefault && (this.isFiltering || this.filterOnly)) {
        this.changeFilter();
      }
    },
    defaultFilters(type) {
      type = type.replace("Model", "");
      if (this.searchFilters[`${type}Start`] !== undefined && this.searchFilters[`${type}End`] !== undefined) {
        return [this.searchFilters[`${type}Start`], this.searchFilters[`${type}End`]];
      } else {
        console.log(type);
        debugger;
      }
      // if (type === "yearModel") return [1910, 2026];
      // if (type === "rqModel") return [10, 120];
      // if (type === "topSpeedModel") return [25, 330];
      // if (type === "acelModel") return [1.5, 40];
      // if (type === "handModel") return [30, 110];
      // if (type === "mraModel") return [0, 160];
      // if (type === "weightModel") return [300, 7000];
      // if (type === "seatsModel") return [1, 9];
    },
    addDualFilter() {
      this.$emit("dual");
    },
    clearFilter(e) {
      this.searchFilters.yearModel = this.defaultFilters("yearModel");
      this.searchFilters.rqModel = this.defaultFilters("rqModel");
      this.searchFilters.topSpeedModel = this.defaultFilters("topSpeedModel");
      this.searchFilters.acelModel = this.defaultFilters("acelModel");
      this.searchFilters.handModel = this.defaultFilters("handModel");
      this.searchFilters.mraModel = this.defaultFilters("mraModel");
      this.searchFilters.hillModel = this.defaultFilters("hillModel");
      this.searchFilters.olaModel = this.defaultFilters("olaModel");
      this.searchFilters.rScoreModel = this.defaultFilters("rScoreModel");
      this.searchFilters.weightModel = this.defaultFilters("weightModel");
      this.searchFilters.seatsModel = this.defaultFilters("seatsModel");
      this.searchFilters.upgradesModel = this.defaultFilters("upgradesModel");
      this.searchFilters.fusesModel = this.defaultFilters("fusesModel");
      this.searchFilters.racesModel = this.defaultFilters("racesModel");
      this.searchFilters.winRateModel = this.defaultFilters("winRateModel");
      this.searchFilters.unitsModel = this.defaultFilters("unitsModel");
      this.searchFilters.daysModel = this.defaultFilters("daysModel");
      this.searchFilters.garageThingsModel = [];
      this.searchFilters.tunesModel = [];
      this.searchFilters.classesModel = [];
      this.searchFilters.tyresModel = [];
      this.searchFilters.drivesModel = [];
      this.searchFilters.clearancesModel = [];
      this.searchFilters.countrysModel = [];
      this.searchFilters.prizesModel = [];
      this.searchFilters.customTagsModel = [];
      this.searchFilters.bodyTypesModel = [];
      this.searchFilters.fuelModel = [];
      this.searchFilters.engineModel = [];
      this.searchFilters.brakeModel = [];
      this.searchFilters.tcsModel = [];
      this.searchFilters.absModel = [];
      this.searchFilters.tagsModel = [];
      this.searchFilters.tags2Model = [];
      this.searchFilters.tags3Model = [];
      this.searchFilters.brandsModel = [];
      this.searchFilters.typesModel = [];
      this.searchFilters.approveModel = false;
      this.searchFilters.year2Model = [];
      this.searchFilters.seats2Model = [];
      this.showCustomGarageFilterMode = false;
      this.garageMode = "normal";
      this.garageModeQty = 1;
    },
    resolveFilterCount(customFilter) {
      let defaults = {
        yearModel: this.defaultFilters("yearModel"),
        rqModel: this.defaultFilters("rqModel"),
        topSpeedModel: this.defaultFilters("topSpeedModel"),
        acelModel: this.defaultFilters("acelModel"),
        handModel: this.defaultFilters("handModel"),
        mraModel: this.defaultFilters("mraModel"),
        hillModel: this.defaultFilters("hillModel"),
        olaModel: this.defaultFilters("olaModel"),
        rScoreModel: this.defaultFilters("rScoreModel"),
        weightModel: this.defaultFilters("weightModel"),
        seatsModel: this.defaultFilters("seatsModel"),

        upgradesModel: this.defaultFilters("upgradesModel"),
        fusesModel: this.defaultFilters("fusesModel"),
        racesModel: this.defaultFilters("racesModel"),
        winRateModel: this.defaultFilters("winRateModel"),
        unitsModel: this.defaultFilters("unitsModel"),
        daysModel: this.defaultFilters("daysModel"),
        garageThingsModel: [],
        
        tunesModel: [],
        classesModel: [],
        tyresModel: [],
        drivesModel: [],
        clearancesModel: [],
        countrysModel: [],
        prizesModel: [],
        customTagsModel: [],
        bodyTypesModel: [],
        fuelModel: [],
        engineModel: [],
        brakeModel: [],
        absModel: [],
        tcsModel: [],
        tagsModel: [],
        tags2Model: [],
        tags3Model: [],
        brandsModel: [],
        typesModel: [],
        approveModel: false
      }
      defaults.year2Model = [];
      defaults.seats2Model = [];
      let count = 0;

      let clearFilter = {};

      let filter = this.searchFilters;
      if (customFilter) {
        filter = customFilter;
      }
      let vm = this;
      this.activeKeys = {};
      // debugger;

      Object.keys( filter ).forEach(function (key) {
        if (key.includes("Model")) {
          if (defaults[key] !== undefined && JSON.stringify(filter[key]) !== JSON.stringify(defaults[key])) {
            count++;
            clearFilter[key.replace("Model","")] = filter[key];
            // debugger;
            vm.activeKeys[key.replace("Model","")] = true;
          }
        }
        if (key === "name") {
          clearFilter["name"] = filter[key];
        }
      });

      if (!customFilter) this.filterCount = count;
      return clearFilter;
    },
    // hasDiff(filter) {
    //   let vm = this;
    //   let result = false;
    //   Object.keys(vm.clearFilterObj).find(key => {
    //     if (JSON.stringify(vm.clearFilterObj[key]) !== JSON.stringify(filter[`${key}Model`])) {
    //       result = true;
    //       return true;
    //     }
    //   })
    //   return result;
    // },
    insertKeyModel(obj) {
      let result = {};
      Object.keys(obj).find(key => {
        if (key === "name") result[key] = obj[key];
        else result[`${key}Model`] = obj[key];
      })
      return result;
    },
    resolveFilterContext() {
      let context = this.searchFilters;
      if (this.clearFilterObj && Object.keys(this.clearFilterObj).length > 0) {
        context = this.insertKeyModel(this.clearFilterObj);
      }
      if (context.acelEnd) { // not clear
        this.clearFilterObj = this.resolveFilterCount();
        context = this.insertKeyModel(this.clearFilterObj);
      }
      return context;
    },
    checkMatchFilter(car, hCar, argFilter) {
      return this.matchFilterFail(car, hCar, argFilter) === "";
    },
    // same checks as checkMatchFilter, but it also says WHY the car did not match:
    //   ""        -> matches every filter
    //   null      -> out (a filter with no counters failed, or 2+ counter groups failed)
    //   "classes" -> only that counter group failed, so the car still feeds ITS counters
    // that last case is what keeps chips of the same group from cancelling each other out
    // trackGroups off = stop on the first failure (cheapest path, when counters are off)
    matchFilterFail(car, hCar, argFilter, trackGroups, contextArg) {
      let context = argFilter || contextArg || this.resolveFilterContext();
      let failed = "";

      // between
      if ( context.yearModel && !this.filterCheckBetween(car.year, context.yearModel) ) return null;
      if ( context.rqModel && !this.filterCheckBetween(car.rq, context.rqModel) ) return null;
      if ( context.topSpeedModel && !this.filterCheckBetween(car.topSpeed, context.topSpeedModel) ) return null;
      if ( context.acelModel && !this.filterCheckBetween(car.acel, context.acelModel) ) return null;
      if ( context.handModel && !this.filterCheckBetween(car.hand, context.handModel) ) return null;
      if ( context.mraModel && !this.filterCheckBetween(car.mra, context.mraModel) ) return null;
      if ( context.hillModel && !this.filterCheckBetween(car.hill, context.hillModel) ) return null;
      if ( context.olaModel && !this.filterCheckBetween(car.ola, context.olaModel) ) return null;
      if ( context.rScoreModel ) {
        if (!Vue.utils.R_MedalsLoaded) this.prepareRScore();
        if ( !this.filterCheckBetween(car.R_Medals_score || 0, context.rScoreModel) ) return null;
      }
      if ( context.weightModel && !this.filterCheckBetween(car.weight, context.weightModel) ) return null;
      if ( context.seatsModel && !this.filterCheckBetween(car.seats, context.seatsModel) ) return null;

      // includes without counters
      if ( context.year2Model && !this.filterCheckIncludes(car.year, context.year2Model) ) return null;
      if ( context.seats2Model && !this.filterCheckIncludes(Number(car.seats), context.seats2Model) ) return null;

      if ( context.customTagsModel ) {
        let found = context.customTagsModel.find(tag => {
          if (this.custom_tags[tag].includes(car.rid)) return true;
        })
        if (!found) return null;
      }

      // includes with counters, each one is its own group
      if ( context.classesModel && !this.filterCheckIncludes(car.class, context.classesModel) ) {
        if (!trackGroups || failed) return null;
        failed = "classes";
      }
      if ( context.tyresModel && !this.filterCheckIncludes(car.tyres, context.tyresModel) ) {
        if (!trackGroups || failed) return null;
        failed = "tyres";
      }
      if ( context.drivesModel && !this.filterCheckIncludes(car.drive, context.drivesModel) ) {
        if (!trackGroups || failed) return null;
        failed = "drives";
      }
      if ( context.clearancesModel && !this.filterCheckIncludes(car.clearance, context.clearancesModel) ) {
        if (!trackGroups || failed) return null;
        failed = "clearances";
      }
      if ( context.countrysModel && !this.filterCheckIncludes(car.country, context.countrysModel) ) {
        if (!trackGroups || failed) return null;
        failed = "countrys";
      }
      if ( context.fuelModel && !this.filterCheckIncludes(car.fuel, context.fuelModel) ) {
        if (!trackGroups || failed) return null;
        failed = "fuel";
      }
      if ( context.engineModel && !this.filterCheckIncludes(car.engine, context.engineModel) ) {
        if (!trackGroups || failed) return null;
        failed = "engine";
      }
      if ( context.brakeModel && !this.filterCheckIncludes(car.brake, context.brakeModel) ) {
        if (!trackGroups || failed) return null;
        failed = "brake";
      }
      if ( context.tcsModel && !this.filterCheckIncludes(car.tcs, context.tcsModel) ) {
        if (!trackGroups || failed) return null;
        failed = "tcs";
      }
      if ( context.absModel && !this.filterCheckIncludes(car.abs, context.absModel) ) {
        if (!trackGroups || failed) return null;
        failed = "abs";
      }
      if ( context.bodyTypesModel && !this.filterCheckIncludesArray(car.bodyTypes, context.bodyTypesModel) ) {
        if (!trackGroups || failed) return null;
        failed = "bodyTypes";
      }
      if ( context.brandsModel && !this.filterCheckIncludes(car.brand, context.brandsModel) ) {
        if (!trackGroups || failed) return null;
        failed = "brands";
      }
      // the 3 tag pages share the same tags_ counters, so they are one group
      if (
        ( context.tagsModel && !this.filterCheckIncludesArray(car.tags, context.tagsModel, car.rid) ) ||
        ( context.tags2Model && !this.filterCheckIncludesArray(car.tags, context.tags2Model, car.rid) ) ||
        ( context.tags3Model && !this.filterCheckIncludesArray(car.tags, context.tags3Model, car.rid) )
      ) {
        if (!trackGroups || failed) return null;
        failed = "tags";
      }

      if ( context.prizesModel ) {
        if ( !Vue.filterCheckPrizes(car, context.prizesModel) ) {
          if (!trackGroups || failed) return null;
          failed = "prizes";
        }
      }

      if ( (this.garageFiltersOn || this.config.garageRT) && hCar && !this.garageCopyPasses(context, hCar) ) return null;

      // garage filter modes: "Not owned" lists the cars out of the garage (never a copy), the counters only
      // the copy that counts for its rid
      if ( this.garageFiltersOn && hCar ) {
        if ( this.garageMode === "notOwned" ) return null;
        if ( this.garageCounterMode && !this.garageCopyCounts(context, hCar) ) return null;
      }

      // {
      //     "cardRecordId": "000c23cc",
      //     "rid": "Cadillac_XLR_roadster_2004",
      //     "date": "2018-06-24T05:00Z",
      //     "tunZ": "996",
      //     "cW": 525,
      //     "cL": 230,
      //     "cD": 4,
      //     "tun": "332"
      // }






      // garageRT


      if ( this.config.garageRT && hCar && context.garageThingsModel?.length > 0 ) {
        if ( hCar.locked === false && context.garageThingsModel.includes("Locked") ) return null;
        if ( hCar.locked === true && context.garageThingsModel.includes("Unlocked") ) return null;
        if ( hCar.tunZ === "000" && context.garageThingsModel.includes("Upgraded") ) return null;

        let carIsReady = hCar.locked === true && !hCar.fuseEndInSecs;

        if ( context.garageThingsModel.includes("Full") && (!this.$parent.carIsFull(hCar) || !carIsReady) ) return null;
        if ( context.garageThingsModel.includes("Not full") && (this.$parent.carIsFull(hCar) || !carIsReady) ) return null;
        if ( context.garageThingsModel.includes("Can be upgraded") && (!this.$parent.carCanUpgrade(hCar) || !carIsReady) ) return null;
        if ( context.garageThingsModel.includes("Can be fused") && (this.$parent.carNumFuses(hCar) >= 5 || !carIsReady) ) return null;
        if ( context.garageThingsModel.includes("Fused") && this.$parent.carNumFuses(hCar) === 0) return null;
        if ( context.garageThingsModel.includes("Servicing") && !this.$parent.carIsServicing(hCar) ) return null;
        if ( context.garageThingsModel.includes("Fusing") && !this.$parent.carIsFusing(hCar) ) return null;
        if ( context.garageThingsModel.includes("Not every full") && !this.$parent.notEveryFull(hCar) ) return null;
        if ( context.garageThingsModel.includes("Counter owned") && !this.$parent.carIsUniqueInResult(hCar) ) return null;
        if ( context.garageThingsModel.includes("Counter 5+ fuse") && (this.$parent.carNumFuses(hCar) < 5 || !this.$parent.carIsUniqueInResult(hCar)) ) return null;
        if ( context.garageThingsModel.includes("No one full") && (this.$parent.atLeastOneCopyFull(hCar) || !carIsReady) ) return null;
        if ( context.garageThingsModel.includes("No one 5+ fuses") && this.$parent.atLeastOneCopy5Fuses(hCar) ) return null;

        if ( context.garageThingsModel.includes("Unique") && !this.$parent.carNoOneIsLocked(hCar) ) return null;
        if ( context.garageThingsModel.includes("Duplicate") && !this.$parent.carIsUnique(hCar, 2) ) return null;
        if ( context.garageThingsModel.includes("Triplicate") && !this.$parent.carIsUnique(hCar, 3) ) return null;
        if ( context.garageThingsModel.includes("Quadriplicate+") && !this.$parent.carIsUnique(hCar, 4, true) ) return null;

        if ( context.garageThingsModel.includes("Legacy Up") && this.$parent.carLegacyChange(hCar) <= 0 ) return null;
        if ( context.garageThingsModel.includes("Legacy Down") && this.$parent.carLegacyChange(hCar) >= 0 ) return null;
        if ( context.garageThingsModel.includes("5+ fuses") && this.$parent.carNumFuses(hCar) < 5 ) return null;
        if ( context.garageThingsModel.includes("4- fuses") && this.$parent.carNumFuses(hCar) >= 5 ) return null;
        if ( context.garageThingsModel.includes("E. can upgraded") && !this.$parent.carEveryCopyCanBeUpgraded(hCar) ) return null;

        // if ( hCar.minors context.garageThingsModel.includes("Fuse completed") ) return false;
        // let numFuses = Math.floor(hCar.tunZ.split("").reduce((a,b) => Number(a)+Number(b), 0) / 3);

        // if ( context.garageThingsModel.includes("0 fuse") ) return false;
        // if ( context.garageThingsModel.includes("1 fuse") ) return false;
        // if ( context.garageThingsModel.includes("2 fuse") ) return false;
        // if ( context.garageThingsModel.includes("3 fuse") ) return false;
        // if ( context.garageThingsModel.includes("4 fuse") ) return false;
        // if ( context.garageThingsModel.includes("5 fuse") ) return false;
        // if ( context.garageThingsModel.includes("6 fuse") ) return false;
        // if ( context.garageThingsModel.includes("Unique") ) return false;
        // if ( context.garageThingsModel.includes("Duplicated") ) return false;
        // if ( context.garageThingsModel.includes("Legacy") ) return false;
        // if ( context.garageThingsModel.includes("Not owned") ) return false;
      }

      return failed;
    },
    filterCheckBetween(value, array) {
      if (value === null) return false;
      if (array === undefined) return true;
      if (array.length && array.length === 2) {
        return value >= array[0] && value <= array[1]
      }
      if (array.length && array.length === 4) {
        return (value >= array[0] && value <= array[1]) || (value >= array[2] && value <= array[3])
      }
    },
    filterCheckIncludes(value, array) {
      if (array === undefined) return true;
      if (array.length === 0) return true;
      return array.includes(value);
    },
    filterCheckIncludesArray(valuesArray, array, rid) {
      if (array === undefined) return true;
      if (array.length === 0) return true;
      const valuesSet = new Set(valuesArray);
      return array.some(x => {
        if (x === "Road") {
          return !valuesSet.has("Motorsport") && !valuesSet.has("Concept") && !valuesSet.has("Track");
        }
        if (x === "World Expo Road Trip") {
          return valuesSet.has("Amalfi Coast Cruising") ||
          valuesSet.has("Enter the Black Forest") ||
          valuesSet.has("Learn the Savannah Way") ||
          valuesSet.has("Loch to Loch") ||
          valuesSet.has("Pacific Coast Highway") ||
          valuesSet.has("World Expo");
        }
        return valuesSet.has(x);
      });
    },
    // the checks of one garage copy: its tune and the garage sliders (the car filters are the same for every copy).
    // mode: the garage filter mode to check with, the chosen one by default
    garageCopyPasses(context, hCar, mode = this.garageMode) {
      if ( context.tunesModel ) {
        let isCustom = false;
        if (
          context.tunesModel.includes("Custom") &&
          (hCar.tun !== "332" &&
          hCar.tun !== "323" &&
          hCar.tun !== "233" &&
          hCar.tun !== "111" &&
          hCar.tun !== "000")
        ) {
          isCustom = true;
        }
        if ( !context.tunesModel.includes(hCar.tun) && !isCustom ) return false;
      }

      // garage (normal)
      if ( this.garageFiltersOn ) {
        if ( !this.filterGarageIsValidEntry(context, hCar, "upgradesModel", this.carNumUps, mode) ) return false;
        if ( !this.filterGarageIsValidEntry(context, hCar, "fusesModel", this.carNumFuses, mode) ) return false;
        if ( !this.filterGarageIsValidEntry(context, hCar, "racesModel", this.carNumRaces, mode) ) return false;
        if ( !this.filterGarageIsValidEntry(context, hCar, "winRateModel", this.carWinRate, mode) ) return false;
        if ( !this.filterGarageIsValidEntry(context, hCar, "daysModel", this.carNumDays, mode) ) return false;
        if ( context.unitsModel && !this.filterCheckBetween(this.carNumUnits(hCar), context.unitsModel) ) return false;
      }
      return true;
    },
    // "Owned counter" / "5+ fuse counter": one copy per rid, the most upgraded (then the most fused) of the copies
    // that pass the filters, with 5+ fuses on "5+ fuse counter". On a tie, the first copy
    garageCopyCounts(context, hCar) {
      let best = null;
      (Vue.garageByRid[hCar.rid] || []).forEach(gCar => {
        if (this.garageMode === "5fuseCounter" && this.carNumFuses(gCar) < 5) return;
        if (gCar.cardRecordId !== hCar.cardRecordId && !this.garageCopyPasses(context, gCar)) return;
        if (
          !best ||
          this.carNumUps(gCar) > this.carNumUps(best) ||
          (this.carNumUps(gCar) === this.carNumUps(best) && this.carNumFuses(gCar) > this.carNumFuses(best))
        ) {
          best = gCar;
        }
      });
      return !!best && best.cardRecordId === hCar.cardRecordId;
    },
    // the cars (not copies) of the garage filter modes: "Not owned" the ones out of the garage, the counters the
    // owned ones (with a 5+ fuse copy on "5+ fuse counter")
    garageModeKeepsCar(car) {
      let copies = Vue.garageByRid[car.rid];
      if (this.garageMode === "notOwned") return !copies;
      if (this.garageMode === "ownedCounter") return !!copies;
      if (this.garageMode === "5fuseCounter") return !!copies && copies.some(gCar => this.carNumFuses(gCar) >= 5);
      return true;
    },
    filterGarageIsValidEntry(context, hCar, stringModel, checkFunction, mode = this.garageMode) {
      if (!context[stringModel]) return true;

      // every mode but show / hide all copies checks the copy itself
      if (mode !== "showAllCopies" && mode !== "hideAllCopies") {
        if (stringModel === "winRateModel" && !this.carNumRaces(hCar)) return false;
        return this.filterCheckBetween(checkFunction(hCar), context[stringModel]);
      };

      let listOfCars = [];
      Vue.garageByRid[hCar.rid].map(gCar => listOfCars.push(gCar));

      let valid = false;
      let validCountCurrent = 0;
      listOfCars.find(gCar => {
        let result = true;
        if (stringModel === "winRateModel") {
          result = this.carNumRaces(gCar);
        }
        if (result) {
          result = this.filterCheckBetween(checkFunction(gCar), context[stringModel]);
        }
        if (result) {
          validCountCurrent++;
          if (validCountCurrent >= this.garageModeQty) {
            valid = true;
            return true;
          }
        }
      });

      if (mode === "hideAllCopies") return !valid;
      return valid;
    },
    // the tunes of garage copies, once each (the list has a row per tune). "000" only when it's the only one
    garageTunes(copies) {
      let tunes = [];
      copies.map(hCar => {
        let tune = hCar.tun || hCar.tunZ;
        if (!tunes.includes(tune)) tunes.push(tune);
      })
      // the garage editor lists every copy, a 000 one too
      if (!this.config.garageEdit && tunes.filter(x => x !== "000").length > 0) {
        tunes = tunes.filter(x => x !== "000");
      }
      return tunes;
    },
    closeFilterText() {
      this.searchInput = '';
      if (this.type === 'cg' && (this.cgAddingYouCar || this.cgAddingOppoCar)) {
        this.changeFilter();
      } else if (this.type === 'carPicker') {
        this.changeFilter();
      } else if (this.type === 'compare') {
        // back to the default list (every car, or the garage cars with My garage)
        this.changeFilter();
        return;
      }
      this.alreadySearched = false;
    },
    // My garage on in the list (not in the filter panel) with a garage uploaded: the list is the garage cars
    garageListOn() {
      return !this.filterOnly && !this.isFiltering && !!(this.useMyGarage && this.T_S._user && this.T_S._user.hasGarage);
    },
    addCar(index, e, item) {
      if (e.shiftKey && (e.ctrlKey || e.metaKey)) {
        try {
          navigator.clipboard.writeText(item.rid);
        } catch (error) {
          console.log("localhost")
        }
        console.log(item.rid);
        return;
      }

      let car = { rid: item.rid };
      if (item.tune) {
        // the garage editor finds the copy by its tune, whatever it is
        if (this.config.garageEdit || this.allowThisTune(item.tune, car.rq)) {
          car.selectedTune = item.tune;
        };
      }

      this.$emit("addCar", car);

      this.added = item.s_id;
      if (this.addedTimeout) clearTimeout(this.addedTimeout);
      this.addedTimeout = setTimeout(() => {
        this.added = null;
        this.addedTimeout = null;
      }, 800);

    },
    // loads an external filter (already in searchFilters shape, keys with the "Model"
    // suffix) into the dialog, so the UI reflects what is currently applied outside.
    // apply = false when the caller already has the filter applied and only wants the sync.
    importFilter(filter, apply = true) {
      this.clearFilter();
      this.searchFilters = {
        ...this.searchFilters,
        ...filter
      };
      this.searchStr = "";
      if (filter.year2Model || filter.seats2Model) {
        this.initSecretYear(true);
      }
      this.multi = this.searchFilters.tags2Model.length > 0 || this.searchFilters.tags3Model.length > 0;
      if (apply) {
        setTimeout(() => {
          this.applyFilter();
        }, 101);
      } else {
        this.clearFilterObj = this.resolveFilterCount();
      }
    },
    cgResetFilterForAdd() {
      this.searchInput = '';
      this.searchFilters = JSON.parse(JSON.stringify(this.searchFilters));
      this.clearFilter();
      this.searchFilters = {
        ...this.searchFilters,
        ...this.raceFilterResolved
      };
      if (
        (this.searchFilters.year2Model && this.searchFilters.year2Model.length) ||
        (this.searchFilters.seats2Model && this.searchFilters.seats2Model.length)
      ) {
        if (!this.secretInitialized) this.initSecretYear(true);
        this.showSecret = true;
      }
      if (this.searchFilters.tags2Model.length > 0 || this.searchFilters.tags3Model.length > 0) {
        this.multi = true;
      } else {
        this.multi = false;
      }
      if (!this.filterOnly) {
        this.changeFilter();
      }
    },
    initSecretYear(forceTrue) {
      // this.$store.commit("START_LOGROCKET", {});
      this.secretYearList = [];
      this.secretSeatsList = [];
      if (!this.searchFilters.year2Model) {
        Vue.set(this.searchFilters, "year2Model", []);
      }
      if (!this.searchFilters.seats2Model) {
        Vue.set(this.searchFilters, "seats2Model", []);
      }
      this.secretYear = !this.secretYear || forceTrue;
      this.showSecret = !this.showSecret;
      
      {
        let initial = 1935;
        let end = this.searchFilters.yearEnd;
        do {
          this.secretYearList.push(initial);
          initial++;
        } while (initial <= end);
      }
      {
        let initial = 1;
        let end = this.searchFilters.seatsEnd;
        do {
          this.secretSeatsList.push(initial);
          initial++;
        } while (initial <= end);
      }
      this.secretInitialized = true;
    },
    toggleRoadTrip() {
      let included = [];
      this.tagsModel.map(x => {
        if (this.roadTrip.includes(x)) included.push(x);
      })
      let includesAll = included.length === 6;
      if (includesAll) this.tagsModel = this.tagsModel.filter(x => !this.roadTrip.includes(x));
      else this.roadTrip.map(x => {
        if (!included.includes(x)) this.tagsModel.push(x);
      })

    },
    sortClick(item) {
      let calcItem = item;
      if (typeof item === 'object') {
        calcItem = item.join("_");
      }

      if (this.sortModel !== calcItem) {
        this.sortModel = calcItem;
        this.sortInverted = false;
        if (typeof item === 'object') {
          this.sortModelSpecial = item;
        } else {
          this.sortModelSpecial = null;
        }
      } else if (!this.sortInverted) {
        this.sortInverted = true;
      } else {
        this.sortModel = null;
        this.sortInverted = false;
        this.sortModelSpecial = null;
      }
      // the R score of the cars comes from carsCompile, only loaded when this sort is asked
      if (this.sortModel === "rScore" && !Vue.utils.R_MedalsLoaded) {
        this.prepareRScore().then(() => this.changeFilter());
        return;
      }
      this.changeFilter();
    },
    enableMulti() {
      this.multi = true;
    },
    getTagsModelKey(page) {
      // console.log(page);
      if (page === 1) return "tagsModel"; 
      if (page === 2) return "tags2Model"; 
      if (page === 3) return "tags3Model"; 
    },
    changeUseFilter(useFilter) {
      this.$emit('useFilter', useFilter);
      setTimeout(() => {
        this.cgResetFilterForAdd();
      }, 50);
    },
    handleKeyUp(e) {
      if (e.key === "c" && (e.ctrlKey || e.metaKey)) {
        this.clearFilterObj = this.resolveFilterCount();
        let toCopy = this.insertKeyModel(this.clearFilterObj);
        navigator.clipboard.writeText(JSON.stringify(toCopy));
      }
      if (e.key === "v" && (e.ctrlKey || e.metaKey)) {
        navigator.clipboard.readText()
          .then(text => {
            let parsed;
            try {
              parsed = JSON.parse(text);
            } catch (error) {
              console.log(error);
            }
            if (parsed) {
              // all fine
              this.searchFilters = JSON.parse(JSON.stringify(this.searchFilters));
              this.clearFilter();
              this.searchFilters = {
                ...this.searchFilters,
                ...parsed
              };
              this.changeFilter();
            }
          })
          .catch(err => {
            console.error('Failed to read clipboard contents: ', err);
          });
      }
    },
    carNumUps(car) {
      if (!car.tunZ) return 0;
      return car.tunZ.split("").reduce((acc,b) => acc+Number(b), 0);
    },
    carIsFull(car) {
      return this.carNumUps(car) >= 24;
    },
    carNumUnits(car) {
      if (!car.rid) debugger;
      if (!Vue.garageByRid[car.rid]) return false;
      return Vue.garageByRid[car.rid].length;
    },
    carIsUnique(car, qty = 1, biggerThan = false) { // TODO
      if (!car.rid) debugger;
      if (!Vue.garageByRid[car.rid]) debugger;
      if (biggerThan) {
        if (Vue.garageByRid[car.rid].length >= qty) return true;
        return false;
      }
      if (Vue.garageByRid[car.rid].length === qty) return true;
      return false;
    },
    carCanUpgrade(car, type, returnArr) { // TODO
      if (!car.minors) return false;
      if ([...car.minors].reduce((sum, digit) => sum + Number(digit), 0) >= 9) return false;
      if (!type && !returnArr) return true; // not specified, can be upgraded
      let indexT = this.garageCarFuseList.indexOf(type);

      if (type && !returnArr) {
        if (car.minors[indexT] === '3') return false;
        return true;
      }

      if (returnArr) {
        let arr = [];
        car.minors.split("").map((str, ix) => {
          if (type && indexT !== ix) return;
          let num = Number(str);
          for (let Z = num; Z < 3; Z++) {
            arr.push(this.garageCarFuseList[ix]);
          }
        })
        return arr;
      }
    },
    carNumFuses(car, type) { // TODO
      let num = 0;
      let indexT = this.garageCarFuseList.indexOf(type);
      car.tunZ.split("").map((str, ix) => {
        if (type && indexT !== ix) return;
        // 9 => 3
        // 7 => 3
        // 6 => 1 ou 2
        // 3 => 0 ou 1
        // 0 => 0
        // 1 => 0
        let fuses = Math.floor( Math.max(0, Number(str) - 1) / 3);
        if (car.minors && car.minors[ix] === "0") fuses++;
        num += fuses;
      })
      return num;
    },
    carNumDays(car) {
      return Math.floor((this.today - new Date(car.date)) / this.msPerDay);
    },
    carWinRate(car) {
      return Math.round((car.cW / (car.cW + car.cL + car.cD)) * 100);
    },
    carNumRaces(car) {
      return car.cW + car.cL + car.cD;
    },
    loadMyGarage(manual) {
      if (!Vue.garageObj.loaded) {
        Vue.loadGarage({ username: this.T_S._user.username });
        let vm = this;
        let unwatch = vm.$watch('Vue.garageObj.loaded', (newValue, oldValue) => {
          console.log(`dynamicProperty changed from ${oldValue} to ${newValue}`);
          if (newValue === true) {
            if (manual) vm.useMyGarage = true;
            vm.resetCounters();
            vm.changeFilter();
            unwatch();
          }
        });
        return;
      }
    },
    // a dialog shared by pickers (the global one) has My garage as the picker opening it: the garage editor's
    // (config.garageEdit) forces it on, one without the switch off. One with the switch after those, the user's
    // choice again. Returns if it changed
    syncMyGarage() {
      let before = this.useMyGarage;
      if (this.config.garageEdit || !this.config.garageSwitch) {
        this.useMyGarage = !!this.config.garageEdit;
        this.myGarageForced = true;
      } else if (this.myGarageForced) {
        this.useMyGarage = !!JSON.parse(window.localStorage.getItem("useMyGarage") || "false");
        this.myGarageForced = false;
      }
      return this.useMyGarage !== before;
    },
    toggleMyGarage(value, manual) {
      if (value !== undefined) window.localStorage.setItem("useMyGarage", JSON.stringify(value));
      if (!this.T_S._user || !this.T_S._user.hasGarage) {
        if (manual) this.noGarageUploaded();
        return;
      }
      if (!Vue.garageObj.loaded) {
        this.loadMyGarage(manual);
        return;
      }
      if (Vue.garageObj.loaded) {
        this.useMyGarage = value;
        this.changeFilter();
      }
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
    allowThisTune(tune, rq) {
      if (tune === "332" || tune === "323" || tune === "233") return true;
      if (tune === "111" && rq > 64) return true;
      if (tune.includes("0") || tune === "333") return false;
      if (tune.split("").reduce((a,b) => Number(a)+Number(b), 0) >= 24) return false;
      if (!this.T_S._user || this.T_S._user.tier > 2) return false;
      return true;
    }
  },
}
</script>

<style>
.BaseFilterDialog_TransparentChip {
  background-color: #0004;
  height: 32px;
  padding: 7px 10px;
  font-size: 0.9em;
}
.BaseFilterDialog_ToolBox {
  margin-top: -15px;
  margin-bottom: 15px;
  padding: 0 10px;
}
.BaseFilterDialog_SortBox {
  display: flex;
  justify-content: space-between;
  gap: 3px;
}
.BaseFilterDialog_ToolTitle {
  font-size: 12px;
  opacity: 0.6;
}
.BaseFilterDialog_ToolList {
  display: flex;
  flex-wrap: wrap;
  gap: 3px;
}
.BaseFilterDialog_SortIcon {
  vertical-align: middle;
  padding-left: 4px;
  font-size: 19px;
  opacity: 0.5;
  line-height: 0.4;
}
.BaseFilterDialog_SortMoreBox {
  padding-top: 3px;
}
.BaseFilterDialog_MoreBoxRight {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.BaseFilterDialog_MoreActive {
  transform: rotate(180deg);
}
.BaseFilterDialog_MoreButton {
  --height: 32px;
  font-size: 24px;
  line-height: 1;
  min-width: 32px;
}
.BaseFilterDialog_MoreIcon {
  transition-duration: 0.3s;
}
.BaseFilterDialog_ColumnHeaders {
  display: flex;
  align-items: center;
  box-sizing: border-box;
  font-size: 20px;
  margin-top: -11px;
  /* line-height: 1; */
  position: sticky;
  top: -28px;
  background-color: var(--d-back);
  z-index: 1;
  width: fit-content;
}
.BaseFilterDialog_ColumnHeader {
  user-select: none;
  cursor: pointer;
}
.BaseFilterDialog_ColumnHeaderTxt {
  opacity: 0.6;
  font-size: 0.7em;
}
.BaseFilterDialog_ButtonsTop {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.BaseFilterDialog_Box {
  height: 100%;
}
.BaseFilterDialog_Mid.Main_SearchMid {
  height: 100%;
}
.Main_FilterGreenIcon {
  color: rgb(var(--d-text-green));
}
.Main_FilterRedIcon {
  color: rgb(var(--d-text-red2));
}
.BaseFilterDialog_BrandsBox {
  /* columns: auto 145px; */
  /* display: block !important; */
  /* background-color: #0004; */
  margin: 0 -20px;
  padding: 10px 0px 20px 30px;
  display: grid !important;
  grid-template-columns: repeat(auto-fit, minmax(145px, 1fr));
  grid-auto-rows: 1fr;
  justify-content: flex-start !important;
  justify-items: flex-start;
}
.BaseFilterDialog_BrandChip {
  padding: 0px 8px 0px 5px;
  background-color: #0000;
  height: 50px;
  display: flex;
  margin-bottom: 5px;
  border-bottom-left-radius: 25px;
  border-top-left-radius: 25px;
}
.BaseFilterDialog_BrandChip .BaseChip_Text {
  display: flex;
  align-items: center;
  line-height: 1;
  justify-content: center;
  /* flex-direction: column; */
  gap: 11px;
  overflow: unset;
}
.BaseFilterDialog_BrandChip .BaseChip_Sub {
  left: 52px;
  text-align: left;
}
.BaseFilterDialog_BrandChip.D_ButtonActive:not(p) {
  border-bottom-left-radius: 25px;
  border-top-left-radius: 25px;
  box-shadow: unset;
  background: linear-gradient(0deg, rgb(var(--d-text-green)) 0%, rgb(var(--d-text-green)) 4%, rgba(var(--d-text-green), 0.4) 4%, rgba(var(--d-text-green), 0.0) 98%);
}
.BaseFilterDialog_BrandLeft {
  background-color: #0004;
  border-radius: 30px;
  box-shadow: 0px 0px 0px 5px #0004;
  display: flex;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
}
.BaseFilterDialog_BrandChip .BaseChip_Text span {
  font-size: 0.8em;
}
.BaseFilterDialog_BrandChip:not(.D_ButtonActive) .BaseChip_Text span {
  color: var(--d-text);
}
.BaseFilterDialog_SortBoxRight {
  display: flex;
  align-items: center;
  gap: 10px;
}
.BaseFilterDialog_MyGarageDefaultBox {
  flex-grow: 1;
  display: flex;
  align-items: center;
  margin-right: 10px;
  gap: 15px;
  justify-content: space-between;
}
.BaseFilterDialog_GarageModeRoot {
  display: flex;
  flex-direction: column;
}
.BaseFilterDialog_GarageModeInner {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 8px;
  gap: 10px;
}
.BaseFilterDialog_GarageModeRight {
  max-width: 270px;
  flex-grow: 1;
}
.BaseFilterDialog_GarageModeLeft {
  margin-top: 19px;
}



@media only screen and (max-width: 500px) {
  .BaseFilterDialog_MoreBoxRight {
    flex-direction: column;
    gap: 3px;
  }
}
</style>