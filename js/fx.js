// Sons synthétisés (aucun fichier à charger) et confettis. Un son qui échoue ne bloque jamais le jeu.
(function (root) {
  const KEY = 'accountant-tycoon-muted';
  const COLORS = ['#ffc43d', '#22a06b', '#ff6b6b', '#4dabf7', '#b197fc'];
  const PIECES = 60;
  const SCRATCH_GAP = 0.07;

  // Chaque note : [fréquence en Hz, début en s, durée en s].
  const TUNES = {
    tap: [[520, 0, 0.05]],
    buy: [[440, 0, 0.07], [660, 0.06, 0.1]],
    cash: [[988, 0, 0.07], [1319, 0.07, 0.18]],
    win: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.1], [1047, 0.27, 0.3]],
    lose: [[330, 0, 0.16], [262, 0.15, 0.3]],
    fanfare: [[523, 0, 0.14], [523, 0.16, 0.14], [784, 0.32, 0.14], [1047, 0.48, 0.45]],
  };

  let context = null;
  let lastScratch = 0;
  let muted = readMuted();

  function readMuted() {
    try {
      return localStorage.getItem(KEY) === '1';
    } catch (error) {
      console.error('Préférence de son illisible', error);
      return false;
    }
  }

  // Les navigateurs n'autorisent le son qu'après un geste du joueur.
  function unlock() {
    const Audio = root.AudioContext || root.webkitAudioContext;
    if (!Audio) return;
    context = context || new Audio();
    if (context.state === 'suspended') context.resume().catch((error) => console.error('Son bloqué', error));
  }

  function output(volume, start, duration) {
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(context.destination);
    return gain;
  }

  function play(name) {
    if (muted || context?.state !== 'running') return;
    const now = context.currentTime;
    TUNES[name].forEach(([frequency, delay, duration]) => {
      const osc = context.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      osc.connect(output(0.12, now + delay, duration));
      osc.start(now + delay);
      osc.stop(now + delay + duration);
    });
  }

  function scratch() {
    if (muted || context?.state !== 'running' || context.currentTime - lastScratch < SCRATCH_GAP) return;
    lastScratch = context.currentTime;
    const buffer = context.createBuffer(1, context.sampleRate * SCRATCH_GAP, context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i += 1) samples[i] = Math.random() * 2 - 1;
    const noise = context.createBufferSource();
    noise.buffer = buffer;
    noise.connect(output(0.05, lastScratch, SCRATCH_GAP));
    noise.start();
  }

  function confetti() {
    if (root.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const app = document.querySelector('.app');
    for (let i = 0; i < PIECES; i += 1) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = COLORS[i % COLORS.length];
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      piece.style.setProperty('--drift', `${Math.random() * 120 - 60}px`);
      app.append(piece);
      setTimeout(() => piece.remove(), 2400);
    }
  }

  function toggleMute() {
    muted = !muted;
    try {
      localStorage.setItem(KEY, muted ? '1' : '0');
    } catch (error) {
      console.error('Préférence de son non enregistrée', error);
    }
    return muted;
  }

  function celebrate() {
    play('fanfare');
    confetti();
  }

  root.addEventListener('pointerdown', unlock, { capture: true });
  root.addEventListener('keydown', unlock, { capture: true });
  root.FX = { play, scratch, confetti, celebrate, toggleMute, isMuted: () => muted };
})(this);
