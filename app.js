const $ = (id) => document.getElementById(id);

const PHRASES = [
  "¡Hola, Eber!",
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

const state = JSON.parse(localStorage.getItem("noa-tama") || "{}");
let happy = state.happy ?? 82;
let food = state.food ?? 74;
let energy = state.energy ?? 88;
let sleeping = false;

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

$("ghost-wrap").addEventListener("click", () => {
  if (sleeping) { wake(); return; }
  const w = $("ghost-wrap");
  w.classList.remove("jump"); void w.offsetWidth; w.classList.add("jump");
  happy = clamp(happy + 3);
  say(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
  render(); save();
});

$("btn-feed").addEventListener("click", () => {
  if (sleeping) { say("Zzz... déjame dormir."); return; }
  const c = $("cookie");
  c.classList.remove("show"); void c.offsetWidth; c.classList.add("show");
  food = clamp(food + 18); happy = clamp(happy + 4);
  say("¡Ñam! Gracias, Eber.");
  setTimeout(() => c.classList.remove("show"), 2000);
  render(); save();
});

$("btn-play").addEventListener("click", () => {
  if (sleeping) { say("Zzz... mañana jugamos."); return; }
  const b = $("ball");
  b.classList.add("show");
  happy = clamp(happy + 12); energy = clamp(energy - 6);
  say("¡Otra vez! ¡Otra vez!");
  setTimeout(() => b.classList.remove("show"), 3500);
  render(); save();
});

function wake() {
  sleeping = false;
  $("screen").classList.remove("sleeping");
  $("btn-sleep").textContent = "Dormir";
  energy = clamp(energy + 10);
  say("¡Ya desperté! ¿Qué hacemos?");
  render(); save();
}

$("btn-sleep").addEventListener("click", () => {
  if (sleeping) { wake(); return; }
  sleeping = true;
  $("screen").classList.add("sleeping");
  $("btn-sleep").textContent = "Despertar";
  say("Buenas noches...");
  render(); save();
});

// Decaimiento suave con el tiempo
setInterval(() => {
  if (sleeping) { energy = clamp(energy + 4); }
  else { happy = clamp(happy - 1); food = clamp(food - 2); energy = clamp(energy - 1); }
  render(); save();
}, 60000);

// Frases espontáneas
setInterval(() => {
  if (!sleeping && Math.random() < 0.6) say(PHRASES[Math.floor(Math.random() * PHRASES.length)]);
}, 25000);

tickClock();
setInterval(tickClock, 15000);

// La foto de Noa se pide con la fecha del día para que siempre se vea el atuendo actual
const _d = new Date();
const _v = _d.getFullYear() + "-" + String(_d.getMonth() + 1).padStart(2, "0") + "-" + String(_d.getDate()).padStart(2, "0");
const _img = document.getElementById("noa-img");
if (_img) _img.src = "./assets/noa.jpg?v=" + _v;
render();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}
