<template>
  <div class="MainSwagger_Layout">
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Get user by name</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="username"
          type="normal"
          label="Username"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="getUserByName()">Send</button>
        <div class="MainSwagger_ButtonsRight">
          <button
            :class="{ D_Button_Loading: loading }"
            :disabled="loading || !username"
            class="D_Button D_ButtonDark TTT_Button"
            @click="addToGiveaway()">✅ giveaway</button>
          <button
            :class="{ D_Button_Loading: loading }"
            :disabled="loading || !username"
            class="D_Button D_ButtonDark TTT_Button"
            @click="addToGiveaway(true)">❌ giveaway</button>
        </div>
      </div>
      <div class="MainSwagger_Response">
        {{ usernameRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Get user by mail</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="getUserByMail()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ emailRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Set tier</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
        <BaseText
          v-model="tier"
          type="normal"
          label="Tier"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setTier()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ setTierRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Set mod</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setMod()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ setModRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Backup cars</div>
      <div class="MainSwagger_Fields">
        <textarea
          v-model="clearChangesArray"
          rows="6"
          class="Main_TextArea data-hj-allow"
          placeholder="clearChangesArray" />
        <BaseText
          v-model="pastVersion"
          type="normal"
          label="Past Version"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="backupCars()">Send</button>
      </div>
      <div class="MainSwagger_">Errors will cause infinite loading</div>
      <div class="MainSwagger_Response">
        {{ backupCarsRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Backend config</div>
      <div class="MainSwagger_Fields">
        <textarea
          v-model="configObj"
          rows="20"
          class="Main_TextArea data-hj-allow"
          placeholder="Config obj" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setConfig()">Send</button>
      </div>
      <div class="MainSwagger_">DailyVar===20 - day 16</div>
      <div class="MainSwagger_">DailyVar===21 - day 15</div>
      <div class="MainSwagger_Response">
        {{ setConfigRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Clubs obj</div>
      <div class="MainSwagger_Fields">
        <textarea
          v-model="clubsObj"
          rows="10"
          class="Main_TextArea data-hj-allow"
          placeholder="Clubs obj" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setClubsObj()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ setClubsObjRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Cars released to add</div>
      <div class="MainSwagger_Fields">
        <BaseCarList
          :list="carsReleasedToAdd"
          class="Main_TeamsCarsList"
          size="small"
        />
      </div>
      <div class="MainSwagger_">Released: {{ Vue.utils.releasedPrizes.length }} toAdd: {{ carsReleasedToAdd.length }}</div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setCarsReleasedToAdd()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ carsReleasedToAddRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Scan sessions</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="scanSession()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ scanSessionRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Backfill session email</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="backfill.writesPerSecond"
          type="normal"
          label="Writes per second"
          class="Space_Bottom"
          placeholder="1" />
        <BaseText
          v-model="backfill.readsPerSecond"
          type="normal"
          label="Reads per second (RCU)"
          class="Space_Bottom"
          placeholder="1" />
        <BaseText
          v-model="backfill.pageLimit"
          type="normal"
          label="Page limit"
          class="Space_Bottom"
          placeholder="100" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: backfill.busy }"
          :disabled="backfill.busy || backfillRunning"
          class="D_Button D_ButtonDark TTT_Button"
          @click="startBackfill(false)">Dry run</button>
        <button
          :class="{ D_Button_Loading: backfill.busy }"
          :disabled="backfill.busy || backfillRunning"
          class="D_Button D_ButtonDark TTT_Button"
          @click="startBackfill(true)">Start backfill</button>
        <div class="MainSwagger_ButtonsRight">
          <button
            :disabled="backfill.busy"
            class="D_Button D_ButtonDark TTT_Button"
            @click="refreshBackfillStatus()">Status</button>
          <button
            :disabled="backfill.busy || !backfillRunning"
            class="D_Button D_ButtonDark TTT_Button"
            @click="stopBackfill()">Stop</button>
        </div>
      </div>
      <div class="MainSwagger_">Restart-safe: after a dyno restart just run it again.</div>
      <div class="MainSwagger_">Dry run with missing: 0 → heroku config:set SESSIONS_EMAIL_INDEX=email-index</div>
      <div class="MainSwagger_Response">
        {{ backfill.res }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Set user confirmed</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setUserConfirmed()">Confirm user</button>
      </div>
      <div class="MainSwagger_Response">
        {{ userConfirmRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Unlogin all sessions</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="email"
          type="normal"
          label="E-mail"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="unloginAll()">Unlogin all</button>
      </div>
      <div class="MainSwagger_Response">
        {{ unloginAllRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Update car db memory</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="rid"
          type="normal"
          label="rid"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="setUpdateMemoryCar()">Update car</button>
      </div>
      <div class="MainSwagger_Response">
        {{ ridConfirmRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Track value</div>
      <div class="MainSwagger_Fields">
        <BaseText
          v-model="trackValue"
          type="normal"
          label="Track Value"
          class="Space_Bottom"
          placeholder="" />
      </div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="getTrackValue()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ trackValueRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Contest</div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="contest()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ contestRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Contest Rarity Discord</div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="contestRarity()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ contestRarityRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Update Git</div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="updateGit()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ gitRes }}
      </div>
    </div>
    <div class="MainSwagger_Box">
      <div class="MainSwagger_Title">Save db</div>
      <div class="MainSwagger_Buttons">
        <button
          :class="{ D_Button_Loading: loading }"
          :disabled="loading"
          class="D_Button D_ButtonDark TTT_Button"
          @click="saveDb()">Send</button>
      </div>
      <div class="MainSwagger_Response">
        {{ saveDbRes }}
      </div>
    </div>
    <button
      style="margin-top: 100px; margin-bottom: 50px;"
      class="D_Button D_ButtonDark"
      @click="$router.push({ name: 'MainCodeUtility' })">Go to code utils</button>
    <button
      style="margin-top: 20px; margin-bottom: 50px;"
      class="D_Button D_ButtonDark"
      @click="$router.push({ name: 'Records' })">Go to home</button>
  </div>
</template>

<script>
import BaseText from '@/components/BaseText.vue';
import BaseCarList from '@/components/BaseCarList.vue';

export default {
  name: 'MainSwagger',
  components: {
    BaseText,
    BaseCarList
  },
  props: {
    test: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      Vue: Vue,
      loading: false,
      user: null,
      username: null,
      usernameRes: null,
      email: null,
      emailRes: null,
      tier: null,
      setTierRes: null,
      setModRes: null,
      clearChangesArray: null,
      pastVersion: "20",
      backupCarsRes: null,
      scanSessionRes: null,
      contestRes: null,
      contestRarityRes: null,
      userConfirmRes: null,
      unloginAllRes: null,
      gitRes: null,
      saveDbRes: null,
      configObj: null,
      setConfigRes: null,
      clubsObj: null,
      setClubsObjRes: null,
      newEventName: null,
      newEventRes: null,
      rid: null,
      ridConfirmRes: null,
      trackValue: null,
      trackValueRes: null,
      carsReleasedToAdd: [],
      carsReleasedToAddRes: null,
      backfill: {
        writesPerSecond: "1",
        readsPerSecond: "1",
        pageLimit: "100",
        busy: false,
        res: null
      },

    }
  },
  watch: {},
  beforeMount() {

  },
  mounted() {
    this.getUser();
  },
  beforeDestroy() {
    clearInterval(this.backfillPoller);
  },
  computed: {
    backfillRunning() {
      return !!(this.backfill.res && this.backfill.res.running);
    }
  },
  methods: {
    getUser() {
      let vm = this;
      vm.loading = true;
      // user
      axios.get(Vue.preUrl + "/getUser")
      .then(res => {
        if (res.data.username !== "TiagoXavi") {
          this.$router.push({ name: 'Records' })
        }
        if (res.data.username) {
          this.user = res.data;
          this.getConfig();
          // picks up a backfill already running from an earlier visit
          this.refreshBackfillStatus(true);
        }
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });

    },
    getConfig() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrl + "/getConfig")
      .then(res => {
        vm.configObj = JSON.stringify(res.data, null, 4);
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });

    },
    getUserByName() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/getUserByUsernamelow", {
        username: this.username
      })
      .then(res => {
        this.usernameRes = res.data;
        this.email = (res.data[0] || {}).email
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    getUserByMail() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/getUserByEmail", {
        email: this.email
      })
      .then(res => {
        this.emailRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setTier() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/setTier", {
        email: this.email,
        tier: Number(this.tier)
      })
      .then(res => {
        this.setTierRes = res.data;
      })
      .catch(error => {
        // e.g. "Tier saved, but updating sessions failed: ..."
        this.setTierRes = (error.response && error.response.data) || null;
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setMod() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/setmod", {
        email: this.email
      })
      .then(res => {
        this.setModRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    backupCars() {
      let vm = this;
      vm.loading = true;

      let clearChangesArray = JSON.parse(this.clearChangesArray);

      axios.post(Vue.preUrl + "/backupCars", {
        clearChangesArray: clearChangesArray,
        pastVersion: this.pastVersion,
      })
      .then(res => {
        this.backupCarsRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    scanSession() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/scanSession", {
        email: this.email
      })
      .then(res => {
        this.scanSessionRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    contest() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrl + "/contest")
      .then(res => {
        this.contestRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    contestRarity() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrlCharlie + "/rarityContest")
      .then(res => {
        this.contestRarityRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setUserConfirmed() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/validateEmailToken", {
        email: this.email
      })
      .then(res => {
        this.userConfirmRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    unloginAll() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/deleteSession", {
        email: this.email
      })
      .then(res => {
        this.unloginAllRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setUpdateMemoryCar() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrl + "/carRefresh/" + this.rid)
      .then(res => {
        this.ridConfirmRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    getTrackValue() {
      let vm = this;
      vm.loading = true;

      let params = {
        track: this.trackValue
      };
      let parsed;
      try {
        parsed = JSON.parse(this.trackValue);
        params = {
          trackset: parsed
        };
      } catch (error) {
      }

      axios.post(Vue.preUrl + "/trackValue", params)
      .then(res => {
        this.trackValueRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    updateGit() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrl + "/updategit")
      .then(res => {
        this.gitRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    saveDb() {
      let vm = this;
      vm.loading = true;

      axios.get(Vue.preUrl + "/saveDb")
      .then(res => {
        this.saveDbRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setConfig() {
      let vm = this;
      vm.loading = true;

      let obj;
      let isParsed = false;
      try {
        obj = JSON.parse(this.configObj);
        isParsed = true;
      } catch (error) {
        
      }

      if (!isParsed) {
        this.setConfigRes = "Inválido parse"
        return;
      }

      axios.post(Vue.preUrl + "/setConfig", obj)
      .then(res => {
        this.setConfigRes = res.data;

        axios.get(Vue.preUrlCharlie + "/refreshConfig")
        .then(res => {
          this.setConfigRes = res.data + " - Charlie Refresh";
        })
        .catch(error => {
          vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
        })
        .then(() => {
          vm.loading = false;
        });

      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setClubsObj() {
      let vm = this;
      vm.loading = true;

      let obj;
      let isParsed = false;
      try {
        obj = JSON.parse(this.clubsObj);
        isParsed = true;
      } catch (error) {
        
      }

      if (!isParsed) {
        this.setClubsObjRes = "Inválido parse"
        return;
      }

      axios.post(Vue.preUrl + "/setClubsPredict", obj)
      .then(res => {
        this.setClubsObjRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    setNewEvent() {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/newEvent", {
        name: this.newEventName,
        hidden: true
      })
      .then(res => {
        this.newEventRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    addToGiveaway(remove = false) {
      let vm = this;
      vm.loading = true;

      axios.post(Vue.preUrl + "/modifyGiveaway", {
        username: this.username,
        remove: remove
      })
      .then(res => {
        this.usernameRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
    // /backfillSessionEmail runs as a background job on the server (about 2h at
    // 1 write/s); every call answers at once with its status or a message.
    // `silent` is for the 5s refresh: no busy flag, no snack on failure.
    backfillSessionEmail(body, silent = false) {
      let vm = this;
      if (!silent) vm.backfill.busy = true;

      return axios.post(Vue.preUrl + "/backfillSessionEmail", body)
      .then(res => {
        vm.backfill.res = res.data;
        return true;
      })
      .catch(error => {
        // 400s carry the job status too ("already running", "No backfill running")
        if (error.response && error.response.data) vm.backfill.res = error.response.data;
        if (!silent) vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
        return false;
      })
      .then(ok => {
        if (!silent) vm.backfill.busy = false;
        return ok;
      });
    },
    startBackfill(confirm) {
      this.backfillSessionEmail({
        confirm: confirm,
        writesPerSecond: Number(this.backfill.writesPerSecond) || 1,
        readsPerSecond: Number(this.backfill.readsPerSecond) || 1,
        pageLimit: Number(this.backfill.pageLimit) || 100
      }).then(ok => {
        if (ok) this.refreshBackfillStatus(true);
      });
    },
    stopBackfill() {
      this.backfillSessionEmail({ stop: true }).then(ok => {
        if (ok) this.refreshBackfillStatus(true);
      });
    },
    refreshBackfillStatus(silent = false) {
      return this.backfillSessionEmail({ status: true }, silent).then(ok => {
        this.pollBackfillWhileRunning(ok);
      });
    },
    pollBackfillWhileRunning(ok) {
      clearInterval(this.backfillPoller);
      if (!ok || !this.backfillRunning) return;
      this.backfillPoller = setInterval(() => {
        this.backfillSessionEmail({ status: true }, true).then(stillOk => {
          if (!stillOk || !this.backfillRunning) clearInterval(this.backfillPoller);
        });
      }, 5000);
    },
    setCarsReleasedToAdd() {
      let vm = this;

      let listOfRns = this.carsReleasedToAdd.map(rid => Vue.rn_to_rid.indexOf(rid));
      let isValid = true;
      listOfRns.forEach(rn => {
        if (Vue.utils.releasedPrizes.includes(rn)) {
          isValid = false;
          vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: `RN ${rn} already released`, type: "error" });
        }
      });
      if (!isValid) return;

      vm.loading = true;

      axios.post(Vue.preUrl + "/setReleasedPrizes", {
        listToAdd: this.carsReleasedToAdd
      })
      .then(res => {
        this.carsReleasedToAddRes = res.data;
      })
      .catch(error => {
        vm.$store.commit("DEFINE_SNACK", { active: true, error: true, text: error, type: "error" });
      })
      .then(() => {
        vm.loading = false;
      });
    },
  }
}
</script>

<style>
.MainSwagger_Layout {
  display: flex;
  flex-direction: column;
  gap: 60px;
  margin: 40px auto;
  max-width: 700px;
}
.MainSwagger_Title {
  color: rgb(var(--d-text-yellow));
  margin-bottom: 7px;
}
.MainSwagger_Response {
  word-break: break-word;
  font-family: monospace;
  white-space: pre;
  overflow: hidden;
  font-size: 14px;
}
.MainSwagger_Buttons {
  display: flex;
  gap: 10px;
}
.MainSwagger_ButtonsRight {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-grow: 1;
}
</style>