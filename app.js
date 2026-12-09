const $ = (id) => document.getElementById(id);

// Personalización por persona: nombre y foto se guardan solo en su celular
const custom = JSON.parse(localStorage.getItem("noa-tama-custom") || "{}");
let myName = custom.name || "";
let myPhoto = custom.photo || "";
let pendingPhoto = null;

function greet() {
  return myName ? "¡Hola, " + myName + "!" : "¡Hola!";
}

function phrases() {
  return [
    greet(),
    "¿Jugamos un rato?",
    "Tócame, no muerdo.",
    "¿Ya viste el clima hoy?",
    "Estoy feliz de verte.",
    "¿Me das de comer?",
    "Tengo sueño... o no.",
    "¡Eres lo mejor!",
    "¿Hablamos con Noa?",
    "Me encanta esta pantallita.",
  ];
}

const state = JSON.parse(localStorage.getItem("noa-tama") || "{}");
let happy = state.happy ?? 82;
let food = state.food ?? 74;
let energy = state.energy ?? 88;
let sleeping = false;
let celebrated = false;

function save() {
  localStorage.setItem("noa-tama", JSON.stringify({ happy, food, energy }));
}

function clamp(v) { return Math.max(0, Math.min(100, v)); }

function render() {
  $("bar-happy").style.width = clamp(happy) + "%";
  $("bar-food").style.width = clamp(food) + "%";
  $("bar-energy").style.width = clamp(energy) + "%";
  const mood = $("mood");
  if (sleeping) mood.textContent = "Durmiendo";
  else if (happy >= 70 && energy >= 50) mood.textContent = "Feliz";
  else if (energy < 30) mood.textContent = "Cansada";
  else if (food < 30) mood.textContent = "Hambrienta";
  else mood.textContent = "Tranquila";
}

function say(text) {
  const b = $("bubble");
  b.textContent = text;
  b.style.opacity = "1";
}

function tickClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  $("clock-time").textContent = hh + ":" + mm;
  $("screen-clock").textContent = hh + ":" + mm;
  const days = ["domingo","lunes","martes","miércoles","jueves","viernes","sábado"];
  const months = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  $("clock-date").textContent = days[now.getDay()] + " " + now.getDate() + " " + months[now.getMonth()];
}

// Videos animados del avatar: idle, working, waking, making, milestone
const video = $("noa-video");
let currentClip = "idle";

function playClip(name, opts) {
  opts = opts || {};
  if (!video || myPhoto || sleeping) return;
  currentClip = name;
  video.loop = !!opts.loop;
  video.src = "./assets/noa-" + name + ".mp4";
  video.hidden = false;
  $("noa-img").hidden = true;
  video.play().catch(() => {});
}

if (video) {
  video.addEventListener("ended", () => {
    if (!video.loop && !sleeping && !myPhoto) playClip("idle", { loop: true });
  });
}

function applyCustom() {
  const img = $("noa-img");
  if (!img) return;
  if (myPhoto) {
    img.src = myPhoto;
    img.hidden = false;
    if (video) { video.pause(); video.hidden = true; }
  } else {
    img.hidden = true;
    if (video) video.hidden = false;
    playClip("idle", { loop: true });
  }
}

function maybeCelebrate() {
  if (happy >= 100 && !celebrated) {
    celebrated = true;
    playClip("milestone");
  } else if (happy < 90) {
    celebrated = false;
  }
}

$("ghost-wrap").addEventListener("click", () => {
  if (sleeping) { wake(); return; }
  const w = $("ghost-wrap");
  w.classList.remove("jump"); void w.offsetWidth; w.classList.add("jump");
  happy = clamp(happy + 3);
  playClip("working");
  const list = phrases();
  say(list[Math.floor(Math.random() * list.length)]);
  render(); save(); maybeCelebrate();
});

$("btn-feed").addEventListener("click", () => {
  if (sleeping) { say("Zzz... déjame dormir."); return; }
  const c = $("cookie");
  c.classList.remove("show"); void c.offsetWidth; c.classList.add("show");
  food = clamp(food + 18); happy = clamp(happy + 4);
  playClip("making");
  say(myName ? "¡Ñam! Gracias, " + myName + "." : "¡Ñam! Gracias.");
  setTimeout(() => c.classList.remove("show"), 2000);
  render(); save(); maybeCelebrate();
});

$("btn-play").addEventListener("click", () => {
  if (sleeping) { say("Zzz... mañana jugamos."); return; }
  const b = $("ball");
  b.classList.add("show");
  happy = clamp(happy + 12); energy = clamp(energy - 6);
  playClip("making");
  say("¡Otra vez! ¡Otra vez!");
  setTimeout(() => b.classList.remove("show"), 3500);
  render(); save(); maybeCelebrate();
});

function wake() {
  sleeping = false;
  $("screen").classList.remove("sleeping");
  $("btn-sleep").textContent = "Dormir";
  energy = clamp(energy + 10);
  playClip("waking");
  say("¡Ya desperté! ¿Qué hacemos?");
  render(); save();
}

$("btn-sleep").addEventListener("click", () => {
  if (sleeping) { wake(); return; }
  sleeping = true;
  $("screen").classList.add("sleeping");
  $("btn-sleep").textContent = "Despertar";
  if (video) video.pause();
  say("Buenas noches...");
  render(); save();
});

// Panel Personalizar
function closeSheet() { $("sheet").hidden = true; }
$("btn-customize").addEventListener("click", () => {
  $("input-name").value = myName;
  $("sheet").hidden = false;
});
$("btn-close-sheet").addEventListener("click", closeSheet);
$("sheet").addEventListener("click", (e) => { if (e.target === $("sheet")) closeSheet(); });

$("input-photo").addEventListener("change", (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const im = new Image();
    im.onload = () => {
      const side = Math.min(im.width, im.height);
      const canvas = document.createElement("canvas");
      canvas.width = 480; canvas.height = 480;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(im, (im.width - side) / 2, (im.height - side) / 2, side, side, 0, 0, 480, 480);
      pendingPhoto = canvas.toDataURL("image/jpeg", 0.85);
      say("Foto lista, dale Guardar.");
    };
    im.src = reader.result;
  };
  reader.readAsDataURL(file);
});

$("btn-save-custom").addEventListener("click", () => {
  myName = $("input-name").value.trim();
  if (pendingPhoto) myPhoto = pendingPhoto;
  localStorage.setItem("noa-tama-custom", JSON.stringify({ name: myName, photo: myPhoto }));
  applyCustom();
  say(myName ? "¡Listo, " + myName + "! Ya soy tu Tamagotchi." : "¡Listo! Ya quedó.");
  closeSheet();
});

$("btn-remove-photo").addEventListener("click", () => {
  myPhoto = ""; pendingPhoto = null;
  localStorage.setItem("noa-tama-custom", JSON.stringify({ name: myName, photo: "" }));
  applyCustom();
  say("Volví a ser yo.");
});

// Decaimiento suave con el tiempo
setInterval(() => {
  if (sleeping) { energy = clamp(energy + 4); }
  else { happy = clamp(happy - 1); food = clamp(food - 2); energy = clamp(energy - 1); }
  render(); save();
}, 60000);

// Frases espontáneas
setInterval(() => {
  if (!sleeping && Math.random() < 0.6) {
    const list = phrases();
    say(list[Math.floor(Math.random() * list.length)]);
  }
}, 25000);

tickClock();
setInterval(tickClock, 15000);
render();
applyCustom();
say(greet());

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
