import { loadState, saveState, defaultAvatar } from "./store.js";
import { AudioBus } from "./audio.js";
import { KeyedPlayer } from "./video.js";
import { LOOKS, explorerSrc, showExplorer, applyLook } from "./avatar.js";
import { tintToURL } from "./paint.js";
import {
  LINES,
  COLORS,
  NAMES,
  SUBJECTS,
  mixOf,
  makeRound,
  lineMs,
  badge,
  subjectIcon,
  shapeSvg,
} from "./challenges.js";

const $ = (id) => document.getElementById(id);

const state = loadState();
const bus = new AudioBus();
bus.sound = state.settings.sound;

const session = {
  ano: state.ano || null,
  materia: state.materia || null,
  round: null,
  index: 0,
  runStars: 0,
  missed: false,
  hinted: false,
  locked: false,
  mix: [],
  brush: null,
  ch: null,
  flow: 0,
};

let draft = structuredClone(state.avatar);
let closetTab = "cabelo";
let closetFrom = "open";
let saidHello = false;
let started = false;
let voiceGen = 0;
let linePlaying = false;
let afterWin = 0;
let stickyCaption = false;
let drag = null;
let suppressClick = false;

const madia = $("actor-madia");
const child = $("actor-child");
const park = $("actor-park");
const keyMadia = new KeyedPlayer($("madia-key"));
const keyChild = new KeyedPlayer($("child-key"));
const keyHit = new KeyedPlayer($("hit-key"));
keyHit.crop = { x: 0, y: 0, w: 0.36, h: 0.3 };
keyHit.white = 170;
keyHit.whiteSlack = 50;
keyHit.band = 4;
keyHit.mask = { left: 0.16, right: 0.16, bottom: 0.22 };
keyHit.maxWidth = 420;
keyChild.white = 220;
keyChild.whiteSlack = 16;
keyChild.band = 8;
keyChild.inset = 0.025;
keyMadia.onFrame = () => { if (keyMadia.running) madia.classList.add("is-keyed"); };
keyChild.onFrame = () => { if (keyChild.running) child.classList.add("is-keyed"); };

const TABS = [
  ["cabelo", "Cabelo"],
  ["corpo", "Corpo"],
  ["olhos", "Olhos"],
  ["blusa", "Blusa"],
  ["calca", "Calça"],
  ["bau", "Baú"],
];

const POTS = ["vermelho", "azul", "amarelo", "verde", "laranja", "roxo", "rosa", "azul-claro", "azul-escuro"];
const OBJECTS = ["borboleta", "girassol", "folha", "maca", "peixe", "joaninha", "cogumelo", "balao", "passaro"];

