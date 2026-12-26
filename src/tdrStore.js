import { defineStore } from 'pinia'

// this.T_S.counter = 1; >>> to update 1 property
// this.T_S.$patch({...}); >>> to update 2+ property at same time
export const tdrStore = defineStore('main', {

  state: () => ({
    counter: 0,
    name: 'Tiago',
    mainParams: null,
    _g_carPicker: {
      dialog: false,
      dialogLoad: false,
      keepMemory: false,
      filterOnly: false,
      requirementFilter: false,
      filter: {},
      filter2: {},
      filter3: {},
      useWhatFilter: 0,
      filterString: null,
      sortEnabled: false,
      enableCounters: false,
      type: null,
      index: null,
      addCar: () => {},
      clearFilterUpdate: () => {},
      useFilter: () => {},
      dual: () => {},
      config: {},
    },
    _g_track: {
      dialog: false,
      mode: "",
      onlyCampaign: false,
      customCodes: [],
      close: () => {},
      toggleTrack: () => {},
      pushCpSuggest: () => {},
      campaignTrackCodes: () => {}
    },
    _g_car: {
      dialog: false,
      car: {},
      tuneDialogCarIndex: 0,
      carDetailsList: [],
      showMove: false,
      showDelete: false,
      showTunes: false,
      showAvoid: false,
      showRevert: false,
      externalController: false,
      close: () => {},
      changed: () => {},
      newIndex: () => {},
      delete: () => {},
      avoid: () => {},
      revert: () => {}
    },
    _g_cFull: {
      dialog: false,
      car: {},
      tuneDialogCarIndex: 0,
      carDetailsList: [],
      showMove: false,
      showTunes: false,
      close: () => {},
      changed: () => {},
      newIndex: () => {}
    },

    _match: null, //MainMatchSimulator
    _Mcars: null, //MainCars
    _Mtracks: null, //MainTracks
    _user: null,
    _lastest: null,
  }),

  getters: {
    doubleCounter: (state) => state.counter * 2,
    doubleCounterPlusOne() {
      return this.doubleCounter + 1
    },
  },

  actions: {
    reset() {
      this.counter = 0
    },
    miniCarClick(car, carObj) {

      this._g_cFull.car = Vue.all_carsObj[car.rid];
      this._g_cFull.dialog = true;
      this._g_cFull.close = () => {
        this._g_cFull.dialog = false;
      };

      
    }
  },

})