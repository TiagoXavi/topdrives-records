import tracks_factor from '../database/tracks_factor.json';
import all_cars from '../database/cars_final.json';
import tracksRepo from '../database/tracks_repo.json';
import tracksPerc from '../database/tracks_perc.json';
import rn_to_rid from '../database/rn_to_rid.json';
import rn_to_track from '../database/rn_to_track.json';
import R_TrackWeights from '../compilations/R_TrackWeights.json';
import Vue from 'vue';

const classes = ["F","E","D","C","B","A","S"];
const classesColors = ["#878787","#76F273","#1CCCFF","#FFF62B","#FF3538","#8C5CFF","#FFAF17"];
const classesColorsRgb = ["135, 135, 135", "118, 242, 115", "28, 204, 255", "255, 246, 43", "255, 53, 56", "140, 92, 255", "255, 175, 23"];

const countrys = ['France', 'Sweden', 'Germany', 'Croatia', 'UK', 'Italy', 'Japan', 'USA', 'Netherlands', 'Austria', 'Australia'];
const letter = ['FR', 'SE', 'DE', 'HR', 'UK', 'IT', 'JP', 'US', 'NL', 'AT', 'AU'];
const bumpTracks = {
  csMed: true,
  csSmall: true,
  moto: true,
  oceanCity: true,
  speedbump14km: true,
  speedbump12km: true,
  speedbump1km: true,
  dockCity: true,
  miStreets2: true,
  csMedZ50: true,
  csSmallZ50: true,
  oceanCityZ50: true,
  tusBump: true,
  mojFreeway: true,
  mojExtended: true,
  mojMile2Bump: true,
  desertHill: true,
  desertRallyDirt: true
}
const bumpTracksHigh = {
  moto: true,
  desertRallyDirt: true,
}
const dragTracks = [
  "testBowl",
  "testBowlr",
  "drag170",
  "drag150",
  "drag100150",
  "drag50150",
  "mile1",
  "mile1r",
  "mile1H50",
  "mile1H60",
  "mile1H70",
  "mile1Z50",
  "mileOne50",
  "mileOne60",
  "drag30130",
  "drag75125",
  "drag150b",
  "drag124",
  "drag120",
  "hClimb",
  "hClimbr",
  "miCauseDrag",
  "oceanLongDrag",
  "runwayDrag",
  "tokyoDrag",
  "mile2",
  "mile2Z50",
  "mojMile2",
  "trLapsDrag",
  "nwDrag",
  "speedbump1km",
  "drag62",
  "drag60b",
  "drag60",
  "waterDrag",
  "miBeachDrag",
  "mile4",
  "mile4r",
  "mojMile4",
  "rosDrag",
  "speedbump12km",
  "speedbump14km",
  "oceanShortDrag",
  "jpDrag",
  "drag100",
  "drag100b",
  "drag200"
];
var ignore50points = false;

function resolveClass(rq, classe, type, rgb = false) {
    let resultClass;

    if (classe) {
        resultClass = classes.indexOf(classe);
    } else {
        if (rq < 20) resultClass = 0;
        else if (rq < 30) resultClass = 1;
        else if (rq < 40) resultClass = 2;
        else if (rq < 50) resultClass = 3;
        else if (rq < 65) resultClass = 4;
        else if (rq < 80) resultClass = 5;
        else resultClass = 6;
    }
    if (type === "letter") return classes[resultClass];
    if (type === "color" && !rgb) return classesColors[resultClass];
    if (type === "color" && rgb) return classesColorsRgb[resultClass];
}
// A full tune has 24 upgrades (max): 332/323/233 in 323 notation, 996/969/699 in 969 notation.
// More than 33% of them shows 1 star, more than 66% shows 2 stars, only a full tune shows 3.
const TUNE_MAX_UPGRADES = 24;

function resolveTuneStars(tune) {
    if (typeof tune !== 'string') return 0;
    // strips the old car version prefix ("v12") so it is not read as tune digits
    let match = tune.replace(/^v\d\d/, '').match(/\d{3}/);
    if (!match) return 0;

    let digits = match[0];
    // in 969 notation each digit already counts the upgrades, in 323 notation each digit is worth 3
    let is969 = digits === "333" || /[4-9]/.test(digits);
    let upgrades = digits.tuneSum() * (is969 ? 1 : 3);

    if (upgrades >= TUNE_MAX_UPGRADES) return 3;
    if (upgrades > TUNE_MAX_UPGRADES * 0.66) return 2;
    if (upgrades > TUNE_MAX_UPGRADES * 0.33) return 1;
    return 0;
}
function resolveTuneStarsClass(tune) {
    return `Car_Stars${resolveTuneStars(tune)}`;
}
function carPhoto(car) {
    // try {
        if (typeof car === "object") {
            // if (car.photoId) {
            //     return '/incoming_pics/' + car.photoId + '.jpg';
            // }
            return '/imgs_final/' + decodeURI(car.rid) + '.jpg';
            // return '/imgs_final/' + decodeURI(car.rid$ || car.rid) + '.jpg';
        }
        if (typeof car === "string") {
            return '/imgs_final/' + decodeURI(car) + '.jpg';
        }
        return ": ";
    // } catch (error) {
    //     return ": "                
    // }
}

var resolvedRids = {};
var guidToRid = {};
const statsParse = { topSpeed: 0, acel: 1, hand: 2 };
const cacheCars = Vue.observable({});
const timesCache = Vue.observable({});
const statsCache = Vue.observable({});
const R_Medals = {};
const unreleased = Vue.observable([]);
const utils = Vue.observable({
    loading: false,
    cacheLoading: false,
    statsLoading: false,
    R_MedalsLoaded: false,
    R_MedalsNicheLoaded: false,
    R_MedalsOldLoaded: false,
    R_CarsReleaseDateLoaded: false,
    d_: {
      downloadCount: 0,
      statsCount: 0
    },
    altKey: false,
    windowWidth: 0,
    wBody: 0,
    hBody: 0,
    releasedPrizes: [],
    rnsDownloading: [],
    statsDownloading: [],
    giveawayUsers: [],
    lastestcars: [],
    statistics: {},
    highlightsUsers: {
      "bcp_": 'mod',
      "TiagoXavi": 'mod',
      "Bigredmachine": 'mod',
      "duck": 'mod',
      "HansKasai": 'mod',
      "fiero": 'mod',
      "L1ZVRD": 'mod',
      "rei348": 'mod',
      "Enginn": 'mod',
      "vel_8": 'mod',
      "Ansami_MH": 'mod',
      "RenMasamune": 'mod',
      "boliveira82": 'mod',
      "ELtotheLIS": 'mod',
      "CapSora": 'mod',
      "Skapis": 'mod',
      "Draugr": 'mod',
      "TopDrives": 'mod',
      "Asaneon": 'mod',
      "Dennis": 'mod',
      "MichaelB": 'mod',
      "Leafclaw": 'mod',
      "biava": 'mod',
      "artkatt": 'mod',
      "Chachisco": 'mod',
      "Bramdal": 'mod',

      "mrtn": "w1",
      "Kabash": "w2",
      "G1anluca": "w3"
    },
    tracksWeight: {}
});
// The user's garage as every page uses it: the uploaded garage (garageUpload) with its edits applied.
// Edits are overrides kept in the server (column "edits" of the garage, see /saveGarageEdits in the backend),
// { [id]: edit }:
//   uploaded car (id = cardRecordId): { tunZ } other tune, or { deleted: true }
//   created car (new id, "n" + hex):  { created: true, rid, tunZ, date }
// garageObj.edits are the ones in use: the saved ones (garageObj.saved) with the changes not saved yet.
// A change is applied at once (addGarageEdit), saveGarageEdits sends the cars changed since the last save
const GARAGE_EDITS_MAX = 500; // as the backend
const garageByRid = {};
const garageByHid = {};
const garageUpload = { deck: [], byHid: {}, year: null };
const garageObj = Vue.observable({
  loading: false,
  loaded: false,
  edits: {},
  saved: {},
  saving: false
});
let garageEditsRefreshed = false;
let garageEditsSaving = null; // the save request in flight

// garageByRid and garageByHid from the uploaded cars and garageObj.edits. The uploaded cars are not changed:
// an edited one is a copy
function applyGarageEdits() {
  Object.keys(garageByRid).forEach(key => delete garageByRid[key]);
  Object.keys(garageByHid).forEach(key => delete garageByHid[key]);
  let edits = garageObj.edits;

  function push(car) {
    if (!garageByRid[car.rid]) garageByRid[car.rid] = [];
    garageByRid[car.rid].push(car);
    garageByHid[car.cardRecordId] = car;
  }

  garageUpload.deck.forEach(hCar => {
    let edit = edits[hCar.cardRecordId];
    if (edit && edit.deleted) return;
    if (!edit || !edit.tunZ) return push(hCar);
    push({ ...hCar, tunZ: edit.tunZ, tun: Vue.resolveTune(edit.tunZ), edited: true });
  });

  Object.keys(edits).forEach(id => {
    let edit = edits[id];
    if (!edit.created || !resolvedRids[edit.rid]) return;
    push({
      cardRecordId: id,
      rid: edit.rid,
      date: edit.date,
      tunZ: edit.tunZ,
      tun: Vue.resolveTune(edit.tunZ),
      cW: 0,
      cL: 0,
      cD: 0,
      created: true
    });
  });
}

// a change of the edits, as the backend applies it (changeGarageEdits there). Returns new edits, throws when
// it can't be done. change:
//   { action: "tune", id, tunZ }      an uploaded car with another tune (its uploaded tune undoes it), or a created car's
//   { action: "delete", id }          an uploaded car is deleted, a created car is removed
//   { action: "revert", id }          an uploaded car back as uploaded
//   { action: "create", id, rid, tunZ }
//   { action: "clear" }               no edits (not sent: saving sends each car changed)
function changeGarageEdits(edits, change) {
  let id = change.id;
  let next = { ...edits };

  if (change.action === "clear") return {};

  if (change.action === "create") {
    next[id] = { created: true, rid: change.rid, tunZ: change.tunZ, date: new Date().toISOString() };

  } else if (next[id] && next[id].created) {
    if (change.action === "tune") next[id] = { ...next[id], tunZ: change.tunZ };
    if (change.action === "delete") delete next[id];

  } else {
    let car = garageUpload.byHid[id];
    if (!car) throw new Error("Car not found");

    if (change.action === "tune") {
      if (change.tunZ === car.tunZ) delete next[id];
      else next[id] = { tunZ: change.tunZ };
    }
    if (change.action === "delete") next[id] = { deleted: true };
    if (change.action === "revert") delete next[id];
  }

  if (Object.keys(next).length > GARAGE_EDITS_MAX) throw new Error(`Max ${GARAGE_EDITS_MAX} garage edits`);
  return next;
}