function motionLess() {
  return document.documentElement.dataset.motion === "less";
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function setPhase(phase) {
  $("screen-open").dataset.phase = phase;
  document.body.dataset.phase = phase;
  syncSkip();
}

function setScreen(name) {
  document.querySelectorAll(".screen").forEach((screen) => {
    screen.hidden = screen.dataset.screenName !== name;
  });
  document.body.dataset.screen = name;
  const bg = name === "cover" || name === "closet" || name === "end" ? name : "forest";
  document.body.dataset.bg = bg;
  if (name !== "open") document.body.dataset.phase = name;
  $("btn-back").hidden = name === "cover" || name === "open";
  $("star-hud").hidden = name !== "play";
  $("dots").hidden = name !== "play";
  if (name !== "play") {
    $("cinematic").hidden = true;
    $("vid-camera").pause();
    $("vid-camera").classList.remove("is-on");
    document.body.classList.remove("is-close");
  }
  if (name !== "end") {
    $("vid-end").pause();
    $("vid-end").classList.remove("is-on");
    $("end-forest").classList.remove("is-alive", "is-calm");
    document.body.dataset.forest = "";
  }
  closeMenu(false);
  placeActors(name);
  syncForest();
  syncSkip();
  if (name === "open" || name === "lobby" || name === "play") {
    if (!madia.classList.contains("is-cheer") && madia.dataset.mode !== "talk") showMadiaIdle();
  } else {
    stopKeyed(keyMadia, madia);
    $("vid-madia").pause();
    $("vid-fala").pause();
  }
}

function placeActors(name) {
  park.append(madia, child);
  if (name === "open") $("slot-open-madia").append(madia);
  if (name === "lobby") {
    $("slot-lobby-madia").append(madia);
    $("slot-lobby-child").append(child);
  }
  if (name === "play") {
    $("slot-play-madia").append(madia);
    $("slot-play-child").append(child);
  }
}

function showCaption(text) {
  const cap = $("caption");
  cap.hidden = !text;
  cap.textContent = text || "";
}

function hideCaption() {
  if (stickyCaption) return;
  $("caption").hidden = true;
}

function shutUp() {
  voiceGen += 1;
  linePlaying = false;
  bus.stopVoice();
  bus.duck(false);
  stickyCaption = false;
  $("caption").hidden = true;
  syncSkip();
}

function openingOnScreen() {
  if (state.introVista) return false;
  const screen = document.body.dataset.screen;
  const phase = document.body.dataset.phase;
  if (screen === "open" && phase === "talk") return true;
  return screen === "play" && !$("cinematic").hidden;
}

function syncSkip() {
  const btn = $("btn-skip");
  if (openingOnScreen()) {
    btn.hidden = false;
    btn.dataset.skip = "intro";
    btn.textContent = "Pular introdução";
    return;
  }
  if (linePlaying && document.body.dataset.screen === "play") {
    btn.hidden = false;
    btn.dataset.skip = "line";
    btn.textContent = "Pular";
    return;
  }
  btn.hidden = true;
}

function canPlayNow() {
  return !!(state.introVista && state.avatarSaved && state.ano && state.materia);
}

function resumeAfterIntro() {
  session.ano = session.ano || state.ano || null;
  session.materia = session.materia || state.materia || null;
  if (!state.avatarSaved) {
    if (!session.ano) {
      setScreen("open");
      setPhase("ano");
      return;
    }
    if (!session.materia) {
      setScreen("open");
      setPhase("materia");
      return;
    }
    openCloset("open");
    return;
  }
  if (!session.ano || !session.materia) {
    setScreen("open");
    setPhase(session.ano ? "materia" : "ano");
    return;
  }
  startGame();
}

function skipIntro() {
  state.introVista = true;
  saveState(state);
  const screen = document.body.dataset.screen;
  shutUp();
  if (screen === "play") return;
  resumeAfterIntro();
}

async function narrate(keys) {
  const gen = ++voiceGen;
  linePlaying = true;
  bus.duck(true);
  syncSkip();
  let keep = false;
  try {
    for (const key of keys) {
      if (gen !== voiceGen) return false;
      const text = LINES[key] || "";
      if (state.settings.legendas && text) {
        stickyCaption = false;
        showCaption(text);
        keep = true;
      } else if (!state.settings.legendas) {
        stickyCaption = false;
        $("caption").hidden = true;
      }
      await bus.playLine(key, text, lineMs(key));
      if (gen !== voiceGen) return false;
    }
    return gen === voiceGen;
  } finally {
    if (gen === voiceGen) {
      linePlaying = false;
      bus.duck(false);
      stickyCaption = keep;
      if (!keep) $("caption").hidden = true;
      syncSkip();
    }
  }
}

function playKeyed(player, actor, video, loop) {
  if (!started || motionLess()) return;
  if (player.video && player.video !== video) player.video.pause();
  video.muted = true;
  video.playsInline = true;
  video.loop = !!loop;
  actor.classList.remove("is-keyed");
  player.attach(video);
  player.start();
  actor.classList.add("is-video");
  const go = () => video.play().catch(() => {});
  if (video.readyState >= 2) go();
  else video.addEventListener("canplay", go, { once: true });
}

function stopKeyed(player, actor) {
  player.stop();
  actor.classList.remove("is-video", "is-keyed");
}

function showMadiaIdle() {
  madia.classList.remove("is-cheer");
  if (document.body.dataset.screen === "play") {
    document.body.classList.remove("madia-in");
    stopKeyed(keyMadia, madia);
    madia.dataset.mode = "idle";
    return;
  }
  madia.dataset.mode = "idle";
  if (motionLess()) {
    stopKeyed(keyMadia, madia);
    return;
  }
  playKeyed(keyMadia, madia, $("vid-madia"), true);
}

function showMadiaTalk() {
  const vid = $("vid-fala");
  const onStage = document.body.dataset.screen === "play";
  const sameClip = madia.dataset.mode === "talk"
    && madia.isConnected
    && (!onStage || document.body.classList.contains("madia-in"))
    && keyMadia.video === vid
    && (keyMadia.running || madia.classList.contains("is-video"));
  madia.classList.remove("is-cheer");
  madia.dataset.mode = "talk";
  if (onStage) document.body.classList.add("madia-in");
  if (motionLess()) {
    stopKeyed(keyMadia, madia);
    return;
  }
  if (sameClip) {
    try { vid.currentTime = 0; } catch { /* ainda não carregou */ }
    vid.play().catch(() => {});
    return;
  }
  try { vid.currentTime = 0; } catch { /* ainda não carregou */ }
  playKeyed(keyMadia, madia, vid, false);
}

let forestOn = false;
let forestLead = null;

function syncForest() {
  const screen = document.body.dataset.screen;
  const show = started && (screen === "open" || screen === "lobby" || screen === "play");
  fitForestStill();
  if (!show || motionLess()) {
    forestOn = false;
    forestLead = null;
    for (const vid of [$("forest-a"), $("forest-b")]) {
      vid.pause();
      vid.classList.remove("is-on");
    }
    return;
  }
  if (forestOn) return;
  forestOn = true;
  const lead = $("forest-a");
  const other = $("forest-b");
  lead.loop = false;
  other.loop = false;
  other.classList.remove("is-on");
  other.pause();
  lead.currentTime = 0;
  forestLead = lead;
  lead.play().then(() => lead.classList.add("is-on")).catch(() => {});
}

function onForestTime(video, other) {
  if (!forestOn || video !== forestLead || motionLess()) return;
  const dur = video.duration;
  if (!dur || !Number.isFinite(dur)) return;
  if (video.currentTime > dur - 0.65 && other.paused) {
    other.currentTime = 0;
    forestLead = other;
    other.play().then(() => {
      other.classList.add("is-on");
      video.classList.remove("is-on");
    }).catch(() => {});
  }
}

function fitForestStill() {
  const portrait = window.innerWidth / window.innerHeight < 0.82;
  const next = portrait ? "assets/img/bg-forest-p.webp" : "assets/img/bg-forest.webp";
  const img = $("forest-still");
  if (img.dataset.kind !== next) {
    img.dataset.kind = next;
    img.src = next;
  }
  const endImg = $("end-forest-img");
  if (endImg && endImg.getAttribute("src") !== next) endImg.src = next;
}

function applyMotion(less) {
  document.documentElement.dataset.motion = less ? "less" : "full";
  bus.setCalm(less);
  $("btn-motion").setAttribute("aria-pressed", less ? "true" : "false");
  if (less) {
    forestOn = false;
    stopKeyed(keyMadia, madia);
    stopKeyed(keyChild, child);
    document.querySelectorAll("video").forEach((vid) => vid.pause());
    document.querySelectorAll("video").forEach((vid) => vid.classList.remove("is-on"));
  } else if (started) {
    syncForest();
    if (document.body.dataset.celebrating === "1" && state.avatar.corpo === "menina") {
      playKeyed(keyChild, child, $("vid-cheer"), false);
    } else if (madia.dataset.mode === "talk") showMadiaTalk();
    else showMadiaIdle();
    if (document.body.dataset.screen === "end") {
      const vid = $("vid-end");
      vid.play().then(() => vid.classList.add("is-on")).catch(() => {});
    }
  }
}

function paintLooks() {
  const av = state.avatar;
  const girl = av.corpo !== "menino";
  const src = explorerSrc(av);
  $("portrait-img").src = src;
  $("child-idle").src = src;
  applyLook(child, av, { img: "#child-idle", src });
  const card = $("end-portrait");
  applyLook(card, av, { img: "#end-hero", src });
  card.classList.remove("is-jump");
  card.style.aspectRatio = girl ? "646 / 1468" : "746 / 1437";
  $("slot-play-child").style.setProperty("--figure", girl ? "0.44" : "0.519");
}

function setCheer(on) {
  child.classList.toggle("is-cheer", on);
  document.body.dataset.celebrating = on ? "1" : "0";
  paintLooks(on ? "cheer" : "idle");
  if (motionLess()) {
    stopKeyed(keyMadia, madia);
    stopKeyed(keyChild, child);
  }
  if (on) {
    madia.classList.add("is-cheer");
    madia.dataset.mode = "cheer";
    if (document.body.dataset.screen === "play") document.body.classList.add("madia-in");
    if (!motionLess()) {
      stopKeyed(keyMadia, madia);
      stopKeyed(keyChild, child);
      $("vid-madia").pause();
      $("vid-fala").pause();
      $("vid-cheer").pause();
    }
    return;
  }
  stopKeyed(keyChild, child);
  $("vid-cheer").pause();
  madia.classList.remove("is-cheer", "is-keyed", "is-video");
  if (document.body.dataset.screen === "play") {
    document.body.classList.remove("madia-in");
    stopKeyed(keyMadia, madia);
    madia.dataset.mode = "idle";
  }
}

function renderCloset() {
  $("tabs").innerHTML = TABS.map(([id, nome]) =>
    `<button type="button" role="tab" class="tab sink" data-tab="${id}" aria-selected="${id === closetTab ? "true" : "false"}">${nome}</button>`
  ).join("");
  const box = $("swatches");
  const swatch = (kind, hex, label) =>
    `<button type="button" class="swatch sink" data-kind="${kind}" data-hex="${hex}" aria-pressed="${draft[kind] === hex ? "true" : "false"}" aria-label="${label}" style="background:${hex}"></button>`;
  if (closetTab === "cabelo") {
    box.innerHTML =
      LOOKS.cabelos.map((item) =>
        `<button type="button" class="style-btn sink" data-kind="cabelo" data-id="${item.id}" aria-pressed="${draft.cabelo === item.id ? "true" : "false"}" aria-label="${item.nome}">${item.nome}</button>`
      ).join("") +
      LOOKS.cabeloCores.map((hex) => swatch("cabeloCor", hex, "Luz do cabelo")).join("");
  } else if (closetTab === "corpo") {
    box.innerHTML = ["menina", "menino"].map((id) => {
      const nome = id === "menina" ? "Menina" : "Menino";
      const src = id === "menina" ? "assets/img/avatar-girl.webp" : "assets/img/avatar-boy.webp";
      return `<button type="button" class="body-btn sink" data-kind="corpo" data-id="${id}" aria-pressed="${draft.corpo === id ? "true" : "false"}" aria-label="${nome}"><img src="${src}" alt=""><span>${nome}</span></button>`;
    }).join("");
  } else if (closetTab === "olhos") {
    box.innerHTML = LOOKS.olhos.map((hex) => swatch("olhos", hex, "Brilho")).join("");
  } else if (closetTab === "blusa") {
    box.innerHTML = LOOKS.blusas.map((hex) => swatch("blusa", hex, "Blusa")).join("");
  } else if (closetTab === "calca") {
    box.innerHTML = LOOKS.calcas.map((hex) => swatch("calca", hex, "Mochila")).join("");
  } else if (state.inventory.boina) {
    box.innerHTML = `<button type="button" class="item-btn sink" id="btn-boina" aria-pressed="${draft.boina ? "true" : "false"}" aria-label="Boina de pintor"><img src="assets/img/beret.webp" alt=""><span>Boina de pintor</span></button>`;
  } else {
    box.innerHTML = `<div class="bau-empty" aria-label="Baú vazio"></div>`;
  }
  showExplorer($("mirror"), draft);
}

function openCloset(from) {
  shutUp();
  closetFrom = from;
  draft = structuredClone(state.avatarSaved ? state.avatar : defaultAvatar());
  closetTab = "cabelo";
  setScreen("closet");
  bus.music("MUS02");
  renderCloset();
}

function saveAvatar() {
  bus.sfx("E01");
  state.avatar = structuredClone(draft);
  state.avatarSaved = true;
  saveState(state);
  paintLooks("idle");
  if (state.introVista && (session.ano || state.ano) && (session.materia || state.materia)) {
    session.ano = session.ano || state.ano;
    session.materia = session.materia || state.materia;
    startGame();
    return;
  }
  enterLobby(true);
}

function enterLobby(greet) {
  setCheer(false);
  setScreen("lobby");
  bus.music("MUS03");
  paintLooks("idle");
  showMadiaIdle();
  $("lobby-num").textContent = String(state.estrelas);
  if (greet && !saidHello && !state.introVista) {
    saidHello = true;
    narrate(["J05"]);
  }
}

function buildChooser() {
  $("years").innerHTML = [1, 2, 3, 4, 5].map((ano) =>
    `<button type="button" class="year sink" data-ano="${ano}" aria-label="${ano}º ano">${ano}º</button>`
  ).join("");
  $("subjects").innerHTML = SUBJECTS.map((subject) =>
    `<button type="button" class="subject sink" data-id="${subject.id}" aria-label="${subject.nome}">${subjectIcon(subject.id)}<span>${subject.nome}</span></button>`
  ).join("");
}

async function beginStory() {
  if (started) return;
  started = true;
  await bus.unlock();
  bus.sfx("E07");
  if (state.introVista) {
    session.ano = state.ano || session.ano;
    session.materia = state.materia || session.materia;
    if (session.materia) document.body.dataset.theme = session.materia;
    if (canPlayNow()) {
      startGame();
      return;
    }
    resumeAfterIntro();
    return;
  }
  bus.music("MUS01");
  setScreen("open");
  setPhase("talk");
  await narrate(["J01", "J02"]);
  if (state.introVista || document.body.dataset.screen !== "open") return;
  setPhase("ano");
  narrate(["J03"]);
}

function pickYear(ano) {
  shutUp();
  bus.sfx("E01");
  session.ano = ano;
  state.ano = ano;
  saveState(state);
  document.querySelectorAll(".year").forEach((btn) => {
    btn.setAttribute("aria-pressed", Number(btn.dataset.ano) === ano ? "true" : "false");
  });
  setPhase("materia");
  if (!state.introVista) narrate(["J04"]);
}

function pickSubject(id) {
  shutUp();
  bus.sfx("E01");
  session.materia = id;
  state.materia = id;
  saveState(state);
  document.body.dataset.theme = id;
  document.querySelectorAll(".subject").forEach((btn) => {
    btn.setAttribute("aria-pressed", btn.dataset.id === id ? "true" : "false");
  });
  if (!state.avatarSaved) openCloset("open");
  else if (state.introVista) startGame();
  else enterLobby(true);
}

function goBack() {
  bus.sfx("E01");
  shutUp();
  session.flow += 1;
  setCheer(false);
  const screen = document.body.dataset.screen;
  if (screen === "play" || screen === "end") {
    enterLobby(false);
    return;
  }
  if (screen === "closet") {
    if (closetFrom === "lobby" && state.avatarSaved) enterLobby(false);
    else {
      setScreen("open");
      setPhase(session.materia ? "materia" : "ano");
      bus.music("MUS01");
    }
    return;
  }
  if (screen === "lobby") {
    setScreen("open");
    setPhase("ano");
    bus.music("MUS01");
  }
}

function dot(color) {
  return `<i class="dot" style="background:${COLORS[color].hex}"></i>`;
}

function targetMini(target) {
  if (target.sprite) return `<img src="assets/img/objects/${target.sprite}.webp" alt="">`;
  return shapeSvg(target.shape);
}

function renderClue(ch) {
  const bits = [];
  if (ch.mix) {
    bits.push(dot(ch.mix[0]), dot(ch.mix[1]), `<img src="assets/img/icons/pincel.webp" alt="">`, targetMini(ch.targets[0]));
  } else if (ch.choice) {
    bits.push(shapeSvg("por-do-sol"), badge("sol"), badge("noite"));
  } else {
    for (const target of ch.targets) bits.push(targetMini(target), badge(COLORS[target.color].ref));
  }
  $("clue").innerHTML = `<p class="clue-line">${LINES[ch.line] || ""}</p>${bits.join("")}`;
}

function renderChallenge(ch) {
  $("targets").innerHTML = ch.targets.map((target) => {
    const art = target.sprite
      ? `<img src="assets/img/objects/${target.sprite}.webp" alt="" data-raw="1">`
      : shapeSvg(target.shape);
    return `<button type="button" class="target sink" data-id="${target.id}" aria-label="${NAMES[target.id] || target.id}">${art}</button>`;
  }).join("");
  const many = session.round.palette.length >= 5;
  $("palette").classList.toggle("is-grid", many);
  $("dock").classList.toggle("has-many", many);
  $("palette").innerHTML = session.round.palette.map((color) => {
    const info = COLORS[color];
    return `<button type="button" class="pot sink" data-color="${color}" aria-label="${info.rotulo}" aria-pressed="false">
      <img src="assets/img/pots/${color}.webp" alt="">
      <span class="pot-name">${info.rotulo}</span>
    </button>`;
  }).join("");
  renderClue(ch);
  const pot = $("cauldron");
  pot.hidden = !ch.mix;
  pot.classList.remove("is-full");
  pot.style.removeProperty("--mix");
  paintMixDots();
  $("hit-slot").hidden = true;
  $("vid-hit").pause();
  $("vid-mix").pause();
  syncPots();
}

function paintMixDots() {
  [$("mix-a"), $("mix-b")].forEach((dotEl, index) => {
    const color = session.mix[index];
    dotEl.style.background = color ? COLORS[color].hex : "transparent";
  });
}

function syncPots() {
  document.querySelectorAll(".pot").forEach((pot) => {
    const on = session.ch?.mix
      ? session.mix.includes(pot.dataset.color)
      : pot.dataset.color === session.brush;
    pot.setAttribute("aria-pressed", on ? "true" : "false");
  });
  document.body.classList.toggle("is-close", !!session.brush && !motionLess());
}

function showDots() {
  $("dots").innerHTML = session.round.challenges.map(() => "<i></i>").join("");
  markDots();
}

function markDots() {
  [...$("dots").children].forEach((dotEl, index) => {
    dotEl.classList.toggle("is-on", index === session.index);
    dotEl.classList.toggle("is-done", index < session.index);
  });
}

function resetPlayfield() {
  clearTimeout(afterWin);
  stopKeyed(keyMadia, madia);
  stopKeyed(keyChild, child);
  madia.classList.remove("is-cheer", "is-keyed", "is-video");
  child.classList.remove("is-cheer", "is-keyed", "is-video");
  document.body.classList.remove("madia-in", "is-close");
  document.body.dataset.celebrating = "0";
  madia.dataset.mode = "idle";
  const bowl = $("cauldron");
  bowl.hidden = true;
  bowl.classList.remove("is-full");
  bowl.style.removeProperty("--mix");
  $("hit-slot").hidden = true;
  $("ghost").hidden = true;
  $("vid-hit").pause();
  $("vid-mix").pause();
  $("vid-cheer").pause();
  $("vid-fala").pause();
  $("vid-madia").pause();
  $("vid-camera").pause();
  $("vid-camera").classList.remove("is-on");
  $("cinematic").hidden = true;
  stickyCaption = false;
  $("caption").hidden = true;
  document.querySelectorAll(".star-fly").forEach((star) => star.remove());
  session.mix = [];
  session.brush = null;
  session.locked = false;
  session.missed = false;
  session.hinted = false;
  paintMixDots();
}

function startGame() {
  if (!state.avatarSaved) {
    openCloset("lobby");
    return;
  }
  session.flow += 1;
  shutUp();
  resetPlayfield();
  bus.sfx("E07");
  session.round = makeRound(session.ano || state.ano || 1, session.materia || state.materia || "portugues");
  session.index = 0;
  session.runStars = 0;
  $("star-num").textContent = "0";
  document.body.dataset.stars = "0";
  setScreen("play");
  bus.music("MUS04");
  showDots();
  const first = session.round.challenges[0];
  session.ch = first;
  first.targets.forEach((target) => { target.done = false; });
  renderChallenge(first);
  markDots();
  introThenChallenge();
}

async function introThenChallenge() {
  const token = session.flow;
  if (!state.introVista) {
    await playCinematic();
    if (token !== session.flow || document.body.dataset.screen !== "play") return;
  }
  if (!state.introVista) {
    state.introVista = true;
    saveState(state);
    syncSkip();
  }
  beginChallenge();
}

async function playCinematic() {
  const token = session.flow;
  const vid = $("vid-camera");
  $("cinematic").hidden = false;
  if (!motionLess()) {
    vid.loop = false;
    try { vid.currentTime = 0; } catch { /* ainda não carregou */ }
    try {
      await vid.play();
      vid.classList.add("is-on");
    } catch { /* o pôster fica no lugar */ }
  }
  await narrate(["M01"]);
  if (token !== session.flow) return;
  vid.pause();
  vid.classList.remove("is-on");
  $("cinematic").hidden = true;
}

async function beginChallenge() {
  const token = session.flow;
  const ch = session.round.challenges[session.index];
  if (!ch) {
    finale();
    return;
  }
  session.ch = ch;
  session.missed = false;
  session.hinted = false;
  session.locked = false;
  session.mix = [];
  session.brush = null;
  ch.targets.forEach((target) => { target.done = false; });
  setCheer(false);
  renderChallenge(ch);
  markDots();
  showMadiaTalk();
  const finished = await narrate(state.introVista ? [ch.line] : ["M02", ch.line]);
  if (token !== session.flow || document.body.dataset.screen !== "play") return;
  if (!finished || document.body.dataset.celebrating === "1") return;
  if (madia.dataset.mode !== "talk") return;
  showMadiaIdle();
}

function onPot(color) {
  if (!session.ch || session.locked) return;
  if (session.ch.mix) {
    addToMix(color);
    return;
  }
  bus.sfx("E03");
  session.brush = session.brush === color ? null : color;
  syncPots();
}

function addToMix(color) {
  if (!session.ch?.mix || session.locked) return;
  if (session.mix.length >= 2) {
    bus.sfx("E06");
    return;
  }
  if (session.mix.includes(color)) return;
  session.mix.push(color);
  bus.sfx("E03");
  paintMixDots();
  syncPots();
  if (session.mix.length < 2) return;
  const result = mixOf(session.mix[0], session.mix[1]) || "lama";
  session.brush = result;
  bus.sfx("E09");
  $("cauldron").classList.add("is-full");
  $("cauldron").style.setProperty("--mix", COLORS[result].hex);
  syncPots();
  if (!motionLess()) {
    const vid = $("vid-mix");
    try { vid.currentTime = 0; } catch { /* sem quadro ainda */ }
    vid.play().catch(() => {});
  }
}

function clearMix() {
  if (!session.ch?.mix || session.locked) return;
  session.mix = [];
  session.brush = null;
  $("cauldron").classList.remove("is-full");
  $("cauldron").style.removeProperty("--mix");
  $("vid-mix").pause();
  paintMixDots();
  syncPots();
  bus.sfx("E01");
}

function onTarget(btn) {
  if (!session.ch || session.locked) return;
  const target = session.ch.targets.find((item) => item.id === btn.dataset.id);
  if (!target || target.done) return;
  if (session.ch.mix && session.mix.length < 2) {
    bus.sfx("E06");
    return;
  }
  if (!session.brush) {
    bus.sfx("E06");
    return;
  }
  if (session.brush !== target.color) {
    miss(btn);
    return;
  }
  bus.sfx("E04");
  paintTarget(btn, target);
  const all = session.ch.targets.every((item) => item.done);
  if (!all) {
    bus.sfx("E05");
    return;
  }
  succeed();
}

function paintTarget(btn, target) {
  target.done = true;
  btn.classList.add("is-painted");
  const hex = COLORS[target.color].hex;
  const img = btn.querySelector("img[data-raw]");
  if (img) {
    const apply = () => {
      if (!img.getAttribute("data-raw")) return;
      img.src = tintToURL(img, hex);
      img.removeAttribute("data-raw");
    };
    if (img.complete && img.naturalWidth) apply();
    else img.addEventListener("load", apply, { once: true });
  } else {
    btn.style.setProperty("--tint", hex);
  }
}

function miss(btn) {
  session.missed = true;
  btn.classList.remove("shake");
  void btn.offsetWidth;
  btn.classList.add("shake");
  bus.sfx("E06");
  if (!session.hinted) {
    session.hinted = true;
    narrate(["J13", "M04"]);
  }
}

function bank(count) {
  state.estrelas += count;
  saveState(state);
  $("lobby-num").textContent = String(state.estrelas);
}

function tickStar() {
  session.runStars += 1;
  $("star-num").textContent = String(session.runStars);
  document.body.dataset.stars = String(session.runStars);
  const num = $("star-num");
  num.classList.remove("pop");
  void num.offsetWidth;
  num.classList.add("pop");
  bus.sfx("E08");
}

function flyOne() {
  const token = session.flow;
  return new Promise((resolve) => {
    if (motionLess()) {
      if (token === session.flow && document.body.dataset.screen === "play") tickStar();
      resolve();
      return;
    }
    const star = document.createElement("img");
    star.src = "assets/img/star.webp";
    star.className = "star-fly";
    star.alt = "";
    const fromEl = document.querySelector("#targets .is-painted") || $("targets");
    const from = fromEl.getBoundingClientRect();
    const to = $("star-hud").getBoundingClientRect();
    const x = from.left + from.width / 2;
    const y = from.top + from.height / 2;
    star.style.left = `${x}px`;
    star.style.top = `${y}px`;
    document.body.append(star);
    let settled = false;
    const done = () => {
      if (settled) return;
      settled = true;
      star.remove();
      if (token === session.flow && document.body.dataset.screen === "play") tickStar();
      resolve();
    };
    const anim = star.animate(
      [
        { transform: "translate(-50%, -50%) scale(1)" },
        { transform: `translate(${to.left + to.width / 2 - x}px, ${to.top + to.height / 2 - y}px) scale(0.35)` },
      ],
      { duration: 720, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" }
    );
    anim.onfinish = done;
    setTimeout(done, 900);
  });
}

function showHitIfButterfly() {
  if (motionLess()) return;
  if (!session.ch?.targets.some((target) => target.sprite === "borboleta")) return;
  const slot = $("hit-slot");
  const vid = $("vid-hit");
  slot.hidden = false;
  try { vid.currentTime = 0; } catch { /* sem quadro ainda */ }
  keyHit.attach(vid);
  keyHit.start();
  vid.play().catch(() => {});
  setTimeout(() => {
    slot.hidden = true;
    vid.pause();
    keyHit.stop();
  }, 4200);
}

async function succeed() {
  if (session.locked) return;
  session.locked = true;
  const token = session.flow;
  const stars = session.missed ? 1 : 2;
  bank(stars);
  setCheer(true);
  showHitIfButterfly();
  bus.sfx("E05");
  const flights = (async () => {
    for (let i = 0; i < stars; i += 1) {
      if (token !== session.flow) return;
      await flyOne();
      await wait(motionLess() ? 30 : 140);
    }
  })();
  await Promise.all([flights, narrate(["J12", "M03"])]);
  if (token !== session.flow || document.body.dataset.screen !== "play") return;
  $("hit-slot").hidden = true;
  session.index += 1;
  if (session.index >= session.round.challenges.length) {
    finale();
    return;
  }
  bus.sfx("E07");
  beginChallenge();
}

async function finale() {
  const token = session.flow;
  setScreen("end");
  setCheer(true);
  bus.music("MUS05");
  bus.sfx("E10");
  $("end-num").textContent = String(session.runStars);
  const earnedNow = !state.inventory.boina;
  if (earnedNow) {
    state.inventory.boina = true;
    state.avatar.boina = true;
    draft.boina = true;
    saveState(state);
    bus.sfx("E11");
  }
  $("end-beret").hidden = !earnedNow;
  paintLooks("cheer");
  showEndForest();
  const vid = $("vid-end");
  if (!motionLess()) {
    try { vid.currentTime = 0; } catch { /* sem quadro ainda */ }
    vid.play().then(() => vid.classList.add("is-on")).catch(() => {});
  }
  clearTimeout(afterWin);
  afterWin = setTimeout(() => {
    if (document.body.dataset.screen === "end") bus.music("MUS03");
  }, 5800);
  await narrate(["J14", "M05"]);
  if (token !== session.flow) return;
}

function showEndForest() {
  const spots = [[12, 14], [62, 12], [8, 40], [70, 38], [36, 6], [48, 52]];
  const colors = (session.round?.palette || []).map((id) => COLORS[id]?.hex).filter(Boolean);
  $("end-bloom").innerHTML = colors.map((hex, index) => {
    const [x, y] = spots[index % spots.length];
    return `<i style="background:${hex};left:${x}%;top:${y}%"></i>`;
  }).join("");
  const root = $("end-forest");
  root.classList.remove("is-alive", "is-calm");
  if (motionLess()) {
    root.classList.add("is-calm");
    document.body.dataset.forest = "viva";
    return;
  }
  document.body.dataset.forest = "voltando";
  requestAnimationFrame(() => {
    root.classList.add("is-alive");
    const done = () => { document.body.dataset.forest = "viva"; };
    root.querySelector("img").addEventListener("animationend", done, { once: true });
    setTimeout(done, 2800);
  });
}

const HEAR_GAP_MS = 700;
let hearQuietUntil = 0;
let hearSerial = 0;

function hearAgain() {
  if (!session.ch || document.body.dataset.screen !== "play") return;
  const now = performance.now();
  if (now < hearQuietUntil) return;
  hearQuietUntil = now + HEAR_GAP_MS;
  const serial = ++hearSerial;
  bus.sfx("E01");
  showMadiaTalk();
  narrate(["J11", session.ch.line]).then((finished) => {
    if (!finished || serial !== hearSerial) return;
    if (document.body.dataset.celebrating === "1") return;
    if (document.body.dataset.screen !== "play") return;
    if (madia.dataset.mode !== "talk") return;
    showMadiaIdle();
  });
}

function toggleCaptions() {
  state.settings.legendas = !state.settings.legendas;
  saveState(state);
  $("btn-cap").setAttribute("aria-pressed", state.settings.legendas ? "true" : "false");
  bus.sfx("E01");
  if (!state.settings.legendas) {
    stickyCaption = false;
    $("caption").hidden = true;
  } else if (session.ch) showCaption(LINES[session.ch.line] || "");
}

function syncSoundButtons() {
  for (const mode of ["all", "voice", "off"]) {
    $(`sound-${mode}`).setAttribute("aria-pressed", state.settings.sound === mode ? "true" : "false");
  }
}

function setSound(mode) {
  state.settings.sound = mode;
  saveState(state);
  bus.applySound(mode);
  syncSoundButtons();
  if (mode !== "off") bus.sfx("E01");
}

function toggleMotion() {
  const less = !motionLess();
  state.settings.motion = less ? "less" : "full";
  state.settings.motionChosen = true;
  saveState(state);
  applyMotion(less);
  bus.sfx("E01");
}

function closeMenu(sound) {
  if ($("menu").hidden) return;
  $("menu").hidden = true;
  $("btn-gear").setAttribute("aria-expanded", "false");
  if (sound) bus.sfx("E01");
}

function toggleMenu() {
  const willOpen = $("menu").hidden;
  $("menu").hidden = !willOpen;
  $("btn-gear").setAttribute("aria-expanded", willOpen ? "true" : "false");
  bus.sfx("E01");
}

function openRules() {
  closeMenu(false);
  $("rules").hidden = false;
  $("rules-text").textContent = LINES.J02;
  bus.sfx("E01");
  narrate(["J02"]);
}

function closeRules() {
  $("rules").hidden = true;
  shutUp();
  bus.sfx("E01");
}

function pickAt(x, y) {
  return document.elementsFromPoint(x, y).find((el) => el.id !== "ghost") || null;
}

function onPointerDown(event) {
  const sink = event.target.closest?.(".sink");
  if (sink) sink.classList.add("is-down");
  const pot = event.target.closest?.(".pot");
  if (pot && session.ch && !session.locked && document.body.dataset.screen === "play") {
    drag = {
      color: pot.dataset.color,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      pointer: event.pointerId,
    };
  }
  if (!$("menu").hidden && !event.target.closest("#menu, #btn-gear")) closeMenu(false);
}

function onPointerMove(event) {
  if (!drag || event.pointerId !== drag.pointer) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.moved) {
    if (dx * dx + dy * dy < 100) return;
    if (Math.abs(dx) > Math.abs(dy)) {
      drag = null;
      return;
    }
    drag.moved = true;
  }
  const ghost = $("ghost");
  ghost.hidden = false;
  ghost.src = `assets/img/pots/${drag.color}.webp`;
  ghost.style.left = `${event.clientX}px`;
  ghost.style.top = `${event.clientY}px`;
}

function onPointerUp(event) {
  document.querySelectorAll(".sink.is-down").forEach((el) => el.classList.remove("is-down"));
  if (!drag || event.pointerId !== drag.pointer) return;
  const info = drag;
  drag = null;
  $("ghost").hidden = true;
  suppressClick = true;
  if (!info.moved) {
    onPot(info.color);
    return;
  }
  const el = pickAt(event.clientX, event.clientY);
  const target = el?.closest?.(".target");
  const cauldron = el?.closest?.("#cauldron");
  if (session.ch?.mix && (cauldron || (target && session.mix.length < 2))) {
    addToMix(info.color);
    return;
  }
  if (target) {
    if (!session.ch?.mix) {
      bus.sfx("E03");
      session.brush = info.color;
      syncPots();
    }
    onTarget(target);
  }
}

function bind() {
  $("btn-start").addEventListener("click", beginStory);
  $("btn-skip").addEventListener("click", () => {
    bus.sfx("E01");
    if ($("btn-skip").dataset.skip === "intro") skipIntro();
    else shutUp();
  });
  $("btn-go").addEventListener("click", () => {
    bus.sfx("E02");
    startGame();
  });
  $("btn-closet").addEventListener("click", () => {
    bus.sfx("E01");
    openCloset("lobby");
  });
  $("btn-save").addEventListener("click", saveAvatar);
  $("btn-back").addEventListener("click", goBack);
  $("btn-gear").addEventListener("click", toggleMenu);
  $("btn-motion").addEventListener("click", toggleMotion);
  $("btn-rules").addEventListener("click", openRules);
  $("btn-rules-close").addEventListener("click", closeRules);
  $("btn-hear").addEventListener("click", hearAgain);
  $("clue").addEventListener("click", (event) => {
    if (!event.target.closest(".clue-line")) return;
    hearAgain();
  });
  $("btn-cap").addEventListener("click", toggleCaptions);
  $("btn-replay").addEventListener("click", () => {
    bus.sfx("E01");
    startGame();
  });
  $("btn-home").addEventListener("click", () => {
    bus.sfx("E01");
    goBack();
  });
  $("mix-clear").addEventListener("click", clearMix);
  $("sound-all").addEventListener("click", () => setSound("all"));
  $("sound-voice").addEventListener("click", () => setSound("voice"));
  $("sound-off").addEventListener("click", () => setSound("off"));
  $("years").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-ano]");
    if (btn) pickYear(Number(btn.dataset.ano));
  });
  $("subjects").addEventListener("click", (event) => {
    const btn = event.target.closest("[data-id]");
    if (btn) pickSubject(btn.dataset.id);
  });
  $("tabs").addEventListener("click", (event) => {
    const tab = event.target.closest("[data-tab]");
    if (!tab) return;
    closetTab = tab.dataset.tab;
    bus.sfx("E01");
    renderCloset();
  });
  $("swatches").addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    bus.sfx("E01");
    if (btn.id === "btn-boina") {
      if (!state.inventory.boina) return;
      draft.boina = !draft.boina;
      if (state.avatarSaved) {
        state.avatar.boina = draft.boina;
        saveState(state);
        paintLooks("idle");
      }
      renderCloset();
      return;
    }
    const kind = btn.dataset.kind;
    if (!kind) return;
    draft[kind] = btn.dataset.hex || btn.dataset.id;
    renderCloset();
  });
  $("targets").addEventListener("click", (event) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const btn = event.target.closest(".target");
    if (btn) onTarget(btn);
  });
  $("palette").addEventListener("click", (event) => {
    if (suppressClick) {
      suppressClick = false;
      return;
    }
    const pot = event.target.closest(".pot");
    if (pot) onPot(pot.dataset.color);
  });
  document.addEventListener("pointerdown", (event) => {
    bus.unlock();
    onPointerDown(event);
  }, true);
  document.addEventListener("pointermove", onPointerMove);
  document.addEventListener("pointerup", onPointerUp);
  document.addEventListener("pointercancel", onPointerUp);
  window.addEventListener("resize", fitForestStill);
  const media = matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener?.("change", (event) => {
    if (state.settings.motionChosen) return;
    applyMotion(event.matches);
  });
  $("forest-a").addEventListener("timeupdate", () => onForestTime($("forest-a"), $("forest-b")));
  $("forest-b").addEventListener("timeupdate", () => onForestTime($("forest-b"), $("forest-a")));
}

