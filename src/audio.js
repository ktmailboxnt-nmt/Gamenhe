// Âm thanh tổng hợp bằng WebAudio (không cần file âm thanh): đánh, chí mạng, kỹ năng, nổ, rơi đồ xịn, lên cấp, trùm.
let ac = null, master = null, on = true;
const last = {};
// khoảng cách tối thiểu giữa 2 lần phát cùng một tiếng (giây) để khỏi rè tai khi đánh đông quái
const GAP = { hit: 0.07, hit2: 0.06, crit: 0.09, skill: 0.12, boom: 0.12, rare: 0.4, level: 0.6, boss: 1, die: 1, ui: 0.05 };

export function setSound(v) { on = v; if (master) master.gain.value = v ? 0.5 : 0; }
// Trình duyệt chỉ cho bật âm thanh sau lần chạm đầu tiên
export function unlockAudio() {
  if (ac) { if (ac.state === 'suspended') ac.resume().catch(() => {}); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  try {
    ac = new AC();
    master = ac.createGain(); master.gain.value = on ? 0.5 : 0; master.connect(ac.destination);
  } catch (e) { ac = null; }
}
function tone(type, f0, f1, dur, vol, delay = 0) {
  const t = ac.currentTime + delay;
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
let noiseBuf = null;
function noise(dur, vol, freq, delay = 0) {
  if (!noiseBuf) {
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.6, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = ac.currentTime + delay;
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noiseBuf; f.type = 'lowpass'; f.frequency.value = freq;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
}
export function sfx(name) {
  if (!ac || !on || ac.state !== 'running') return;
  const now = ac.currentTime;
  if (last[name] && now - last[name] < (GAP[name] || 0.05)) return;
  last[name] = now;
  try {
    switch (name) {
      case 'hit': noise(0.07, 0.25, 1800); tone('square', 180, 90, 0.06, 0.05); break;
      case 'hit2': noise(0.09, 0.22, 2600); tone('triangle', 320, 140, 0.08, 0.06); break;
      case 'crit': noise(0.12, 0.35, 3200); tone('sawtooth', 520, 130, 0.14, 0.09); break;
      case 'skill': tone('sawtooth', 220, 660, 0.18, 0.07); noise(0.2, 0.15, 1200); break;
      case 'boom': noise(0.45, 0.45, 500); tone('sine', 110, 40, 0.4, 0.2); break;
      case 'rare': [660, 880, 1320].forEach((f, i) => tone('triangle', f, 0, 0.25, 0.08, i * 0.08)); break;
      case 'level': [523, 659, 784, 1046].forEach((f, i) => tone('square', f, 0, 0.22, 0.06, i * 0.1)); break;
      case 'boss': tone('sawtooth', 90, 60, 0.9, 0.14); tone('sawtooth', 135, 70, 0.9, 0.08); noise(0.8, 0.2, 300); break;
      case 'die': tone('triangle', 300, 60, 0.9, 0.12); break;
      case 'ui': tone('sine', 900, 700, 0.05, 0.05); break;
      case 'enh_ok': [784, 1046, 1568].forEach((f, i) => tone('triangle', f, 0, 0.3, 0.08, i * 0.07)); break;
      case 'enh_fail': tone('sawtooth', 220, 80, 0.4, 0.1); break;
      default: break;
    }
  } catch (e) { /* bỏ qua lỗi âm thanh */ }
}