// the same edit (the server may keep the keys in other order, and dates its created cars)
function sameGarageEdit(a, b) {
  if (!a || !b) return !a && !b;
  return !!a.created === !!b.created && !!a.deleted === !!b.deleted && a.tunZ === b.tunZ && a.rid === b.rid;
}

// the changes that make the edits "from" into "to": one per car changed
function garageEditsDiff(from, to) {
  let changes = [];
  let ids = new Set([...Object.keys(from), ...Object.keys(to)]);

  ids.forEach(id => {
    let a = from[id];
    let b = to[id];
    if (sameGarageEdit(a, b)) return;

    if (!b) changes.push({ action: a.created ? "delete" : "revert", id });
    else if (b.created) changes.push({ action: "create", id, rid: b.rid, tunZ: b.tunZ });
    else if (b.deleted) changes.push({ action: "delete", id });
    else changes.push({ action: "tune", id, tunZ: b.tunZ });
  });
  return changes;
}

// the changes not saved yet
function garageEditsUnsaved() {
  return garageEditsDiff(garageObj.saved, garageObj.edits);
}

// changes over edits, skipping the ones that can't be done any more (a car not in a new upload)
function changeGarageEditsAll(edits, changes) {
  changes.forEach(change => {
    try {
      edits = changeGarageEdits(edits, change);
    } catch (error) {
      console.log("Garage edit skipped:", change, error.message);
    }
  });
  return edits;
}

// a change in use at once, saved later (saveGarageEdits). Returns the id of the car (a created one's is new),
// throws when it can't be done
function addGarageEdit(change) {
  if (change.action === "create") {
    let id;
    do {
      id = "n" + Array.from(window.crypto.getRandomValues(new Uint8Array(5)), x => x.toString(16).padStart(2, "0")).join("");
    } while (garageObj.edits[id] || garageObj.saved[id]);
    change = { ...change, id };
  }
  garageObj.edits = changeGarageEdits(garageObj.edits, change);
  applyGarageEdits();
  return change.id || null;
}

// back to the saved edits
function discardGarageEdits() {
  garageObj.edits = { ...garageObj.saved };
  applyGarageEdits();
}

// the edits in the server now: the saved ones. The changes made over "base" not saved yet go over them
function setSavedGarageEdits(saved, base) {
  let unsaved = garageEditsDiff(base, garageObj.edits);
  garageObj.saved = saved || {};
  garageObj.edits = changeGarageEditsAll({ ...garageObj.saved }, unsaved);
  applyGarageEdits();

  // the cached garage keeps them too
  try {
    let cached = JSON.parse(window.localStorage.getItem('cacheGarage'));
    // cacheGarage may be the last garage of other user seen
    if (cached && cached.value && window.user && cached.u === window.user.username) {
      cached.edits = garageObj.saved;
      window.localStorage.setItem('cacheGarage', JSON.stringify(cached));
    }
  } catch (error) {
    console.log("Error saving garage edits to cacheGarage:", error);
  }
}

// saves the changes not saved yet, one request. Resolves { edits }, or null when there was nothing to save.
// A change made while saving stays not saved
function saveGarageEdits() {
  // after the one in flight: it may not have the last changes
  if (garageEditsSaving) return garageEditsSaving.catch(() => {}).then(() => saveGarageEdits());

  let changes = garageEditsUnsaved();
  if (changes.length === 0) return Promise.resolve(null);

  let sent = garageObj.edits;
  garageObj.saving = true;
  let request = window.axios.post(Vue.preUrl + "/saveGarageEdits", { changes })
  .then(res => {
    setSavedGarageEdits(res.data.edits, sent);
    return res.data;
  });
  garageEditsSaving = request;

  let done = () => {
    garageEditsSaving = null;
    garageObj.saving = false;
  };
  request.then(done, done);
  return request;
}

// a garage from the cache may have old edits (made in another browser): gets them once per page load
function refreshGarageEdits() {
  if (garageEditsRefreshed) return;
  garageEditsRefreshed = true;

  window.axios.post(Vue.preUrl + "/getGarageEdits").then(res => {
    setSavedGarageEdits(res.data.edits || {}, garageObj.saved);
  }).catch(error => {
    console.log(error);
  });
}

// leaving the site with changes not saved
window.addEventListener("beforeunload", e => {
  if (garageEditsUnsaved().length === 0) return;
  e.preventDefault();
  e.returnValue = "";
});

const brands = {
  "Abarth": "Abarth",
  "AC": "AC",
  "Acura": "Acura",
  "Alfa": "Alfa_Romeo",
  "Alpine": "Alpine",
  "AMC": "AMC",
  "Apollo": "Apollo",
  "Arash": "Arash",
  "Ariel": "Ariel",
  "Aston_Martin": "Aston_Martin",
  "Audi_\(Auto_Union\)": "Audi_\(Auto_Union\)",
  "Audi": "Audi",
  "Austin-Healey": "Austin-Healey",
  "Austin": "Austin",
  "AutomobiliPininfarina": "Pininfarina",
  "Autozam": "Autozam",
  "BAC": "BAC",
  "Bentley": "Bentley",
  "Bizzarrini": "Bizzarrini",
  "BMW": "BMW",
  "Brabham": "Brabham",
  "Bristol": "Bristol",
  "Bufori": "Bufori",
  "Bugatti": "Bugatti",
  "Buick": "Buick",
  "Cadillac": "Cadillac",
  "Caterham": "Caterham",
  "Chevrolet": "Chevrolet",
  "Chrysler": "Chrysler",
  "Citroen": "Citroen",
  "Datsun": "Datsun",
  "DeTomaso": "De_Tomaso",
  "DMC": "DMC",
  "Dodge": "Dodge",
  "Donkervoort": "Donkervoort",
  "Drako": "Drako",
  "DS": "DS",
  "Eagle": "Eagle",
  "Farboud": "Farboud",
  "Fiat": "Fiat",
  "Ford": "Ford",
  "Geo": "Geo",
  "Ginetta": "Ginetta",
  "Giocattolo": "Giocattolo",
  "GMC": "GMC",
  "Gumpert": "Gumpert",
  "Hennessey": "Hennessey",
  "Holden": "Holden",
  "Honda": "Honda",
  "Hudson": "Hudson",
  "Hummer": "Hummer",
  "Hyundai": "Hyundai",
  "Infiniti": "Infiniti",
  "Jaguar": "Jaguar",
  "Koenigsegg": "Koenigsegg",
  "KTM": "KTM",
  "Lamborghini": "Lamborghini",
  "Lancia": "Lancia",
  "Landrover": "Land_Rover",
  "Lincoln": "Lincoln",
  "Lotus": "Lotus",
  "Maserati": "Maserati",
  "Matra": "Matra",
  "Maybach": "Maybach",
  "Mazda": "Mazda",
  "Mazdaspeed": "Mazdaspeed",
  "McLaren": "McLaren",
  "McMurtry": "McMurtry",
  "Mercedes-AMG": "Mercedes-AMG",
  "Mercedes-Benz": "Mercedes-Benz",
  "Mercury": "Mercury",
  "MG": "MG",
  "Mini": "Mini",
  "Mitsubishi": "Mitsubishi",
  "Mitsuoka": "Mitsuoka",
  "Morgan": "Morgan",
  "Nissan": "Nissan",
  "Oldsmobile": "Oldsmobile",
  "Opel": "Opel",
  "Pagani": "Pagani",
  "Peugeot": "Peugeot",
  "Plymouth": "Plymouth",
  "Pontiac": "Pontiac",
  "Porsche": "Porsche",
  "Radical": "Radical",
  "Ram": "RAM",
  "RangeRover": "Range_Rover",
  "RenaultSport": "Renault_Sport",
  "Renault": "Renault",
  "Rezvani": "Rezvani",
  "Rimac": "Rimac",
  "Rolls-Royce": "Rolls-Royce",
  "Rover": "Rover",
  "RUF": "RUF",
  "Saleen": "Saleen",
  "Saturn": "Saturn",
  "SCG": "SCG",
  "Shelby": "Shelby",
  "Skoda": "Skoda",
  "Smart": "Smart",
  "Spyker": "Spyker",
  "Subaru": "Subaru",
  "Suzuki": "Suzuki",
  "Talbot": "Talbot",
  "TVR": "TVR",
  "Ultima": "Ultima",
  "Vauxhall": "Vauxhall",
  "Volkswagen": "Volkswagen",
  "Volvo": "Volvo",
  "W Motors": "W_Motors",
  "Zenos": "Zenos",
  "Zenvo": "Zenvo",
  "Morris": "Morris",
  "Radford": "Radford"
}

const archivedBrands = [
  "McLaren"
]

const importantTags = [
  "LiveOps 0",
  // "LiveOps 2",
  // "LiveOps 3",
  // "LiveOps 4",
  // "LiveOps 5",
  "Tri-Series",
  "Tri-Series-Final",
  "Endurance",
  "GT-Series"
]

const extraTunes = [
  "112",
  "121",
  "211",
  "122",
  "212",
  "221",
  "222",
  "113",
  "131",
  "311",
  "312",
  "321",
  "213",
  "231",
  "123",
  "132",
  "223",
  "232",
  "322",
  "133",
  "313",
  "331"
]

const inventory = Vue.observable({});
const packs = Vue.observable({});

function updateInventory(newInventory) {
  if (!newInventory) return;
  Object.keys(newInventory).forEach(key => {
    Vue.set(inventory, key, newInventory[key]);
  });
  console.log(inventory);
}
function updatePacks(newPacks) {
  if (!newPacks) return;
  Object.keys(newPacks).forEach(key => {
    Vue.set(packs, key, newPacks[key]);
  });
  console.log(packs);
}