function spawnMotes() {
  const box = $("motes");
  const colors = ["#FFCF56", "#FF9474", "#A5E1C7", "#98D3FB", "#fff"];
  for (let i = 0; i < 12; i += 1) {
    const mote = document.createElement("i");
    mote.className = "mote";
    mote.style.left = `${Math.random() * 100}%`;
    mote.style.animationDelay = `${-Math.random() * 10}s`;
    mote.style.animationDuration = `${8 + Math.random() * 7}s`;
    mote.style.background = colors[i % colors.length];
    box.append(mote);
  }
}

const PRELOAD = [
  "assets/img/cover.webp",
  "assets/img/bg-forest.webp",
  "assets/img/bg-forest-p.webp",
  "assets/img/bg-closet.webp",
  "assets/img/madia.webp",
  "assets/img/madia-cheer.webp",
  "assets/img/avatar-girl.webp",
  "assets/img/avatar-boy.webp",
  "assets/img/avatar-cheer.webp",
  "assets/img/btn-play.webp",
  "assets/img/star.webp",
  "assets/img/beret.webp",
  "assets/img/posters/v01.webp",
  "assets/img/posters/v03-camera.webp",
  "assets/img/posters/v07.webp",
  ...POTS.map((color) => `assets/img/pots/${color}.webp`),
  ...OBJECTS.map((name) => `assets/img/objects/${name}.webp`),
];

