<template>
  <div class="BaseGarageEditCars_Box">
    <div v-if="title" class="BaseGarageEditCars_Title">
      <span>{{ title }}</span>
      <span v-if="showCount" class="BaseGarageEditCars_Count">{{ items.length }}</span>
    </div>
    <div class="BaseGarageEditCars_List">
      <button
        v-for="item in items"
        :key="item.id"
        :disabled="disabled"
        :class="`BaseGarageEditCars_Car_${item.type}${item.unsaved ? ' BaseGarageEditCars_Unsaved' : ''}`"
        class="D_Button D_ButtonDark D_ButtonDark2 BaseGarageEditCars_Car"
        @click="$emit('select', item)">
        <div class="BaseGarageEditCars_CardBox">
          <BaseCardMini
            :car="Vue.all_carsObj[item.car.rid]"
            :tuneText="tuneOf(item.car)"
          />
          <i v-if="item.type === 'deleted'" class="ticon-trash BaseGarageEditCars_Icon" aria-hidden="true"/>
          <span v-if="item.unsaved" class="BaseGarageEditCars_UnsavedDot"/>
        </div>
        <!-- edited: uploaded tune and new tune side by side -->
        <div v-if="item.type === 'edited'" class="BaseGarageEditCars_Tunes">
          <span class="BaseGarageEditCars_TuneOld">{{ tuneOf(item.upload) }}</span>
          <i class="ticon-arrow_left_3 BaseGarageEditCars_TuneArrow" aria-hidden="true"/>
          <!-- <span class="BaseGarageEditCars_TuneNew">{{ tuneOf(item.car) }}</span> -->
        </div>
      </button>
      <slot />
    </div>
  </div>
</template>

<script>
import BaseCardMini from './BaseCardMini.vue';

// A list of garage cars with their edit (see garageEdits mixin): items [{ id, type, car, upload, unsaved }],
// type "created" | "edited" | "deleted" | "uploaded". The default slot goes after the cars
export default {
  name: 'BaseGarageEditCars',
  components: {
    BaseCardMini
  },
  props: {
    items: {
      type: Array,
      default() {
        return []
      }
    },
    title: {
      type: String,
      default: ""
    },
    showCount: {
      type: Boolean,
      default: true
    },
    disabled: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      Vue: Vue
    }
  },
  methods: {
    tuneOf(car) {
      return car.tun || car.tunZ;
    }
  },
}
</script>

<style>
.BaseGarageEditCars_Box {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
}
.BaseGarageEditCars_Title {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  opacity: 0.5;
}
.BaseGarageEditCars_Count {
  font-weight: bold;
}
.BaseGarageEditCars_List {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 5px;
  padding: 10px;
  box-sizing: border-box;
  background-color: rgba(0,0,0,.1);
  min-height: 66px;
  position: relative;
}
.D_Button.BaseGarageEditCars_Car {
  padding: 2px;
}
.BaseGarageEditCars_CardBox {
  position: relative;
}
.BaseGarageEditCars_Icon {
  position: absolute;
  top: 2px;
  right: 2px;
  font-size: 11px;
  padding: 2px;
  border-radius: 3px;
  background-color: #2f2f2f;
}
.BaseGarageEditCars_Car_created {
  background-color: rgba(95, 181, 0, 0.5);
}
.BaseGarageEditCars_Car_created .BaseGarageEditCars_Icon {
  color: rgb(var(--d-text-green));
}
.BaseGarageEditCars_Car_deleted .BaseGarageEditCars_Icon {
  color: rgb(var(--d-text-red2));
}
.BaseGarageEditCars_Car_deleted .BaseCardMini_CarCard {
  opacity: 0.35;
  filter: grayscale(1);
}
/* a change not saved yet */
.BaseGarageEditCars_UnsavedDot {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background-color: rgb(var(--d-text-yellow));
  box-shadow: 0 0 0 2px #2f2f2f;
}
.BaseGarageEditCars_Tunes {
  display: flex;
  align-items: flex-start;
  gap: 2px;
  margin: 1px 1px 4px 3px;
  font-family: 'Roboto Condensed', sans-serif;
  align-self: end;
  flex-direction: column;
}
.BaseGarageEditCars_TuneOld {
  font-size: 14px;
  opacity: 0.6;
  color: rgb(var(--d-text-red2));
}
.BaseGarageEditCars_TuneArrow {
  font-size: 10px;
  opacity: 0.6;
}
.BaseGarageEditCars_TuneNew {
  font-size: 16px;
  font-weight: bold;
  color: rgb(var(--d-text-green));
}
.BaseGarageEditCars_Gear {
  position: absolute;
  top: -6px;
  right: -6px;
  border-radius: 33px;
  z-index: 1;
}
</style>