let limit = all_cars.length; // 5700 items
for (let Z = 0; Z < limit; Z++) {
    resolvedRids[all_cars[Z].rid] = all_cars[Z];
    resolvedRids[all_cars[Z].rid].color = resolveClass(all_cars[Z].rq, all_cars[Z].class, "color");
    resolvedRids[all_cars[Z].rid].colorRgb = resolveClass(all_cars[Z].rq, all_cars[Z].class, "color", true);
    resolvedRids[all_cars[Z].rid].photo = carPhoto(all_cars[Z]);
    guidToRid[all_cars[Z].guid] = all_cars[Z].rid;
}


function resolveTracksetGroup(tracksetGroup) {
  let resolvedTrackset = JSON.parse(JSON.stringify(tracksetGroup));

  resolvedTrackset = resolvedTrackset.map(trackset => {
    return trackset.map(track => {
      if (track === null) return null;
      return resolveTrack({ track }, false, false);
    })
  })
  return resolvedTrackset;
}

function resolveTrack(race, calcResult = true, isRace = true) {
  if (race.track) {
    return validateTracks([race.track]);
  }
}

function validateTracks(tracks, group = false) {
  let tracksClear = [];

  tracks.map(x => {
    tracksRepo.find(circuit => {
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
  return tracksClear;
}

function prettyPrintArray(json) {
  if (typeof json === 'string') {
    json = JSON.parse(json);
  }
  let output = JSON.stringify(json, function(k,v) {
    if (k !== "" && v instanceof Array) {
        // debugger;
        return JSON.stringify(v);
    }
    return v;
  }, 2).replace(/\\/g, '')
    .replace(/\"\[/g, '[')
    .replace(/\]\"/g,']')
    .replace(/\"\{/g, '{')
    .replace(/\}\"/g,'}');

  return output;
}






function debounce(func, wait, immediate) {
    var timeout;

    return function executedFunction() {
        // console.log("ping");
        var context = this;
        var args = arguments;

        var later = function() {
            timeout = null;
            if (!immediate) func.apply(context, args);
        };

        var callNow = immediate && !timeout;

        clearTimeout(timeout);

        timeout = setTimeout(later, wait);

        if (callNow) func.apply(context, args);
    };
}


function watchDebounced(array, callback, delay) {
  const debouncedCallback = debounce(callback, delay);

  const proxyHandler = {
    set(target, property, value, receiver) {
      const result = Reflect.set(target, property, value, receiver); // Execute the default behavior first
      debouncedCallback(target);
      return result;
    },
  };

  return new Proxy(array, proxyHandler);
}

let lastRidsString;

function downloadCars() {
  if (!TCodeToDownload.length) return;
  let TCodes = [...new Set(TCodeToDownload)];
  TCodeToDownload.splice(0, TCodeToDownload.length);
  
  utils.rnsDownloading = [...new Set(TCodes.map(x => Number(x.split("_")[0])))];
  
  let params = {
    TCodes: TCodes
  }

  let TracksRn;
  if (window.location.pathname === "/" || window.location.pathname === "/compare") {
    TracksRn = [...new Set(TracksRnToDownload)];
    TracksRnToDownload.splice(0, TracksRnToDownload.length);
    params.tracksRn = TracksRn;
  }
  
  if (JSON.stringify(params) === lastRidsString) return; // avoid ddos
  lastRidsString = JSON.stringify(params);
  utils.cacheLoading = true;
  
  window.axios.post(Vue.preUrl + "/cors", params)
  .then(res => {
    if (res.data.times) {
      if (TracksRn) {
        TracksRn.forEach((rn, iTrack) => {
          TCodes.forEach((TCod, iTCod) => {
            let TCodeFull = TCod + "_" + rn;
            timesCache[TCodeFull] = res.data.times[iTrack * TCodes.length + iTCod];
            if (timesCache[TCodeFull] === 0) timesCache[TCodeFull] = -1;
            // if (rn_to_track[rn] && rn_to_track[rn].includes('testBowl') && timesCache[TCodeFull] > 0) {
            //   timesCache[TCodeFull] = timesCache[TCodeFull].toTestBowlSrvDisplay();
            // }
          });
        });
      } else {
        TCodes.forEach((TCod, iTCod) => {
          timesCache[TCod] = res.data.times[iTCod] || null;
          if (timesCache[TCod] === 0) timesCache[TCod] = -1;
        });
      }
    }
    res.data.stats && Object.keys(res.data.stats).forEach(key => {
      statsCache[key] = res.data.stats[key] || null;
    });
    if (res.data.unreleased) {
      res.data.unreleased.forEach(rn => {
        if (!unreleased.includes(rn)) {
          unreleased.push(rn);
        }
      });
    }
  })
  .catch(error => {
    console.log(error);
    Vue.$store.commit("DEFINE_SNACK", {
      active: true,
      error: true,
      text: error,
      type: "error"
    });
  })
  .then(() => {
    utils.d_.downloadCount++;
    utils.cacheLoading = false;
    utils.rnsDownloading = [];
  });
}

let lastStatsString;

function downloadStats() {
  if (!statsToDownload.length) return;
  let TCodes = [...new Set(statsToDownload)];
  statsToDownload.splice(0, statsToDownload.length);
  if (JSON.stringify(TCodes) === lastStatsString) return; // avoid ddos
  lastStatsString = JSON.stringify(TCodes);
  utils.statsLoading = true;
  utils.statsDownloading = TCodes;

  window.axios.post(Vue.preUrl + "/stats", TCodes)
  .then(res => {
    res.data.stats && Object.keys(res.data.stats).forEach(key => {
      statsCache[key] = res.data.stats[key];
    });
    utils.d_.statsCount++;
  })
  .catch(error => {
    console.log(error);
  })
  .then(() => {
    utils.statsLoading = false;
    utils.statsDownloading = [];
  });
}


const TracksRnToDownload = [];
const TCodeToDownload = watchDebounced([], (obj) => {
  // console.log('Array has stopped changing. Final state:', obj);
  if (utils.cacheLoading) {
    TCodeToDownload.push(); // tick
    return;
  };
  downloadCars();
}, 100);
const statsToDownload = watchDebounced([], (obj) => {
  // console.log('Array has stopped changing. Final state:', obj);
  if (utils.statsLoading) {
    statsToDownload.push(); // tick
    return;
  };
  downloadStats();
}, 100);


function getTCodFull(rid, tune, track) {
  if (!rid || !tune || !track) return null;
  if (tune !== "333" && /^[0-3]+$/.test(tune)) { // 323 format
    tune = tune.split("").map(x => x * 3).join("");
  }
  return `${rn_to_rid.indexOf(rid)}_${tune}_${rn_to_track.indexOf(track)}`;
}
function getTCod(rid, tune) {
  if (!rid || !tune) return null;
  if (tune !== "333" && /^[0-3]+$/.test(tune)) { // 323 format
    tune = tune.split("").map(x => x * 3).join("");
  }
  return `${rn_to_rid.indexOf(rid)}_${tune}`;
}

String.prototype.parseTCodeFull = function () {
  return this.split("_").map((x, ix) => {
    if (ix === 0) return rn_to_rid[x];
    if (ix === 2) return rn_to_track[x];
    return x;
  });
}
String.prototype.parseTCode = function () {
  return this.split("_").map((x, ix) => {
    if (ix === 0) return rn_to_rid[x];
    return x;
  });
}
String.prototype.to323TuneIfPossible = function () {
  if (/^[0369]+$/.test(this)) {
    return this.split("").map(x => x / 3).join("");
  }
  return this.toString();
}
String.prototype.to969TuneIfPossible = function () {
  if (this === "333") return this;
  if (/^[0123]+$/.test(this)) {
    return this.split("").map(x => x * 3).join("");
  }
  return this.toString();
}
String.prototype.tuneSum = function () {
  return this.split("").reduce((a, b) => Number(a) + Number(b), 0);
}
Number.prototype.toTestBowlSrvDisplay = function () {
  return parseInt(this / 0.44703999161720276);
}

function getTimeFromCache(rid, tune, track) {
  let TCodeFull = getTCodFull(rid, tune, track);
  return timesCache[TCodeFull];
}
function timeIsBest(a, b, track) {
  if (!a || !b) return false;
  if (a === b) return false;
  let bothDNF = a < 0 && b < 0;
  if (bothDNF) return a < b; // most negative is better
  if (a < 0) return false; // a is DNF, b is not
  if (b < 0) return true; // b is DNF, a is not
  
  let isTB = track.includes('testBowl');
  if (isTB) return a > b; // higher is better
  return a < b; // lower is better
}
function loadTimesFromKing(car, track) {
  if (!car || !track) return;
  let TCodeFull = getTCodFull(car.rid, car.tun, track);
  if (TCodeFull) {
    timesCache[TCodeFull] = car.time;
    if (timesCache[TCodeFull] === 0) timesCache[TCodeFull] = -1;
  }
  if (car.stats) {
    statsCache[getTCod(car.rid, car.tun)] = car.stats || null;
  }
}

// Released prize cars, utils.releasedPrizes has their rns (from /getUser). Same rule as isCarReleased of the
// backend: a non-prize car is always released, a "_$" variant is released if its base car is not a prize or is released
let releasedPrizesFrom = null;
let releasedPrizesRids = new Set();
function isCarReleased(car) {
  if (!car || !car.prize) return true;
  if (utils.releasedPrizes !== releasedPrizesFrom) {
    releasedPrizesFrom = utils.releasedPrizes;
    releasedPrizesRids = new Set((releasedPrizesFrom || []).map(rn => rn_to_rid[rn]));
  }
  if (releasedPrizesRids.has(car.rid)) return true;
  if (car.rid.includes("_$")) {
    let baseRid = car.rid.split("_$")[0];
    let base = Vue.all_carsObj[baseRid];
    if (base && (!base.prize || releasedPrizesRids.has(baseRid))) return true;
  }
  return false;
}
// "Prize Cars", "Non-Prize Cars", and "Released Cars" / "Unreleased Cars" that split the prize cars.
// The car passes if it is in any of the selected ones
function filterCheckPrizes(car, prizesModel) {
  if (!car.prize) return prizesModel.includes("Non-Prize Cars");
  if (prizesModel.includes("Prize Cars")) return true;
  if (isCarReleased(car)) return prizesModel.includes("Released Cars");
  return prizesModel.includes("Unreleased Cars");
}





function loadGarage(params, force, isOtherUser, callBack, errorCallBack) {
  if (garageObj.loaded && !force) return;
  garageObj.loading = true;
  
  window.axios.post(Vue.preUrl + "/getGarage", params)
  .then(res => {
    if (!params.year) {
      if (res.data.value?.playerDeck && !isOtherUser) {
        resolveGarageRes(res.data);
        garageEditsRefreshed = true; // just came from the server
      }
      try {
        window.localStorage.setItem('cacheGarage', JSON.stringify(res.data));
      } catch (error) {
        console.error("Error saving cacheGarage to localStorage:", error);
      }
    }
    if (callBack) callBack(res);
  })
  .catch(error => {
    console.log(error);
    if (errorCallBack) errorCallBack(error);
  })
  .then(() => {
    if (!params.year) {
      garageObj.loading = false;

      if (!isOtherUser) {
        garageObj.loaded = true;
      }
    }
  });
}


// data.value.playerDeck // [] 
// [{
//   "cardRecordId": "000c23cc",
//   "rid": "Cadillac_XLR_roadster_2004",
//   "date": "2018-06-24T05:00Z",
//   "tunZ": "996",
//   "cW": 523,
//   "cL": 230,
//   "cD": 4,
//   "tun": "332"
// }]
// data.edits: the garage edits (see garageObj)
function resolveGarageRes(data) {
  setGarageUpload(data.value.playerDeck, data.edits || {}, data.year);

  // the old upgrades simulation, front-end only. The garage edits replaced it
  window.localStorage.removeItem('garageUpgrades');
}

// the uploaded cars (playerDeck) and their saved edits. year: of the upload, "2026". The changes not saved yet
// stay over them in the same year
function setGarageUpload(deck, edits, year) {
  let unsaved = year === garageUpload.year ? garageEditsUnsaved() : [];
  garageUpload.year = year;
  garageUpload.deck = deck;
  garageUpload.byHid = {};
  deck.forEach(hCar => {
    garageUpload.byHid[hCar.cardRecordId] = hCar;
  });
  // always new objects: what reads the uploaded cars depends on garageObj.edits to recompute
  garageObj.saved = { ...edits };
  garageObj.edits = changeGarageEditsAll({ ...edits }, unsaved);
  applyGarageEdits();
}

function tryLoadGarageFromStorage() {
  if (garageObj.loaded) return;
  if (window.user === null || window.user === undefined) return;

  let storedGarage = window.localStorage.getItem('cacheGarage');
  if (storedGarage) {
    try {
      let parsed = JSON.parse(storedGarage);
      if (parsed.u !== window.user.username) return; // different user
      // the garage was saved again (maybe in other browser), or the server doesn't know its date yet
      if (!window.user.garageDate || parsed.value.date !== window.user.garageDate) return;
      if (parsed.value.playerDeck) {
        resolveGarageRes(parsed);
        garageObj.loaded = true;
        refreshGarageEdits();
      }
    } catch (error) {
      console.log("Error parsing cacheGarage from localStorage:", error);
    }
  }
}


function formatUTCDateString(isoString) {
  if (!isoString) return "";
  const date = new Date(isoString);

  // 1. Format the date part (YYYY-MM-DD)
  const dateOptions = { year: 'numeric', month: '2-digit', day: '2-digit', timeZone: 'UTC' };
  // 'en-CA' naturally outputs YYYY-MM-DD
  const datePart = new Intl.DateTimeFormat('en-CA', dateOptions).format(date);

  // 2. Format the time part (HHhmm)
  const timeOptions = { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'UTC' };
  const timePart = new Intl.DateTimeFormat('en-US', timeOptions)
    .format(date)
    .replace(':', 'h'); // Replace the colon with 'h'

  // 3. Combine them into the desired format
  return `${datePart} - ${timePart} (UTC)`;
}





export default {
    install(Vue) {

        Vue.ridByGuid = guidToRid;
        Vue.all_carsArr = all_cars;
        Vue.all_cacheObj = cacheCars;
        Vue.all_carsObj = resolvedRids;
        Vue.rn_to_rid = rn_to_rid;
        Vue.rn_to_track = rn_to_track;
        Vue.R_Medals = R_Medals;
        Vue.resolveTracksetGroup = resolveTracksetGroup;
        Vue.resolveTrack = resolveTrack;
        Vue.utils = utils;
        Vue.prettyPrintArray = prettyPrintArray;
        Vue.tracks_perc = tracksPerc;
        Vue.debounce = debounce;
        Vue.resolveClass = resolveClass;
        Vue.resolveTuneStars = resolveTuneStars;
        Vue.resolveTuneStarsClass = resolveTuneStarsClass;
        Vue.garageByRid = garageByRid;
        Vue.garageByHid = garageByHid;
        Vue.garageUpload = garageUpload;
        Vue.garageObj = garageObj;
        Vue.addGarageEdit = addGarageEdit;
        Vue.saveGarageEdits = saveGarageEdits;
        Vue.discardGarageEdits = discardGarageEdits;
        Vue.garageEditsDiff = garageEditsDiff;
        Vue.sameGarageEdit = sameGarageEdit;
        Vue.setGarageUpload = setGarageUpload;
        Vue.loadGarage = loadGarage;
        Vue.tryLoadGarageFromStorage = tryLoadGarageFromStorage;
        Vue.brands = brands;
        Vue.archivedBrands = archivedBrands;
        Vue.importantTags = importantTags;
        Vue.updateInventory = updateInventory;
        Vue.updatePacks = updatePacks;
        Vue.inventory = inventory;
        Vue.packs = packs;
        Vue.formatUTCDateString = formatUTCDateString;
        Vue.getTimeFromCache = getTimeFromCache;
        Vue.getTCodFull = getTCodFull;
        Vue.getTCod = getTCod;
        Vue.timeIsBest = timeIsBest;
        Vue.timesCache = timesCache;
        Vue.statsCache = statsCache;
        Vue.statsParse = statsParse;
        Vue.unreleased = unreleased;
        Vue.loadTimesFromKing = loadTimesFromKing;
        Vue.isCarReleased = isCarReleased;
        Vue.filterCheckPrizes = filterCheckPrizes;
        Vue.extraTunes = extraTunes;
        Vue.bumpTracks = bumpTracks;
        Vue.bumpTracksHigh = bumpTracksHigh;
        Vue.dragTracks = dragTracks;

        Vue.carByRid = function (rid) {
          return resolvedRids[rid];
        };
        Vue.cacheByRid = function (rid) {
          return cacheCars[rid];
        };

        Vue.resolveCountry = function (country) {
          country = countrys.findIndex(x => x === country);
          return letter[country];
        };

        Vue.toTimeString = function(input, id) {
          if (input === null || input === undefined || input === "") return "";
          let num = Number(input);
          if (input == 0) return "DNF";
          if (isNaN(input)) {
            if (input.includes('(R)')) {
              return input.slice(0, -4);
            }
            return input;
          }
          if ((id || "").includes("testBowl")) {
            if (!isNaN(num)) {
              return num.toTestBowlSrvDisplay();
            }
          }

          var sec_num = parseInt(input, 10); // don't forget the second param
          var hours = Math.floor(sec_num / 3600);
          var minutes = Math.floor((sec_num - hours * 3600) / 60);
          var seconds = sec_num - hours * 3600 - minutes * 60;
          var milesi = parseInt(Vue.options.filters.clearNumber((input - parseInt(input)) * 1000));

          if (hours < 10) {
            hours = '0' + hours;
          }
          if (minutes < 10) {
            minutes = '0' + minutes;
          }
          if (seconds < 10) {
            seconds = '0' + seconds;
          }
          if (milesi < 10) {
            milesi = '00' + milesi;
          } else if (milesi < 100) {
            milesi = '0' + milesi;
          }
          return minutes + ':' + seconds + '.' + milesi;
        };
        Vue.toTimeStringTrCode = function(input, trCode) {
            if (!trCode) return "";
            if (input === "!loading") return "";
            if (input === "!tune") return "";
            if (input === "!rid") return "";
            if (input === "!track") return "";
            if (input === null) return "";
            if (input <= 0) return "DNF";
            return Vue.toTimeString(input, trCode.slice(0,-4));
        };

        Vue.toTimeNumber = function(input, id = "") {
          // console.log("toTimeNumber", input);
          if (input === "DNF" || input === "dnf" || input === "0" || input === "99:99:99") return 0;
          if (input === "") return "";

          if (input.includes(".") && (input.match(/\./g) || []).length === 2) {
            input = input.replaceAll(".", ":")
          }
          if (input.includes(".")) {
            input = input.replaceAll(".", ":")
          }
          if (input.includes(",")) {
            input = input.replaceAll(",", ":")
          }

          let result = 0;
          let arr;
          try {
            if (input.includes("-")) throw new Error("hifen not allowed");
            let num = Number(input);
            if (id.includes("testBowl")) {
              if (!isNaN(num)) {
                // return direto
                return Math.floor(num);
              } else {
                throw new Error("testbowl invalid number");
              }
            }
            if (!input.includes(":")) {
              if (input.length === 4 && !isNaN(num)) {
                input = `${input[0]}${input[1]}:${input[2]}${input[3]}`
              } else if (input.length === 6 && !isNaN(num)) {
                input = `${input[0]}${input[1]}:${input[2]}${input[3]}:${input[4]}${input[5]}`
              } else if (input.length === 5 && !isNaN(num)) {
                input = `0${input[0]}:${input[1]}${input[2]}:${input[3]}${input[4]}`
              } else if (input.length === 3 && !isNaN(num)) {
                input = `0${input[0]}:${input[1]}${input[2]}`
              } else {
                throw new Error("no ':'");
              }
            }
            arr = input.split(":");
            arr.reverse();
            if (arr.includes("")) throw new Error("includes empty string");
            if (arr[0].length === 1) {
              arr[0] = `${arr[0]}0`;
            }
            arr = arr.map(x => Number(x));
            arr.map(x => {
              if (isNaN(x)) throw new Error("includes NaN");
            });
            if (typeof arr[0] === 'number' && arr[0] <= 999) {
              result = Vue.options.filters.clearNumber(result + arr[0]*0.001);
            } else if (arr[0] !== undefined) {
              throw new Error("0: not number or bigger than 999")
            }
            if (typeof arr[1] === 'number' && arr[1] <= 59) {
              result = Vue.options.filters.clearNumber(result + arr[1]);
            } else if (arr[1] !== undefined) {
              throw new Error("1: not number or bigger than 59")
            }
            if (typeof arr[2] === 'number' && arr[2] <= 59) {
              result = Vue.options.filters.clearNumber(result + arr[2]*60);
            } else if (arr[2] !== undefined) {
              throw new Error("2: not number or bigger than 59") 
            }

          } catch (error) {
            console.log("toTimeNumber", error);
            console.log("arr", arr);
            return false;      
          }
          return result;
        };
        Vue.clearNumber = function(input) {
          return Number((input).toFixed(3));
        };
        
        Vue.resolveStat = function (rid, type, selectedTune) {
          let res;
          if (!selectedTune || selectedTune === "000") {
            // base stats
            res = Vue.all_carsObj[rid]?.[type];
          } else {
            let TCod = getTCod(rid, selectedTune);
            res = statsCache[TCod]?.[statsParse[type]];
          }
          if (type === "acel" && res === null) return "N/A";
          if (type === "acel" && res) return res.toFixed(1);
          return res || "-";

          // if (
          //   (
          //     !selectedTune ||
          //     selectedTune === "000"
          //   ) &&
          //   (
          //     car.selectedTune === null || 
          //     car.selectedTune === undefined || 
          //     car.selectedTune === "000"
          //   )
          // ) {
          //     if (type === "acel" && typeof car[type] === 'number') return car[type].toFixed(1);
          //     return car[type] || "-";
          // }

          // if (car && car.selectedTune && car.selectedTune.includes("Other")) {
          //   return "?";
          // }

          // if (car && car.rid && selectedTune) {
          //   let TCod = getTCod(car.rid, selectedTune);

          //   if (cacheCars[car.rid]?.data?.[selectedTune]?.info?.[type]?.t) {
          //     return cacheCars[car.rid].data[selectedTune].info[type].t;
          //   }
          //   if (forceStats) {
          //     if (type === "acel" && typeof car[type] === 'number') return car[type].toFixed(1);
          //       return car[type] || "-";
          //   }
          //   if (selectedTune.startsWith("Other")) {
          //     return "?";
          //   }
          //   return "-";
          // }

          // if (typeof car.selectedTune !== 'string') return "err";

          // if (customData) {
          //     return customData?.data?.[car.selectedTune]?.info?.[type]?.t || "-";
          //     // try {
          //     //     if (!customData.data[car.selectedTune].info[type].t) return "-";
          //     //     return customData.data[car.selectedTune].info[type].t;
          //     // } catch (error) {
          //     //     return "-";
          //     // }
          // } else {
          //     return car?.data?.[car.selectedTune]?.info?.[type]?.t || "-";
          //     // try {
          //     //     if (!car.data[car.selectedTune].info[type].t) return "-";
          //     //     return car.data[car.selectedTune].info[type].t;
          //     // } catch (error) {
          //     //     return "-";
          //     // }
          // }
            
        };
        Vue.boldTunes = function (tune) {
            if (typeof tune !== 'string' && tune.length !== 3) return tune;

            return tune.replaceAll('2', '<s>2</s>')
        };
        Vue.convertTires = function (tyre) {
            if (tyre === "Performance") return "PER";
            else if (tyre === "Standard") return "STD";
            else if (tyre === "All-surface") return "ALL";
            else if (tyre === "Off-road") return "OFF";
            else if (tyre === "Slick") return "SLK";
        };
        Vue.mra = function (time, acel, multiplier = 100, cases = 2) {
            acel = Number(acel);
            // if (time && acel) {
            //     debugger;
            // }
            if ( time && typeof time === 'number' && time > 0 && !isNaN(acel) ) {
                return (multiplier * (acel / (time - acel))).toFixed(cases)
            } else {
                return ''
            }
        };
        Vue.brake = function (timeWithBrake, time) {
            
            if ( time && typeof time === 'number' && timeWithBrake && timeWithBrake > time ) {
                return (timeWithBrake - time).toFixed(2)
            } else {
                return ''
            }
        };
        Vue.cellSub = function (item, car, tun) {
            if (!item.text || typeof item.text !== 'number') return;
            if (!item.trackCode) return;

            if (item.trackCode === "drag100_a00") return Vue.mra(item.text, car?.data?.[tun]?.info?.acel?.t);
            if (item.trackCode === "drag150_a00") return Vue.mra(item.text, car?.data?.[tun]?.times?.drag100_a00?.t);
            if (item.trackCode === "drag170_a00") return Vue.mra(item.text, car?.data?.[tun]?.times?.drag150_a00?.t, 25);

            if (item.trackCode === "drag100b_a00") return Vue.brake(item.text, car?.data?.[tun]?.times?.drag100_a00?.t);
            if (item.trackCode === "drag100b_a01") return Vue.brake(item.text, car?.data?.[tun]?.times?.drag100_a01?.t);
            if (item.trackCode === "drag100b_a10") return Vue.brake(item.text, car?.data?.[tun]?.times?.drag100_a10?.t);
            if (item.trackCode === "drag150b_a00") return Vue.brake(item.text, car?.data?.[tun]?.times?.drag150_a00?.t);

            if (car.clearance === 'Low' && bumpTracks[item.id]) {
              return window.i18n.t(`c_${car.clearance.toLowerCase()}`).toLowerCase();
            }

            if (
                (
                    car.clearance === 'Low' ||
                    car.clearance === 'Mid'
                ) &&
                (bumpTracksHigh[item.id])
            ) {
                return window.i18n.t(`c_${car.clearance.toLowerCase()}`).toLowerCase();
            }

        };
        Vue.cellSubNew = function (rid, tune, track) {
            if (!rid || !tune || !track) return;

            if (Vue.all_carsObj[rid].clearance === 'Low') {
              let trackId = track.split("_")[0];
              if (bumpTracks[trackId]) {
                return window.i18n.t(`c_${Vue.all_carsObj[rid].clearance.toLowerCase()}`).toLowerCase();
              }
            }

            if (Vue.all_carsObj[rid].clearance === 'Low' || Vue.all_carsObj[rid].clearance === 'Mid') {
              let trackId = track.split("_")[0];
              if (bumpTracksHigh[trackId]) {
                return window.i18n.t(`c_${Vue.all_carsObj[rid].clearance.toLowerCase()}`).toLowerCase();
              }
            }

            if (
              track === "drag100_a00" ||
              track === "drag150_a00" ||
              track === "drag170_a00" ||
              track === "drag100b_a00" ||
              track === "drag100b_a01" ||
              track === "drag100b_a10" ||
              track === "drag150b_a00"
            ) {
              let TCod = getTCodFull(rid, tune, track);
              let time = timesCache[TCod];
              if (time === undefined) return "";
              let acel;
              if (track === "drag100_a00") {
                if (tune === "000") {
                  acel = Vue.all_carsObj[rid].acel;
                } else {
                  acel = statsCache[getTCod(rid, tune)];
                }
                if (!acel || (tune !== "000" && !acel[1])) return "";
                return Vue.mra(time, (tune === "000" ? acel : acel[1]));
              }

              let track2;
              let time2;
              if (track === "drag150_a00") {
                track2 = "drag100_a00";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.mra(time, time2);
              }
              if (track === "drag170_a00") {
                track2 = "drag150_a00";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.mra(time, time2, 25);
              }
              if (track === "drag100b_a00") {
                track2 = "drag100_a00";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.brake(time, time2);
              }
              if (track === "drag100b_a01") {
                track2 = "drag100_a01";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.brake(time, time2);
              }
              if (track === "drag100b_a10") {
                track2 = "drag100_a10";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.brake(time, time2);
              }
              if (track === "drag150b_a00") {
                track2 = "drag150_a00";
                time2 = timesCache[getTCodFull(rid, tune, track2)];
                if (time2 === undefined) return "";
                return Vue.brake(time, time2);
              }

              
              // if (track === "drag100_a00") return Vue.mra(time, acel[1]);
              // if (track === "drag150_a00") return Vue.mra(time, car?.data?.[tun]?.times?.drag100_a00?.t);
              // if (track === "drag170_a00") return Vue.mra(time, car?.data?.[tun]?.times?.drag150_a00?.t, 25);
  
              // if (track === "drag100b_a00") return Vue.brake(time, car?.data?.[tun]?.times?.drag100_a00?.t);
              // if (track === "drag100b_a01") return Vue.brake(time, car?.data?.[tun]?.times?.drag100_a01?.t);
              // if (track === "drag100b_a10") return Vue.brake(time, car?.data?.[tun]?.times?.drag100_a10?.t);
              // if (track === "drag150b_a00") return Vue.brake(time, car?.data?.[tun]?.times?.drag150_a00?.t);

              
            }
            


            

        };
        Vue.kShort = function (number) {
            
            if ( number && typeof number === 'number' ) {
                if (number >= 10000) {
                    return `${Math.floor(number / 1000)}k`
                }
                if (number >= 1000) {
                    return `${(Math.floor(number / 100))/10}k`
                }
                if (number > 100) {
                    return `${(Math.floor(number / 100))/1}00+`
                }
                if (number <= 100) {
                    return `<100`
                }
                return `${number}k`
            } else {
                return ''
            }
        };
        Vue.resolveCond = function (type) {
            let result = '';
            if (typeof type === 'string' && type.length === 2) {
                if (type[0] == '1') result = "Dirt";
                else if (type[0] == '2') result = "Gravel";
                else if (type[0] == '3') result = "Ice";
                else if (type[0] == '5') result = "Sand";
                else if (type[0] == '6') result = "Snow";
                else if (type[0] == '7') result = "Grass";
                else {
                    if (type == 'e0') result = "Sand/Dirt";
                    else if (type == 'f0') result = "Asphalt/Grass/Dirt";
                    else if (type == 'g0') result = "Ice/Snow";
                    else if (type == 'h0' || type == 'h1') result = "Snow/Dirt";
                    else {
                        if (type !== '01') result = "Asphalt";
                        if (type == '40') result += " Dirt";
                        else if (type == 'b0') result += " Gravel";
                        else if (type == 'c0') result += " Sand";
                        else if (type == 'd0') result += " Snow";
                        else if (type == '41') result += " Dirt";
                        else if (type == 'c1') result += " Sand";
                    }
                }
                if (type[1] == '1') result += " Wet";
                return result;
            }
        };
        Vue.getOldCar = async function (rid, version) {
            let car;
            
            let arr;
            
            if (version === "15") arr = await import('../database/cars_final_PL15.json');
            if (version === "16") arr = await import('../database/cars_final_PL16.json');
            if (version === "17") arr = await import('../database/cars_final_PL17.json');
            if (version === "18") arr = await import('../database/cars_final_PL18.json');
            if (version === "19") arr = await import('../database/cars_final_PL19_3.json');
            if (version === "20") arr = await import('../database/cars_final_PL20.json');
            if (version === "2a") arr = await import('../database/cars_final_PL21_2.json');
            if (version === "21") arr = await import('../database/cars_final_PL21_4.json');
            if (version === "22") arr = await import('../database/cars_final_PL22.json');
            if (version === "23") arr = await import('../database/cars_final_PL23.json');
            if (version === "24") arr = await import('../database/cars_final_PL24.json');
            if (version === "2b") arr = await import('../database/cars_final_PL24_1.json');
            if (version === "2c") arr = await import('../database/cars_final_PL24_2.json');
            if (version === "26") arr = await import('../database/cars_final_PL26.json');

            arr = arr.default;
            
            car = arr.find(x => x.rid === rid);

            if (car) {
                return car;
            } else {
                return {}
            }
        };
        Vue.decodeTdr = function (template) {
            let carsFromQuery = [];
            let tracksFromQuery = [];

            template = template.replaceAll("%2B", "+").replaceAll("%26", "&");

            template.split("~").map(x => {
              if (x[0] === "C") {
                carsFromQuery.push({ // car
                  rid: decodeURI(x.substr(1))
                })
              } else if (x[0] === "T") {
                carsFromQuery[carsFromQuery.length-1].selectedTune = x.substr(1); // tune last car
              } else if (x[0] === "K") {
                tracksFromQuery.push(x.substr(1))
              }
            })

            return {
                tracks: tracksFromQuery,
                cars: carsFromQuery
            }
        };
        Vue.isMobile = function () {
            return 'ontouchstart' in window || navigator.msMaxTouchPoints;
        };
        Vue.carPhoto = carPhoto;
        Vue.userPoints = function (userTime, oppoTime, trackCode) {
            if (userTime === null || oppoTime === null) return;
            if(isNaN(userTime) || isNaN(oppoTime)) return;
            if (!trackCode) return;
            let track = trackCode;
            if (trackCode.includes("_a")) track = trackCode.slice(0,-4);
            // if (!tracks_factor[track] || isNaN(tracks_factor[track])) return;

            let result;
            let wt = Math.min(userTime, oppoTime);
            let lt = Math.max(userTime, oppoTime);
            let isLose = userTime > oppoTime;
            let factor = tracks_factor[track] || 1000;


            // especials
            if (trackCode === "testBowl_a01") factor = 400;
            if (trackCode === "dealsGap_a01") factor = 1100;
            if (trackCode === "miBeachDrag_a51") factor = 1000;
            if (trackCode.startsWith("hClimb_a0")) factor = 600;
            if (trackCode.startsWith("mnHairpin_a4")) factor = 1200;
            if (trackCode.startsWith("mile1_a") && !trackCode.startsWith("mile1_a0")) factor = 640;
            if (trackCode.startsWith("mile1r_a") && !trackCode.startsWith("mile1r_a0")) factor = 640;
            if (trackCode.startsWith("mile2_a") && !trackCode.startsWith("mile2_a0")) factor = 640;
            if (trackCode.startsWith("mile4_a") && !trackCode.startsWith("mile4_a0")) factor = 640;
            if (trackCode.startsWith("mile4r_a") && !trackCode.startsWith("mile4r_a0")) factor = 640;
            if (trackCode.startsWith("nwDrag_a") && !trackCode.startsWith("nwDrag_a0")) factor = 640;
            if (trackCode.startsWith("speedbump12km_a") && !trackCode.startsWith("speedbump12km_a0")) factor = 640;
            if (trackCode.startsWith("speedbump1km_a") && !trackCode.startsWith("speedbump1km_a0")) factor = 640;
            if (trackCode.startsWith("gForce_a") && !trackCode.startsWith("gForce_a0")) factor = 1000;
            if (trackCode.startsWith("slalom_a") && !trackCode.startsWith("slalom_a0")) factor = 1000;
            if (trackCode.startsWith("townSlalom_a") && !trackCode.startsWith("townSlalom_a0")) factor = 1000;
            if (trackCode.startsWith("nwSlalom_a") && !trackCode.startsWith("nwSlalom_a0")) factor = 1000;
            if (trackCode.startsWith("mtSlalom_a") && !trackCode.startsWith("mtSlalom_a0")) factor = 1000;
            if (trackCode.startsWith("nwGforce_a") && !trackCode.startsWith("nwGforce_a0")) factor = 1000;
            if (trackCode.startsWith("lumberTwisty_a") && !trackCode.startsWith("lumberTwisty_a4")) factor = 1000;

            if (trackCode.endsWith("_aA1")) factor = 1000; // temp
            if (trackCode.endsWith("_aB1")) factor = 1000; // temp
            if (trackCode.endsWith("_aC0")) factor = 1000; // temp
            if (trackCode.endsWith("_aD0")) factor = 1000; // temp
            if (trackCode.endsWith("_aE0")) factor = 1000; // temp

            if (trackCode === "rosSlalom_a01") factor = 1000;

            if (userTime == oppoTime) return { v: 0, i: false };
            if (userTime <= 0 && oppoTime <= 0) {
              result = 50;
              if (oppoTime < userTime) result = result * -1;
              return { v: result, i: false };
            }
            if ((userTime <= 0) && oppoTime > 0) return { v: -250, i: false };
            if ((oppoTime <= 0) && userTime > 0) return { v: 250, i: false };

            if (trackCode.includes("testBowl")) {
                let wt = Math.max(userTime, oppoTime);
                let lt = Math.min(userTime, oppoTime);
                let isLose = userTime < oppoTime;

                if (wt === lt) return { v: 0, i: true };

                var diffPercent = lt/wt*100;
                result = -363.1035 + (423861800 - -363.1035)/(1 + Math.pow(diffPercent/0.00004795929, 0.9598014))
                result = Math.round(result);
                if (trackCode.includes("testBowlr")) result = result - 5;
                if (trackCode === "testBowl_a10") result = result - 3;
                if (trackCode === "testBowlr_a20") result = result + 5;



                if (result < 50 && !ignore50points) result = 50;
                if (isLose) result = result * -1;
                return { v: result, i: true };
            }

            result = (factor * -1) * (wt / lt) + factor;
            // console.log("real points:", isLose ? result*-1 : result, `resultSub`, Math.floor(Number(result.toFixed(1))), track );
            let decimal = Number((result % 1).toFixed(3));
            let isImprecise = false;
            if (decimal < 0.13 || decimal > 0.87) {
                isImprecise = true;
            }
            result = Math.floor(Number((result - 0.09).toFixed(1)));
            
            if (result < 50 && !ignore50points) {
                result = 50;
                isImprecise = false;
            }
            if (isLose) result = result * -1;

            return { v: result, i: isImprecise };
            
        };
        Vue.timer = function (timeSeconds) {
            if (typeof timeSeconds !== "number") return "";

            let result = "";
            var hrs = Math.floor(timeSeconds / 3600); // hours
            let mins = Math.floor((timeSeconds % 3600) / 60); // minutes
            // var timeDays = Math.floor(timeMs / 86400000); // days

            // console.log(timeMs, timeDays, timeHrs, mins, timeSeconds);

            // if (timeDays) result += `${timeDays}d `;
            // if (timeHrs) result += `${timeHrs}h `;
            // if (mins && !timeDays) result += `${mins}m `;
            // if (timeSeconds && !timeDays && !timeHrs) result += `${timeSeconds}s `;

            if (hrs > 0) result += `${hrs}h `;
            if (mins > 0) result += `${mins}m `;
            if (hrs === 0 && mins < 5) {
                let secs = timeSeconds % 60;
                result += `${secs}s `;
            }

            return result;
        };
        Vue.timeDiffString = function (date, laterDate, HMS) {
            let result = "";

            var diffMs = (laterDate - date); // milliseconds between now & Date2
            if (diffMs < 0) {
              diffMs = diffMs * -1;
              result = "-";
            }
            var diffDays = Math.floor(diffMs / 86400000); // days
            var diffHrs = Math.floor((diffMs % 86400000) / 3600000); // hours
            var diffMins = Math.floor(((diffMs % 86400000) % 3600000) / 60000); // minutes
            var diffSeconds = Math.floor((((diffMs % 86400000) % 3600000) % 60000) / 1000); // seconds

            // use diffDays only if bigger than 72 hours, otherwise show hours and minutes
            if (diffDays < 2 || HMS) {
              diffHrs += diffDays * 24;
              diffDays = 0;
            }

            if (diffDays) result += `${diffDays}d `;
            if (diffHrs) result += `${diffHrs}h `;
            if (diffMins && !diffDays) result += `${diffMins}m `;
            if (HMS || (diffSeconds && diffMins < 5 && !diffDays && !diffHrs)) result += `${diffSeconds}s `;

            result = result.trim();

            return {
                diffDays,
                diffMs,
                diffHrs,
                diffMins,
                result
            };
        };
        Vue.trackToPerc = function (trackCode, index=0, skipAsphalt=true, isCode=false) {
            if (!tracksPerc[trackCode]) return '';
            let curr = 0;
            for (let X = 0; X < tracksPerc[trackCode].length; X++) {
                if (
                    skipAsphalt &&
                    (/_a[A-Z]/.test(trackCode.slice(-4,-1)) ? index===0 : true) &&
                    (
                        tracksPerc[trackCode][X][0] === "00" ||
                        (tracksPerc[trackCode][X][0] === "01" && trackCode !== "figureEight_a01") ||
                        tracksPerc[trackCode][X][1] === 1
                    )
                ) {
                  if ((index === 0 && /_a[A-Z]/.test(trackCode.slice(-4,-1)))) {
                    curr++;
                  }
                  continue;
                }
                if (index === curr) {
                    if (!isCode) return `${tracksPerc[trackCode][X][1]}%`;
                    if (isCode) return `${tracksPerc[trackCode][X][0]}`;
                    break;
                }
                curr++;
                continue;
            }
            return '';
        };
        Vue.toggleIgnore50points = function () {
            ignore50points = !ignore50points;
        };
        Vue.loadLastest = function (resData) {
          if (resData.pUsers) {
            Object.keys( resData.pUsers ).forEach(key => {
              if (key.includes("tier")) {
                resData.pUsers[key].map(user => {
                  Vue.set(Vue.utils.highlightsUsers, user, Number(key.slice(-1)));
                });
              }
              if (key === "giveaway") {
                resData.pUsers[key].map(user => {
                  Vue.utils.giveawayUsers.push(user);
                });
              }
            })
          }
          if (resData.lastestcars) {
            Vue.set(Vue.utils, "lastestcars", resData.lastestcars);
          }
          if (resData.statistics) {
            Vue.set(Vue.utils, "statistics", {
              ...Vue.utils.statistics,
              ...resData.statistics
            });
          }
          if (resData.mra) {
            Object.keys(resData.mra).map(rid => {
              if (Vue.all_carsObj[rid]) {
                Vue.set(Vue.all_carsObj[rid], "mra", resData.mra[rid]);
              }
            });
          }
          if (resData.newCars) {
            // Not used anymore
          }
          if (resData.releasedPrizes) {
            Vue.set(Vue.utils, "releasedPrizes", resData.releasedPrizes);
          }
        };
        Vue.timeCell = function (rid, tune, track) {
          if (!rid) return "!rid";
          if (!tune) return "!tune";
          if (!track) return "!track";

          let TCod = getTCodFull(rid, tune, track);
          if (timesCache[TCod] === undefined) {
            if (window.location.pathname === "/" || window.location.pathname === "/compare") {
              // separate tracks
              TCod = getTCod(rid, tune);
              TCodeToDownload.push(TCod);
              TracksRnToDownload.push(rn_to_track.indexOf(track));
              // if (rn_to_track.indexOf(track) === 63) {
              //   debugger;
              // }
            } else {
              TCodeToDownload.push(TCod);
            }
            return "!loading";
          }

          return timesCache[TCod];
        };
        Vue.statsCell = function (rid, tune) {
          if (!rid) return "!rid";
          if (!tune) return "!tune";

          let TCod = getTCod(rid, tune);
          if (!statsCache[TCod]) {
            statsToDownload.push(TCod);
            return "!loading";
          }

          return statsCache[TCod];
        };
        Vue.importDumbTimesFromCg = function (cg) {
          if (!cg && !cg.rounds) return;
          cg.rounds.map(round => {
            round.races.map(race => {
              if (!race.rid) return;
              if (!race.tune) return;
              if (race.stats) {
                let TCode = getTCod(race.rid, race.tune);
                statsCache[TCode] = race.stats;
              }

              if (!race.track) return;
              if (race.time === undefined || race.time === null) return;

              let TCodeFull = getTCodFull(race.rid, race.tune, race.track);

              timesCache[TCodeFull] = race.time;
              if (timesCache[TCodeFull] === 0) timesCache[TCodeFull] = -1;
            });
          });

          return;
          let tunes = ["332", "323", "233"];
          cg.rounds.map(round => {
            round.races.map(race => {
              if (!race.time && race.time !== 0) return;
              if (Vue.isRidDownloaded(race.rid)) return;
              // if (race.time ?? false) {
              // }
              let isDumb = true;
              let isAS = resolvedRids[race.rid]?.rq > 79;
              if (tunes.includes(race.tune)) isDumb = false;
              if (isAS && race.tune === "111") isDumb = false;
              if (!isDumb) return;

  
              if (!cacheCars[race.rid]) cacheCars[race.rid] = { rid: race.rid };
              if (!cacheCars[race.rid].data) cacheCars[race.rid].data = {};
              if (!cacheCars[race.rid].data[race.tune]) cacheCars[race.rid].data[race.tune] = {};
              if (!cacheCars[race.rid].data[race.tune].times) cacheCars[race.rid].data[race.tune].times = {};
              cacheCars[race.rid].data[race.tune].times[race.track] = {
                t: race.time,
                isDumb: true
              }
            })
          })
          // console.log("importDumbTimesFromCg", cacheCars);

        };
        Vue.isRidDownloaded = function (rid) {
          if (!cacheCars[rid]) return false;
          if (cacheCars[rid].isDownloaded) return true;
          return false;
        };
        Vue.resolveTuneZ = function (hCar) {
          // 969 style
          return `${((hCar.engineMajor-1)*3 + hCar.engineMinor)}`+
          `${((hCar.weightMajor-1)*3 + hCar.weightMinor)}`+
          `${((hCar.chassisMajor-1)*3 + hCar.chassisMinor)}`;
        };
        Vue.resolveTune = function (tunZ) {
          // 323 style
          let res = null;

          if (
            tunZ[0] % 3 === 0 &&
            tunZ[1] % 3 === 0 &&
            tunZ[2] % 3 === 0
          ) {
            res = `${tunZ[0] / 3}${tunZ[1] / 3}${tunZ[2] / 3}`
          }

          return res;
        };
        Vue.resolveMinors = function (hCar, tunZ) {
          // 333 max
          if (tunZ.split("").reduce((a,b) => Number(a)+Number(b), 0) >= 24) return null
          if (
            hCar.engineMinor === 3 &&
            hCar.weightMinor === 3 &&
            hCar.chassisMinor === 3
          ) {
            return null
          }
          return `${hCar.engineMinor}${hCar.weightMinor}${hCar.chassisMinor}`;
        };
        Vue.baseCarsTeamCarsFromRawCg = function (ladder, _iRound) {
          let oppos = ladder.opponents;
          let zoneSize = ladder.zoneSize;
          let cars = [{}, {}, {}, {}, {}];
          // {
          //   rid: car.rid,
          //   selectedTune: car.selectedTune
          // }

          if (!ladder.challengeSetIds[Math.floor(_iRound / zoneSize)]) return cars;

          cars.map((carObj, icar) => {
            let op = oppos[_iRound*5 + icar];
            let tune = `${(op.engineMajor * op.engineMinor) / 3}${(op.weightMajor * op.weightMinor) / 3}${(op.chassisMajor * op.chassisMinor) / 3}`;
            let car = Vue.all_carsObj[Vue.ridByGuid[op.cardId]];
            let tunZ = Vue.resolveTuneZ(op);
            let selectedTune = Vue.resolveTune(tunZ);
            if (!selectedTune) selectedTune = tunZ;

            carObj.rid = car.rid;
            carObj.selectedTune = selectedTune;

          });

          return cars;
        };
        Vue.baseEventTrackEventFromRawTracks = function (rawTracks) {
          // [
          //   "mtHairpin_a01",
          //   "mtSlalom_a01",
          //   "kart_a01",
          //   "mile2_a01",
          //   "mtTwisty_a01"
          // ]
          let _event = {
            check: null,
            trackset: [
              [{ track: null }, { track: null }, { track: null }, { track: null }, { track: null }]
            ],
            resolvedTrackset: [
              [null, null, null, null, null]
            ]
          }
          let trackst = [{ track: null }, { track: null }, { track: null }, { track: null }, { track: null }];
          rawTracks.map((trackCode, itrcode) => {
            trackst[itrcode].track = trackCode;
          })

          Vue.set(_event.trackset, 0, trackst);
          Vue.set(_event.resolvedTrackset, 0, [null, null, null, null, null]);
          _event.trackset[0].map((trackobj, itrjobj) => {
            if (trackobj.track) {
              Vue.set(_event.resolvedTrackset[0], itrjobj, Vue.resolveTrack({ track: trackobj.track }, false, false));
            }
          })

          return _event;
        };

        Vue.tagsDate = {
          "Arte Della Corsa": "2026-11-11",
          "Midnight Racers": "2026-06-09",
          "Rogue Agents": "2026-03-23",
          "Crown Pursuit": "2026-01-26",
          "German Powerhaus": "2025-09-08",
          "French Riviera": "2025-06-24",
          "Asia-Pacific Revival": "2025-03-11",
          "European Grand Tour": "2024-07-30",
          "American Overdrive": "2024-04-03",
          "European New Wave": "2023-11-20",
          "Asia-Pacific Grand Prix": "2023-07-26",
          "Pacific Coast Highway": "2023-04-11",
          "Learn the Savannah Way": "2023-02-13",
          "Loch to Loch": "2022-12-13",
          "Amalfi Coast Cruising": "2022-11-16",
          "Enter the Black Forest": "2022-11-16",
          "World Expo": "2022-08-15",
          "Japan Pro Tour": "2021-09-02",
          "American Frontier": "2020-12-21",
          "European Revolution": "2020-08-17",
          "Great Exhibition": "2020-01-22",
          "Italian Renaissance": "2019-09-30",
          "German Renaissance": "2019-06-24",
          "French Renaissance": "2019-03-20",
          "American Dream": "2018-10-08",
          "Originals": "2017-08-29"
        };

        Vue.toTitleCase = function (str) {
          if (typeof str !== 'string') return str;
          return str.replace(
            /\w\S*/g,
            text => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase()
          );
        }

        Vue.readLocalStorage = function (key, obj, prop, shouldParse = false) {
          let value = localStorage.getItem(key);
          if (value) {
            if (shouldParse) {
              try {
                value = JSON.parse(value);
              } catch (error) {
                console.log("Error parsing JSON from localStorage:", error);
                return;
              }
            }
            obj[prop] = value;
          }
        };

        Vue.garageCompile = function (type) {
          if (Object.keys(Vue.garageByRid).length === 0) return;
          let now = Date.now();

          Object.keys(Vue.garageByRid).map(rid => {
            
            Vue.garageByRid[rid].map(gCar => {
              if (type === "races") gCar.races = gCar.cW+gCar.cL+gCar.cD;
              if (type === "winRate") gCar.winRate = gCar.cW / (gCar.cW + gCar.cL + gCar.cD);
              if (type === "days") gCar.days = (now - new Date(gCar.date)) / (1000 * 60 * 60 * 24);
              if (type === "units") gCar.units = Vue.garageByRid[rid].length;
            });
          });
        };
        Vue.carsCompile = async function (type, arg2) {
          if (type === "R_Medals") {
            if (utils.R_MedalsLoaded) return;
            let obj = await import('../compilations/R_Medals_Light.json');
            let obj2 = await import('../compilations/R_Medals_LightTunesPerc.json');
            let obj3 = await import('../compilations/R_trackPopularity2.json');
            
            let rid;
            obj.default.map((value, rn) => {
              rid = rn_to_rid[rn];
              if (Vue.all_carsObj[rid] && !Vue.all_carsObj[rid].R_Medals_score) {
                Vue.set(Vue.all_carsObj[rid], "R_Medals_score", value);
              }
              if (obj2.default[rn] && Vue.all_carsObj[rid] && !Vue.all_carsObj[rid].R_Medals_scorePerc) {
                Vue.set(Vue.all_carsObj[rid], "R_Medals_scorePerc", {});
                let tunes = ["332", "323", "233", "111"];
                obj2.default[rn].map((count, index) => {
                  Vue.set(Vue.all_carsObj[rid].R_Medals_scorePerc, tunes[index], count);
                });
              }
            });
            utils.tracksWeight = obj3.default;
            
            utils.R_MedalsLoaded = true;
          }

          if (type === "R_MedalsNiche") {
            utils.R_MedalsNicheLoaded = false;
            let obj = await import(`../compilations/R_MedalsNiches_${arg2.replace(/\W/g, "")}.json`);
            if (!obj || !obj.default) return;
            
            let rid;
            obj.default.map((value, rn) => {
              rid = rn_to_rid[rn];
              if (Vue.all_carsObj[rid]) {
                Vue.set(Vue.all_carsObj[rid], "R_Medals_scoreNiche", value);
              }
            });
            utils.R_MedalsNicheLoaded = true;
          }

          if (type === "R_MedalsOld") {
            if (utils.R_MedalsOldLoaded) return;
            let obj = await import('../compilations/R_Medals_Light_Old.json');
            
            let rid;
            obj.default.map((value, rn) => {
              rid = rn_to_rid[rn];
              if (Vue.all_carsObj[rid] && !Vue.all_carsObj[rid].R_Medals_scoreDiff) {
                Vue.set(Vue.all_carsObj[rid], "R_Medals_scoreDiff", Vue.all_carsObj[rid].R_Medals_score - value);
              }
            });
            utils.R_MedalsOldLoaded = true;
          }

          if (type === "R_CarsReleaseDate") {
            if (utils.R_CarsReleaseDateLoaded) return;
            let obj = await import('../compilations/R_CarsReleaseDate.json');

            // { "YYYY-MM-DD": [rn, ...] }: the day each car was released, unreleased prizes are not listed
            Object.keys(obj.default).map(date => {
              obj.default[date].map(rn => {
                let rid = rn_to_rid[rn];
                if (Vue.all_carsObj[rid]) {
                  Vue.set(Vue.all_carsObj[rid], "releaseDate", date);
                }
              });
            });
            utils.R_CarsReleaseDateLoaded = true;
          }
        };
        // R_Medals.json stores every track as its rn_to_track index (it is a lot
        // smaller than the names), so turn them back into track names on arrival.
        // Idempotent: a value that is already a name is left alone.
        const R_MedalsNonNicheKeys = ["tunes", "total", "totalTrackKing", "clubsReqs", "garage", "championships", "result"];
        function rMedalTrackName(trackRn) {
          return rn_to_track[trackRn] !== undefined ? rn_to_track[trackRn] : trackRn;
        }
        function rMedalTracksToNames(item) {
          if (!item) return item;

          Object.keys(item).map(NC => {
            if (R_MedalsNonNicheKeys.includes(NC)) return;
            Object.keys(item[NC]).map(CAT => {
              if (CAT === "trackKing") { // [ count, { trackRn: count } ]
                const byName = {};
                Object.keys(item[NC][CAT][1]).map(trackRn => {
                  byName[rMedalTrackName(trackRn)] = item[NC][CAT][1][trackRn];
                });
                item[NC][CAT][1] = byName;
                return;
              }
              item[NC][CAT][1].map(t_Item => { // [ [ trackRn, value ] ]
                t_Item[0] = rMedalTrackName(t_Item[0]);
              });
            });
          });

          if (item.result && item.result.tracks) {
            item.result.tracks.map(t_Item => {
              t_Item[2] = R_TrackWeights[t_Item[0]] || 0;
              t_Item[0] = rMedalTrackName(t_Item[0]);
              if (item.Global?.trackKing?.[1]?.[t_Item[0]]) t_Item[3] = item.Global.trackKing[1][t_Item[0]];
            });

            

          }

          return item;
        }

        Vue.getRMedals = function (rids, rns = [], callBack, errorCallBack) {

          if (rids) rids.map(rid => {
            if (!R_Medals[rn_to_rid.indexOf(rid)]) {
              rns.push(rn_to_rid.indexOf(rid));
            }
          });

          if (rns.length === 0) {
            if (callBack) callBack({});
            return;
          };

          utils.loading = true;

          window.axios.post(Vue.preUrlCharlie + "/medals", { rns })
          .then(res => {
            utils.loading = false;

            if (res.data) {
              Object.keys(res.data).map(rn => {
                R_Medals[rn] = Object.freeze(rMedalTracksToNames(res.data[rn]));
              });
            }

            if (callBack) callBack(res);
          })
          .catch(error => {
            console.log(error);
            if (errorCallBack) errorCallBack(error);
          })
          .then(() => {
            utils.loading = false;
          });
        };

        Vue.matchSearch = function (car, input) {
          if (typeof input !== 'string' || typeof car.name !== 'string') return false;
          return car.name.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, "").indexOf(input) !== -1;
        }

        Vue.clearCacheCars = function () {
          // delete all entrys in cacheCars but keep the reference
          lastRidsString = "";
          Object.keys(cacheCars).map(key => {
            delete cacheCars[key];
          });
        }
        Vue.garageUnits = function (rid) {
          if (!garageObj.loaded) return "-";
          if (!Vue.garageByRid[rid]) return "-";
          return Vue.garageByRid[rid].length;
        }
        Vue.perc = function (value, total) {
          if (typeof value !== 'number' || typeof total !== 'number' || total === 0) return "?";
          if (value === 0) return "0%";
          // if result below 10, return 1 decimal case
          // if result below 1, return 2 decimal case
          let result = (value / total) * 100;
          if (result < 1) {
            return `${result.toFixed(1)}%`;
          }
          return `${Math.round(result)}%`;
        }
        Vue.copyToClipboard = function (obj) {
          if (!obj) return;
          if (typeof obj !== 'string') {
            try {
              obj = JSON.stringify(obj, null, 2);
            } catch (error) {
              console.log("Error stringifying object for clipboard:", error);
              return;
            }
          }
          navigator.clipboard.writeText(obj).then(() => {
            // console.log("Copied to clipboard:", obj);
          }).catch(err => {
            console.error("Could not copy text: ", err);
          });
        }
        Vue.getTrackWeight = function (trackCode) {
          return utils.tracksWeight[trackCode] || "";
        }

        Vue.cyrb53 = function (str, seed = 0) {
          let h1 = 0xdeadbeef ^ seed, h2 = 0x41c6ce57 ^ seed;
          for(let i = 0, ch; i < str.length; i++) {
              ch = str.charCodeAt(i);
              h1 = Math.imul(h1 ^ ch, 2654435761);
              h2 = Math.imul(h2 ^ ch, 1597334677);
          }
          h1  = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
          h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
          h2  = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
          h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);

          return 4294967296 * (2097151 & h2) + (h1 >>> 0);
        };


        Vue.filter('toTimeString', Vue.toTimeString);
        Vue.filter('toTimeStringTrCode', Vue.toTimeStringTrCode);
        Vue.filter('toTimeNumber', Vue.toTimeNumber);
        Vue.filter('clearNumber', Vue.clearNumber);
        Vue.filter('resolveClass', Vue.resolveClass);
        Vue.filter('resolveTuneStarsClass', Vue.resolveTuneStarsClass);
        Vue.filter('resolveStat', Vue.resolveStat);
        Vue.filter('boldTunes', Vue.boldTunes);
        Vue.filter('convertTires', Vue.convertTires);
        Vue.filter('mra', Vue.mra);
        Vue.filter('brake', Vue.brake);
        Vue.filter('kShort', Vue.kShort);
        Vue.filter('resolveCond', Vue.resolveCond);
        Vue.filter('getOldCar', Vue.getOldCar);
        Vue.filter('isMobile', Vue.isMobile);
        Vue.filter('carPhoto', Vue.carPhoto);
        Vue.filter('userPoints', Vue.userPoints);
        Vue.filter('timer', Vue.timer);
        Vue.filter('timeDiffString', Vue.timeDiffString);
        Vue.filter('trackToPerc', Vue.trackToPerc);
        Vue.filter('timeCell', Vue.timeCell);
        Vue.filter('cellSub', Vue.cellSub);
        Vue.filter('cellSubNew', Vue.cellSubNew);
        Vue.filter('toTitleCase', Vue.toTitleCase);
        Vue.filter('garageUnits', Vue.garageUnits);
        Vue.filter('formatUTCDateString', Vue.formatUTCDateString);
        Vue.filter('perc', Vue.perc);
        Vue.filter('getTrackWeight', Vue.getTrackWeight);
    }
};





function handleResize() {
    utils.windowWidth = window.innerWidth;
    let vw = document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--vw', `${vw}px`);
    let vh = document.documentElement.clientHeight;
    document.documentElement.style.setProperty('--vh', `${vh}px`);
}
function handleKeyDown(e) {
    if (e.altKey) {
        utils.altKey = true;
        e.preventDefault();
    }
}
function handleKeyUp(e) {
    if (!e.altKey) {
        utils.altKey = false;
    }
}

handleResize();
window.addEventListener('resize', handleResize);
window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);