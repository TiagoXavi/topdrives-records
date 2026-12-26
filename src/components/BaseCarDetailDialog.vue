<template>
  <BaseDialog
    :active="active"
    :transparent="false"
    :style="`--class-color: ${carClassColor};`"
    :useColor="true"
    :lazy="true"
    max-width="415px"
    min-width="240px"
    @close="$emit('close')">
    <div
      :class="{ BaseCarDetailDialog_NoHeader: !showMove && !showTunes && !showDelete && !showAvoid && !showRevert }"
      class="Main_TuneDialog BaseCarDetailDialog_Layout">

      <div v-if="car && car.rid" class="Row_DialogLayout">

        <div
          v-if="Vue.utils.R_MedalsLoaded && Vue.all_carsObj[car.rid].R_Medals_score !== undefined"
          class="Main_ShortCutBox">
          <button class="D_Button Main_ShortCutBoxButton" @click="openCarFullDetail(car)">
            <img
              src="/assets/fire100.png"
              class="Main_ShortCutBoxFire"
            />
            <div class="Main_ShortCutBoxValue">{{ Vue.all_carsObj[car.rid].prize && Vue.all_carsObj[car.rid].R_Medals_score === 0 ? '?' : Vue.all_carsObj[car.rid].R_Medals_score }}</div>
          </button>
        </div>

        <div
          v-if="showMove || showDelete || showAvoid || showRevert"
          class="Row_OrderBox">
          <div class="Row_OrderBoxLayout">
            <button
              v-if="showMove && tuneDialogCarIndex > -1"
              :disabled="tuneDialogCarIndex === 0"
              class="D_Button Row_DialogButtonTune"
              @click="cogMove()">
              <i class="ticon-arrow_left_3 Row_ConfigIcon Row_OrderIcon" aria-hidden="true"/>
            </button>
            <button
              v-if="showMove && tuneDialogCarIndex > -1"
              :disabled="tuneDialogCarIndex >= carDetailsList.length - 1"
              class="D_Button Row_DialogButtonTune"
              @click="cogMove(true)">
              <i class="ticon-arrow_right_3 Row_ConfigIcon Row_OrderIcon" aria-hidden="true"/>
            </button>
            <button
              v-if="showDelete"
              :disabled="false"
              class="D_Button Row_DialogButtonTune Row_DialogButtonClose"
              @click="cogDelete()">
              <i class="ticon-trash Row_ConfigIconTrash" aria-hidden="true"/>
            </button>
            <button
              v-if="showAvoid"
              :title="$t('m_avoidCar')"
              class="D_Button Row_DialogButtonTune"
              @click="$emit('avoid', tuneDialogCarIndex)">
              <i class="ticon-clock Row_ConfigIconTrash" aria-hidden="true"/>
            </button>
            <button
              v-if="showRevert"
              :title="$t('m_undoEdit')"
              class="D_Button Row_DialogButtonTune"
              @click="$emit('revert', tuneDialogCarIndex)">
              <i class="ticon-refresh Row_ConfigIconTrash" aria-hidden="true"/>
            </button>
          </div>
        </div>

        <div v-if="showTunes" class="Row_DialogHeader" style="margin-bottom: 15px;">
          <button
            v-for="item in tuneDialogTunes"
            :class="{ Row_DialogButtonTuneActive: car.selectedTune === item }"
            class="D_Button Row_DialogButtonTune Row_DialogButtonTuneRelative"
            @click="changeTuneCar(item)">
            {{ item }}
            <div v-if="Vue.all_carsObj[car.rid].R_Medals_scorePerc?.[item] !== undefined" class="D_ButtonNoteTune">{{ Vue.all_carsObj[car.rid].R_Medals_scorePerc?.[item] }}</div>
          </button>
        </div>

        <div v-if="
          showTunes && 
          (
            Vue.all_carsObj[car.rid].class === 'S' ||
            Vue.all_carsObj[car.rid].class === 'A' || 
            Vue.all_carsObj[car.rid].class === 'B'
          )
        " class="Row_DialogHeader" style="margin-bottom: 15px; margin-top: -10px;">
          <button
            v-for="item in Vue.extraTunes"
            :class="{
              Row_DialogButtonTuneActive: car.selectedTune === item
            }"
            class="D_Button Row_DialogButtonTune Row_DialogButtonTuneRelative"
            @click="changeTuneCar(item)">
            {{ item }}
            <!-- <div v-if="tunesCount[item]" class="D_ButtonNote">{{ tunesCount[item] }}</div> -->
          </button>
        </div>


        <div class="Row_DialogBody">
          <div class="Row_DialogCard">
            <div class="Row_DialogCardLeft">
              <BaseCard
                :car="Vue.all_carsObj[car.rid]"
                :isDialogBox="true"
                :options="false"
                :customData="car.customData"
                :selectedTune="car.selectedTune"
                :count="Vue.utils.d_.downloadCount"
                @color="getColor($event)"
              />
            </div>
          </div>
        </div>
        <div v-if="Vue.all_carsObj[car.rid].tags && Vue.all_carsObj[car.rid].tags.length > 0" class="Row_DialogCardTags" style="margin-top: 18px;">
          <BaseGameTag
            v-for="tag in Vue.all_carsObj[car.rid].tags"
            :key="tag"
            :tag="tag" />
        </div>
        <div class="Row_DialogCardDual Space_TopPlus">
          <BaseCarStats :car="Vue.all_carsObj[car.rid]" />
        </div>
      </div>

    </div>
  </BaseDialog>
</template>

