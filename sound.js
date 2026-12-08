// ===== Âm thanh: chuông báo hết giờ, bộ trộn âm môi trường, radio lofi =====

// Đổi đường dẫn này nếu radio không phát được
const LOFI_STREAM_URL = "https://stream.zeno.fm/f3wvbbqmdg8uv";

// Dùng chung 1 AudioContext cho cả chuông và bộ trộn
let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}
// Trình duyệt chỉ cho phát tiếng sau khi người dùng bấm, timer.js gọi hàm này khi bấm Start
function unlockAudio() { getAudioCtx(); }

// --- Chuông báo hết giờ ---
function playAlarm() {
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(587.33, ctx.currentTime);
  gain.gain.setValueAtTime(0.3, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.5);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 1.5);
}

// --- Bộ trộn âm thanh môi trường (tạo bằng tiếng ồn trắng + bộ lọc) ---
const FILTERS = {
  rain:  { type: "lowpass",  freq: 1000 },
  waves: { type: "bandpass", freq: 400 },
  fire:  { type: "bandpass", freq: 1200 },
  night: { type: "highpass", freq: 3000 }
};
const soundGains = {};
let noiseBuffer = null;

function ensureSound(type) {
  if (soundGains[type]) return soundGains[type];
  const ctx = getAudioCtx();
  if (!noiseBuffer) {
    const size = ctx.sampleRate * 2;
    noiseBuffer = ctx.createBuffer(1, size, ctx.sampleRate);
    const out = noiseBuffer.getChannelData(0);
    for (let i = 0; i < size; i++) out[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  src.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = FILTERS[type].type;
  filter.frequency.value = FILTERS[type].freq;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start();
  soundGains[type] = gain;
  return gain;
}

document.querySelectorAll("#ambientMixer input").forEach(input => {
  input.addEventListener("input", () => {
    ensureSound(input.dataset.sound).gain.value = parseFloat(input.value) * 0.3;
  });
});

// --- Radio lofi ---
const lofiBtn = document.getElementById("lofiBtn");
const lofiMsg = document.getElementById("lofiMsg");
let lofiAudio = null;

lofiBtn.addEventListener("click", () => {
  if (!lofiAudio) {
    lofiAudio = new Audio(LOFI_STREAM_URL);
    lofiAudio.addEventListener("error", () => {
      lofiMsg.textContent = "Không phát được radio, đường dẫn có thể đã hỏng.";
      lofiBtn.textContent = "▶ phát";
    });
  }
  if (lofiAudio.paused) {
    lofiMsg.textContent = "";
    lofiAudio.play()
      .then(() => { lofiBtn.textContent = "❚❚ dừng"; })
      .catch(() => { lofiMsg.textContent = "Không phát được radio."; });
  } else {
    lofiAudio.pause();
    lofiBtn.textContent = "▶ phát";
  }
});
