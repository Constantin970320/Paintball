// Paintball Bomb Timer - PWA
const DURATION_SECONDS = 120;

const AUDIO_URLS = {
  planted: "https://soundfxcenter.com/video-games/counter-strike/8d82b5_Counter_Strike_Bomb_Has_Been_Planted_Sound_Effect.mp3",
  defused: "https://soundfxcenter.com/video-games/counter-strike/8d82b5_Counter_Strike_Bomb_Has_Been_Defused_Sound_Effect.mp3"
  // tick + explosion are synthesized via WebAudio so we don't rely on external files
};

let remaining = DURATION_SECONDS;
let timerId = null;
let state = "idle"; // idle | running | defused | exploded
let audioCtx;
let gainNode;

const elTimer = document.getElementById("timer");
const elPlant = document.getElementById("plant");
const elDefuse = document.getElementById("defuse");
const elStatus = document.getElementById("status");
const elInstall = document.getElementById("install");
const elReset = document.getElementById("reset");
const elVolume = document.getElementById("volume");

const sfx = {
  planted: new Audio(AUDIO_URLS.planted),
  defused: new Audio(AUDIO_URLS.defused)
};

// volume control
function setVolume(v){
  sfx.planted.volume = v;
  sfx.defused.volume = v;
  if (gainNode) gainNode.gain.value = v; // WebAudio for tick/explosion
}
elVolume.addEventListener("input", (e)=> setVolume(parseFloat(e.target.value)));

// Prepare WebAudio for tick/explosion
function ensureAudioContext(){
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    gainNode = audioCtx.createGain();
    gainNode.gain.value = parseFloat(elVolume.value);
    gainNode.connect(audioCtx.destination);
  }
}

// Helper: 1-character display with zero pad
function fmt(n){ return n.toString().padStart(2,"0"); }
function render(){
  const m = Math.floor(remaining/60);
  const s = remaining % 60;
  elTimer.textContent = `${fmt(m)}:${fmt(s)}`;
}
function setStatus(text){
  elStatus.textContent = text;
}

// WebAudio tick: short filtered noise burst (or click) every second
function playTick(){
  ensureAudioContext();
  const dur = 0.03;
  const o = audioCtx.createOscillator();
  o.type = "square";
  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.0, audioCtx.currentTime);
  g.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
  o.connect(g);
  g.connect(gainNode);
  o.frequency.value = 1200;
  o.start();
  o.stop(audioCtx.currentTime + dur);
}

// WebAudio explosion: noise with lowpass sweep + decay
function playExplosion(){
  ensureAudioContext();
  const duration = 1.4;
  // Noise buffer
  const bufferSize = audioCtx.sampleRate * duration;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i=0;i<bufferSize;i++){ data[i] = (Math.random()*2-1) * Math.pow(1 - i/bufferSize, 1.1); }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;

  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(12000, audioCtx.currentTime);
  filter.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + duration);

  const g = audioCtx.createGain();
  g.gain.setValueAtTime(0.8, audioCtx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + duration);

  noise.connect(filter);
  filter.connect(g);
  g.connect(gainNode);
  noise.start();
}

// Controls
function start(){
  if (state === "running") return;
  remaining = DURATION_SECONDS;
  render();
  state = "running";
  elTimer.classList.remove("safe","exploded");
  elTimer.classList.add("running");
  elPlant.disabled = true;
  elDefuse.disabled = false;
  setStatus("Bomba a fost plantată!");
  sfx.planted.currentTime = 0;
  sfx.planted.play().catch(()=>{});
  ensureAudioContext();
  playTick();
  if (navigator.vibrate) navigator.vibrate(50);

  timerId = setInterval(() => {
    remaining--;
    render();
    playTick();
    if (remaining <= 0){
      clearInterval(timerId);
      timerId = null;
      state = "exploded";
      elDefuse.disabled = true;
      elPlant.disabled = false;
      elTimer.classList.remove("running","safe");
      elTimer.classList.add("exploded");
      setStatus("💥 BOOM!");
      playExplosion();
      if (navigator.vibrate) navigator.vibrate([120,80,120,80,250]);
    }
  }, 1000);
}

function defuse(){
  if (state !== "running") return;
  clearInterval(timerId);
  timerId = null;
  state = "defused";
  elTimer.classList.remove("running","exploded");
  elTimer.classList.add("safe");
  elDefuse.disabled = true;
  elPlant.disabled = false;
  setStatus("Bomba a fost defuzată!");
  sfx.defused.currentTime = 0;
  sfx.defused.play().catch(()=>{});
  if (navigator.vibrate) navigator.vibrate([40,40,120]);
}

function reset(){
  clearInterval(timerId);
  timerId = null;
  state = "idle";
  remaining = DURATION_SECONDS;
  render();
  elTimer.classList.remove("running","safe","exploded");
  elPlant.disabled = false;
  elDefuse.disabled = true;
  setStatus("Pregătit");
}

elPlant.addEventListener("click", start);
elDefuse.addEventListener("click", defuse);
elReset.addEventListener("click", reset);

// Initial
render();
setStatus("Pregătit");
setVolume(parseFloat(elVolume.value));

// PWA install prompt
let deferredPrompt;
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  elInstall.hidden = false;
});
elInstall.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  elInstall.disabled = true;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice.catch(()=>{});
  deferredPrompt = null;
  setTimeout(()=>{ elInstall.hidden = true; elInstall.disabled = false; }, 400);
});

// Register service worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./service-worker.js').catch(console.error);
  });
}