<script>
import BaseDialog from './BaseDialog.vue';
import BaseCard from './BaseCard.vue';
import BaseGameTag from './BaseGameTag.vue';
import BaseCarStats from './BaseCarStats.vue';
import Row from './Row.vue'; // CSS
import Car from './Car.vue'; // CSS
import { tdrStore } from '@/tdrStore.js';

export default {
  name: 'BaseCarDetailDialog',
  components: {
    BaseDialog,
    BaseCard,
    BaseGameTag,
    BaseCarStats
  },
  props: {
    active: {
      type: Boolean,
      default: false
    },
    car: {
      type: Object,
      default() {
        return {}
      }
    },
    tuneDialogCarIndex: {
      type: Number,
      default: 0
    },
    carDetailsList: {
      type: Array,
      default() {
        return []
      }
    },
    showMove: {
      type: Boolean,
      default: false
    },
    showDelete: {
      type: Boolean,
      default: false
    },
    showTunes: {
      type: Boolean,
      default: false
    },
    // challenges dashboard with My garage: the solvers stop using this car
    showAvoid: {
      type: Boolean,
      default: false
    },
    // a garage car with an edit: back as uploaded
    showRevert: {
      type: Boolean,
      default: false
    },
    externalController: {
      type: Boolean,
      default: false
    },
  },
  data() {
    return {
      Vue: Vue,
      T_S: tdrStore(),
      carClassColor: null
    }
  },
  watch: {
    active: function(newVal) {
      if (newVal) {
        Vue.carsCompile("R_Medals");
      }
    }
  },
  beforeMount() {},
  mounted() {},
  computed: {
    tuneDialogTunes() {
      if (!this.showTunes) return [];
      if (!this.car.rid) return [];

      let result = ["332", "323", "233", "111", "000"];
      return result;

      let carWithData = Vue.all_cacheObj[this.car.rid]?.data;
      if (!carWithData) return [];

      // let result = ["332", "323", "233"];
      if (carWithData && this.$store.state.showCustomTunes) {
        Object.keys( carWithData ).forEach(tune => {
          if (tune[0] !== "v" && !result.includes(tune)) {
            result.push(tune);
          }
        })
      };
      // if (this.tuneDialogCar.forceTune && !result.includes(this.tuneDialogCar.forceTune)) {
      //   result.push(this.tuneDialogCar.forceTune);
      // }

      if ((this.car.class === "S" || this.car.class === "A") && !result.includes("111")) result.push("111");

      if (this.mode === 'compare' && carWithData && this.$store.state.showDataFromPast) {
        Object.keys( carWithData ).forEach(tune => {
          if (tune[0] === "v") {
            result.push(tune);
          }
        })
      };
      return result;
    },
    tunesCount() {
      return {};
      if (!this.showTunes) return {};
      if (!this.car.rid) return {};

      let carWithData = Vue.all_cacheObj[this.car.rid]?.data;
      if (!carWithData) return {};

      let result = {};
      this.tuneDialogTunes.map(tune => {
        if (carWithData[tune]) {
          if (carWithData[tune].times) {
            result[tune] = Object.keys(carWithData[tune].times).filter(key => carWithData[tune].times[key] && carWithData[tune].times[key].t !== 0).length;
          }
        }
      })
      return result;
    }
  },
  methods: {
    getColor(color) {
      this.carClassColor = color;
      // console.log(color);
    },
    changeTuneCar(selectedTune) {
      if (!this.externalController) {
        if (selectedTune === this.car.selectedTune) {
          selectedTune = undefined
        }
        Vue.set(this.car, "selectedTune", selectedTune);
      }
      this.$emit("changed", selectedTune);
      // this.$emit("tune", selectedTune);
    },
    cogMove(isRight) {
      let current = this.tuneDialogCarIndex;
      let neww = current + (isRight ? 1 : -1);
      let one = this.carDetailsList[current];
      let two = this.carDetailsList[neww];

      Vue.set(this.carDetailsList, current, two);
      Vue.set(this.carDetailsList, neww, one);
      // this.tuneDialogCarIndex = neww;
      this.$emit("newIndex", neww);
      // this.tuneDialogCar = this.carDetailsList[neww];
      this.$emit("changed");
    },
    cogDelete() {
      if (!this.externalController) {
        Vue.set(this.carDetailsList, this.tuneDialogCarIndex, {});
        this.$emit("changed");
        this.$emit("close");
      };
      this.$emit("delete", this.tuneDialogCarIndex);
    },
    openCarFullDetail(car) {
      this.T_S._g_cFull.car = Vue.all_carsObj[car.rid];
      this.T_S._g_cFull.dialog = true;
      this.T_S._g_cFull.close = () => {
        this.T_S._g_cFull.dialog = false;
      };
      this.$emit("close");
    }
  },
}
</script>

<style>
.BaseCarDetailDialog_Layout {
  --height-h: 256px;
}
.BaseCarDetailDialog_Layout .Car_Header.Row_DialogCardCard {
  --width: 415px;
  --height: var(--height-h);
  --card-font-size: 19px;
  --card-g-height: var(--height-h);
  --card-g-heightraw: 256;
  border-radius: 11px;
  box-shadow: 0px 34px 28px -24px #00000050, 0px -24px 28px -24px #00000066;
}
.BaseCarDetailDialog_NoHeader .Main_ShortCutBoxButton {
  top: calc(var(--height-h) + 10px);
  z-index: 200;
}
.BaseCarDetailDialog_NoHeader .Row_DialogCardTags {
  margin-right: 40px;
}
</style>