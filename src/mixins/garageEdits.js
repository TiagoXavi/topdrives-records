import Vue from 'vue';

// a tune to the garage format, upgrades per stat: "332" to "996". One already in it ("969", "333") stays
function tuneToTunZ(tune) {
  if (tune === "333" || !/^[0-3]{3}$/.test(tune)) return tune;
  return tune.split("").map(x => Number(x) * 3).join("");
}

// The garage edits (see garageObj in filters/index.js): the lists of edited cars and the car dialog that edits
// a garage car. A change is in use at once, saved in the server later: garageEditSave (a save button), or the
// component's garageEditChanged after each change. For components with T_S (tdrStore)
export default {
  computed: {
    // { created, edited, deleted }, items for BaseGarageEditCars (see garageEditItem)
    garageEditLists() {
      let edits = Vue.garageObj.edits;
      let lists = { created: [], edited: [], deleted: [] };
      Object.keys(edits).forEach(id => {
        let item = this.garageEditItem(id);
        if (item && lists[item.type]) lists[item.type].push(item);
      });
      return lists;
    },
    garageEditListAll() {
      return [...this.garageEditLists.created, ...this.garageEditLists.edited, ...this.garageEditLists.deleted];
    },
    // the changes not saved yet, one per car
    garageEditUnsaved() {
      return Vue.garageEditsDiff(Vue.garageObj.saved, Vue.garageObj.edits);
    }
  },
  methods: {
    // a car of the garage by its id: { id, type, car, upload, unsaved }. car is how the garage has it now (for a
    // deleted one, as uploaded), upload the uploaded car. type "created" | "edited" | "deleted" | "uploaded".
    // unsaved: its change is not saved yet. null when not in the garage: an edit of a car the last upload
    // doesn't have
    garageEditItem(id) {
      let edit = Vue.garageObj.edits[id];
      let upload = Vue.garageUpload.byHid[id] || null;
      let unsaved = !Vue.sameGarageEdit(Vue.garageObj.saved[id], edit);

      if (edit && edit.created) {
        let car = Vue.garageByHid[id];
        return car ? { id, type: "created", car, upload: null, unsaved } : null;
      }
      if (!upload) return null;
      if (edit && edit.deleted) return { id, type: "deleted", car: upload, upload, unsaved };
      if (edit && edit.tunZ && Vue.garageByHid[id]) return { id, type: "edited", car: Vue.garageByHid[id], upload, unsaved };
      return { id, type: "uploaded", car: upload, upload, unsaved };
    },
    // after each change: a component that saves on its own does it here
    garageEditChanged() {},
    // a change in use now (see Vue.addGarageEdit). Returns the id of the car, or null when it can't be done
    garageEditApply(change) {
      let id;
      try {
        id = Vue.addGarageEdit(change);
      } catch (error) {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error.message,
          type: "error"
        });
        return null;
      }
      this.garageEditChanged();
      return id;
    },
    // saves the changes not saved yet (see Vue.saveGarageEdits). Resolves the response, or null when there
    // was nothing to save or it failed (the changes stay, not saved)
    garageEditSave(successText) {
      return Vue.saveGarageEdits()
      .then(data => {
        if (!data) return null;
        // this.$store.commit("START_LOGROCKET", {});
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          correct: true,
          text: successText || this.$t("m_saveSuccess"),
          type: "success",
          time: 1500
        });
        return data;
      })
      .catch(error => {
        console.log(error);
        this.$store.commit("DEFINE_SNACK", {
          active: true,
          error: true,
          text: error.response?.data?.message || error,
          type: "error"
        });
        if ((error.response || {}).status === 401) {
          this.$store.commit('OPEN_LOGIN');
        }
        return null;
      });
    },
    // back to the saved edits
    garageEditDiscard() {
      Vue.discardGarageEdits();
    },
    // the tune of an uploaded car (its uploaded tune undoes the edit) or of a created car
    garageEditTune(id, tune) {
      return this.garageEditApply({ action: "tune", id, tunZ: tuneToTunZ(tune) });
    },
    // a new car in the garage, 000 by default. Returns its id
    garageEditCreate(rid, tune) {
      return this.garageEditApply({ action: "create", rid, tunZ: tuneToTunZ(tune || "000") });
    },
    // "New car": the picker without My garage, the car picked goes in the garage as 000
    garageEditPickNew() {
      this.garageEditPickCar({}, car => this.garageEditCreate(car.rid));
    },
    // "Edit car": the picker with My garage forced on, every copy's tune listed. The dialog of the copy picked
    // (copies with the same tune are the same car to edit)
    garageEditPickEdit() {
      this.garageEditPickCar({ garageEdit: true }, car => {
        let copies = Vue.garageByRid[car.rid] || [];
        let copy = copies.find(hCar => (hCar.tun || hCar.tunZ) === car.selectedTune) || copies[0];
        if (copy) this.garageEditOpenCar(copy.cardRecordId);
      });
    },
    // the car dialog of a garage car: tunes, trash (an uploaded car is deleted, a created one removed) and
    // undo (an uploaded car with an edit back as uploaded)
    garageEditOpenCar(id) {
      let item = this.garageEditItem(id);
      if (!item) return;

      let vm = this;
      let isDeleted = item.type === "deleted";
      let close = () => {
        vm.T_S.$patch((state) => {
          state._g_car.dialog = false;
        });
      };

      this.T_S.$patch((state) => {
        state._g_car.car = { rid: item.car.rid, selectedTune: item.car.tun || undefined };
        state._g_car.tuneDialogCarIndex = 0;
        state._g_car.carDetailsList = [];
        state._g_car.showMove = false;
        state._g_car.showDelete = !isDeleted;
        state._g_car.showTunes = !isDeleted;
        state._g_car.showAvoid = false;
        state._g_car.showRevert = item.type === "edited" || isDeleted;
        state._g_car.externalController = true;
        state._g_car.close = close;
        state._g_car.changed = (tune) => {
          if (!tune || tune === vm.T_S._g_car.car.selectedTune) return;
          if (!vm.garageEditTune(id, tune)) return;
          vm.T_S._g_car.car.selectedTune = tune;
          let now = vm.garageEditItem(id);
          vm.T_S._g_car.showRevert = !!now && now.type === "edited";
        };
        state._g_car.newIndex = () => {};
        state._g_car.delete = () => {
          close();
          vm.garageEditApply({ action: "delete", id });
        };
        state._g_car.avoid = () => {};
        state._g_car.revert = () => {
          close();
          vm.garageEditApply({ action: "revert", id });
        };
      });
      this.$nextTick().then(() => {
        this.T_S._g_car.dialog = true;
      });
    },
    // the car picker, closed when a car is picked: onPick({ rid, selectedTune }). config of BaseFilterDialog
    // (My garage). A new list each time, the garage changes between them
    garageEditPickCar(config, onPick) {
      this.T_S.$patch((state) => {
        state._g_carPicker.dialogLoad = true;
        state._g_carPicker.filter = {};
        state._g_carPicker.filter2 = false;
        state._g_carPicker.filter3 = false;
        state._g_carPicker.filterOnly = false;
        state._g_carPicker.requirementFilter = false;
        state._g_carPicker.useWhatFilter = 0;
        state._g_carPicker.sortEnabled = true;
        state._g_carPicker.keepMemory = false;
        state._g_carPicker.enableCounters = false;
        state._g_carPicker.type = "carPicker";
        state._g_carPicker.index = null;
        state._g_carPicker.addCar = (car) => {
          this.T_S._g_carPicker.dialog = false;
          onPick(car);
        };
        state._g_carPicker.clearFilterUpdate = () => {};
        state._g_carPicker.useFilter = () => {};
        state._g_carPicker.dual = () => {};
        state._g_carPicker.config = config;
      });
      this.$nextTick().then(() => {
        this.T_S._g_carPicker.dialog = true;
      });
    }
  }
}
