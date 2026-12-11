// 改这里即可定制祝福。首屏不会展示这些内容，点击后才揭晓。
const CONFIG = {
  friend: '我们特别的朋友',
  sender: '送给你，来自一个希望你每天开心的人',
  message: '愿它载着你，去吃想吃的美食，\n见想见的人，追喜欢的风。\n新的一岁，把日子过成你喜欢的样子。'
};

const invitation = document.getElementById('invitation');
const surprise = document.getElementById('surprise');
const openButton = document.getElementById('open');
const canvas = document.getElementById('confetti');
const ctx = canvas.getContext('2d');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelector('.birthday-copy > .tiny').textContent = `给${CONFIG.friend}`;
document.getElementById('personal-message').textContent = CONFIG.message;
document.getElementById('sender').textContent = `— ${CONFIG.sender}`;
let opening = false;
let animationId;

openButton.addEventListener('click', () => {
  if (opening) return;
  opening = true;
  startMusic(reducedMotion.matches ? 0 : 1.15);
  openButton.disabled = true;
  invitation.classList.add('opening');
  window.setTimeout(() => {
    invitation.hidden = true;
    surprise.hidden = false;
    document.body.classList.remove('intro-mode');
    document.querySelector('meta[name="theme-color"]').content = '#ece5ef';
    document.title = '生日快乐，快乐出发！';
    window.scrollTo({top: 0, behavior: 'instant'});
    document.getElementById('birthday-title').focus({preventScroll: true});
    celebrate();
  }, reducedMotion.matches ? 0 : 1150);
});

document.getElementById('replay').addEventListener('click', () => {
  stopMusic();
  cancelAnimationFrame(animationId);
  ctx?.clearRect(0, 0, canvas.width, canvas.height);
  surprise.hidden = true;
  invitation.hidden = false;
  document.body.classList.add('intro-mode');
  document.querySelector('meta[name="theme-color"]').content = '#ece5ef';
  invitation.classList.remove('opening');
  opening = false;
  openButton.disabled = false;
  document.title = '有一份消息，等你打开';
  window.scrollTo({top: 0, behavior: 'instant'});
  openButton.focus({preventScroll: true});
});

function celebrate() {
  if (reducedMotion.matches || !ctx) return;
  cancelAnimationFrame(animationId);
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = width * dpr;
  canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const colors = ['#ffa66b', '#f8e0b3', '#b5cf8c', '#baa8df', '#ffffff'];
  const particles = Array.from({length: 130}, () => ({
    x: width / 2, y: height * .38,
    vx: (Math.random() - .5) * 19, vy: -4 - Math.random() * 13,
    size: 3 + Math.random() * 5, rotation: Math.random() * Math.PI,
    spin: (Math.random() - .5) * .15,
    color: colors[Math.floor(Math.random() * colors.length)]
  }));
  let last = performance.now();
  const start = last;
  function frame(now) {
    const step = Math.min((now - last) / 16.67, 2);
    last = now;
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.max(0, 1 - Math.max(0, now - start - 2200) / 1300);
    for (const p of particles) {
      p.x += p.vx * step; p.y += p.vy * step;
      p.vy += .16 * step; p.rotation += p.spin * step;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rotation);
      ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * .6); ctx.restore();
    }
    if (now - start < 3500) animationId = requestAnimationFrame(frame);
    else ctx.clearRect(0, 0, width, height);
  }
  animationId = requestAnimationFrame(frame);
}