async function boot() {
  const fill = $("boot-fill");
  let progress = 0.08;
  const tick = (value) => {
    progress = Math.max(progress, value);
    fill.style.height = `${Math.round(progress * 100)}%`;
  };
  const images = Promise.all(PRELOAD.map((src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = img.onerror = () => {
      tick(progress + 0.01);
      resolve();
    };
    img.src = src;
  })));
  const audio = bus.fetchAll((ratio) => tick(0.15 + ratio * 0.55));
  const videos = Promise.all([...document.querySelectorAll("video")].map((vid) => new Promise((resolve) => {
    if (vid.readyState >= 3) return resolve();
    const done = () => resolve();
    vid.addEventListener("canplay", done, { once: true });
    vid.addEventListener("error", done, { once: true });
    setTimeout(done, 8000);
  })));
  const fonts = Promise.race([
    Promise.all([
      document.fonts.load("700 64px Fredoka"),
      document.fonts.load("800 18px Nunito"),
    ]).catch(() => {}),
    wait(2500),
  ]);
  await Promise.all([images, audio, videos, fonts, wait(700)]);
  tick(0.84);
  try {
    await bus.decodeAll();
  } catch (err) {
    console.warn(err);
    bus.ensure();
    for (const [id, arr] of bus.fetched) {
      if (bus.buffers.has(id)) continue;
      try {
        bus.buffers.set(id, await bus.ctx.decodeAudioData(arr.slice(0)));
      } catch { /* segue sem esse som */ }
    }
  }
  tick(1);
  bus.applySound(state.settings.sound);
  applyMotion(motionLess());
  syncSoundButtons();
  $("btn-cap").setAttribute("aria-pressed", state.settings.legendas ? "true" : "false");
  buildChooser();
  paintLooks("idle");
  fitForestStill();
  spawnMotes();
  document.body.dataset.stars = "0";
  document.body.dataset.celebrating = "0";
  document.body.dataset.theme = "";
  setScreen("cover");
  $("boot").classList.add("is-done");
  setTimeout(() => { $("boot").hidden = true; }, 480);
}

document.querySelectorAll("video").forEach((vid) => {
  vid.muted = true;
  vid.playsInline = true;
  vid.autoplay = false;
});

bind();
boot().catch((err) => {
  console.error(err);
  buildChooser();
  setScreen("cover");
  $("boot").hidden = true;
});