// 点击时解锁音频，使用本地合成旋律，无需外部音频资源。
const musicButton = document.getElementById('music-toggle');
let audioContext;
let musicTimer;
let musicOn = false;
let musicGeneration = 0;
const voices = new Set();
const birthdayMelody = [
  [67,.5],[67,.5],[69,1],[67,1],[72,1],[71,2],
  [67,.5],[67,.5],[69,1],[67,1],[74,1],[72,2],
  [67,.5],[67,.5],[79,1],[76,1],[72,1],[71,1],[69,2],
  [77,.5],[77,.5],[76,1],[72,1],[74,1],[72,2.5]
];
function updateMusicButton() {
  musicButton.textContent = musicOn ? '♫ 音乐开' : '♫ 音乐关';
  musicButton.setAttribute('aria-pressed', String(musicOn));
  musicButton.setAttribute('aria-label', musicOn ? '关闭生日音乐' : '播放生日音乐');
}
async function startMusic(delay = 0) {
  if (musicOn) return;
  const AudioEngine = window.AudioContext || window.webkitAudioContext;
  if (!AudioEngine) {
    musicButton.textContent = '音乐不可用';
    musicButton.disabled = true;
    return;
  }
  const generation = ++musicGeneration;
  try {
    audioContext ||= new AudioEngine();
    musicOn = true;
    updateMusicButton();
    await audioContext.resume();
    if (!musicOn || generation !== musicGeneration) return;
    scheduleMelody(delay);
  } catch {
    stopMusic();
  }
}
function scheduleMelody(delay = 0) {
  if (!musicOn) return;
  const start = audioContext.currentTime + delay + .08;
  let time = start;
  const beat = .32; // 约 188 BPM，欢快的三拍子生日歌。
  for (const [note, length] of birthdayMelody) {
    playTone(note, time, length * beat, .075, 'triangle');
    playTone(note + 12, time, length * beat * .65, .025, 'sine');
    time += length * beat;
  }
  // 每小节低音 + 两次和弦，形成轻快的舞曲律动。
  const chords = [[48,60,64,67],[55,59,62,67],[55,59,62,67],[48,60,64,67],
    [48,60,64,67],[53,60,65,69],[55,59,62,67],[48,60,64,67]];
  const bars = Math.ceil((time - start) / (beat * 3));
  for (let bar = 0; bar < bars; bar++) {
    const chord = chords[bar % chords.length];
    const barTime = start + bar * beat * 3;
    playTone(chord[0], barTime, beat * .8, .085, 'triangle');
    for (let pulse = 1; pulse < 3; pulse++) {
      for (const note of chord.slice(1)) {
        playTone(note, barTime + pulse * beat, beat * .55, .025, 'triangle');
      }
    }
    for (let pulse = 0; pulse < 3; pulse++) {
      playDrum(barTime + pulse * beat, pulse === 0);
    }
  }
  const loopDuration = bars * beat * 3 + beat;
  musicTimer = window.setTimeout(() => scheduleMelody(), (delay + .08 + loopDuration) * 1000);
}

function playTone(note, time, duration, volume, type) {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = 440 * Math.pow(2, (note - 69) / 12);
    gain.gain.setValueAtTime(0, time);
    gain.gain.linearRampToValueAtTime(volume, time + .012);
    gain.gain.exponentialRampToValueAtTime(.001, time + Math.max(.1, duration * .95));
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    voices.add(oscillator);
    oscillator.onended = () => {
      voices.delete(oscillator);
      oscillator.disconnect();
      gain.disconnect();
    };
    oscillator.start(time);
    oscillator.stop(time + duration + .05);
}

function playDrum(time, kick) {
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = kick ? 'sine' : 'triangle';
  oscillator.frequency.setValueAtTime(kick ? 140 : 1800, time);
  oscillator.frequency.exponentialRampToValueAtTime(kick ? 45 : 600, time + .08);
  gain.gain.setValueAtTime(kick ? .13 : .022, time);
  gain.gain.exponentialRampToValueAtTime(.001, time + .12);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  voices.add(oscillator);
  oscillator.onended = () => {
    voices.delete(oscillator);
    oscillator.disconnect();
    gain.disconnect();
  };
  oscillator.start(time);
  oscillator.stop(time + .14);
}
function stopMusic() {
  musicOn = false;
  musicGeneration++;
  window.clearTimeout(musicTimer);
  for (const voice of voices) {
    try { voice.stop(); } catch { /* 已停止。 */ }
  }
  voices.clear();
  updateMusicButton();
}
musicButton.addEventListener('click', () => musicOn ? stopMusic() : startMusic());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopMusic();
});
