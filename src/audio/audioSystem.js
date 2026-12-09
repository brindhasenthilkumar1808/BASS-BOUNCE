const SETTINGS_KEY = "bass-bounce:menu-settings:v1";

export function createAudioSystem(host = globalThis) {
  let context;
  let masterGain;
  let musicGain;
  let sfxGain;
  let musicTimer;
  let nextBeatTime = 0;
  let beatIndex = 0;
  let musicBpm = 110;
  let lastMode = "ready";
  let volume = 0.7;
  let muted = false;

  loadSettings();

  function loadSettings() {
    try {
      const settings = JSON.parse(host.localStorage?.getItem(SETTINGS_KEY) || "{}");
      volume = Number.isFinite(settings.volume) ? Math.min(1, Math.max(0, settings.volume)) : volume;
      muted = Boolean(settings.muted ?? settings.quietMode);
    } catch {
      // Audio remains optional when storage is unavailable.
    }
  }

  function ensureContext() {
    if (!context) {
      const AudioContextClass = host.AudioContext || host.webkitAudioContext;
      if (!AudioContextClass) return false;
      context = new AudioContextClass();
      masterGain = context.createGain();
      musicGain = context.createGain();
      sfxGain = context.createGain();
      musicGain.connect(masterGain);
      sfxGain.connect(masterGain);
      masterGain.connect(context.destination);
      updateGain();
    }
    if (context.state === "suspended") context.resume().catch(() => {});
    return true;
  }

  function updateGain() {
    if (!masterGain) return;
    masterGain.gain.setTargetAtTime(muted ? 0 : volume, context.currentTime, 0.025);
  }

  function tone({ frequency, endFrequency = frequency, duration = 0.12, gain = 0.12, type = "sine", output = sfxGain, startAt = context?.currentTime }) {
    if (!ensureContext()) return;
    const oscillator = context.createOscillator();
    const envelope = context.createGain();
    const time = startAt ?? context.currentTime;
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, time);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), time + duration);
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(gain, time + 0.012);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(envelope).connect(output);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
  }

  function scheduleMusicBeat(time, index) {
    const barBeat = index % 4;
    tone({ frequency: barBeat === 0 ? 78 : 118, endFrequency: 48, duration: 0.16, gain: barBeat === 0 ? 0.08 : 0.025, type: "sine", output: musicGain, startAt: time });
    if (barBeat === 1 || barBeat === 3) {
      tone({ frequency: 330, endFrequency: 220, duration: 0.045, gain: 0.018, type: "triangle", output: musicGain, startAt: time });
    }
  }

  function startMusic(bpm = 110) {
    if (!ensureContext()) return;
    musicBpm = bpm;
    clearInterval(musicTimer);
    nextBeatTime = context.currentTime + 0.04;
    beatIndex = 0;
    musicTimer = host.setInterval(() => {
      if (!context || context.state === "closed") return;
      const lookAhead = context.currentTime + 0.12;
      const beatLength = 60 / musicBpm;
      while (nextBeatTime < lookAhead) {
        scheduleMusicBeat(nextBeatTime, beatIndex);
        nextBeatTime += beatLength;
        beatIndex += 1;
      }
    }, 40);
  }

  function stopMusic() {
    host.clearInterval(musicTimer);
    musicTimer = undefined;
  }

  function sync(mode, bpm) {
    if (mode === "playing") {
      if (lastMode !== "playing") startMusic(bpm);
    } else {
      stopMusic();
      if (mode === "paused" && context?.state === "running") context.suspend().catch(() => {});
    }
    if (mode === "victory" && lastMode !== "victory") victory();
    if (mode === "gameover" && lastMode !== "gameover") failure();
    lastMode = mode;
  }

  function pulse() {
    if (!ensureContext()) return;
    tone({ frequency: 92, endFrequency: 42, duration: 0.28, gain: 0.18, type: "sine" });
    tone({ frequency: 184, endFrequency: 92, duration: 0.16, gain: 0.05, type: "triangle" });
  }

  function collision() {
    if (!ensureContext()) return;
    tone({ frequency: 110, endFrequency: 44, duration: 0.14, gain: 0.12, type: "sawtooth" });
  }

  function target() {
    if (!ensureContext()) return;
    const start = context.currentTime;
    tone({ frequency: 420, endFrequency: 760, duration: 0.18, gain: 0.07, type: "triangle", startAt: start });
    tone({ frequency: 630, endFrequency: 980, duration: 0.22, gain: 0.045, type: "sine", startAt: start + 0.06 });
  }

  function victory() {
    stopMusic();
    if (!ensureContext()) return;
    const start = context.currentTime;
    [392, 494, 587, 784].forEach((frequency, index) => {
      tone({ frequency, duration: 0.22, gain: 0.075, type: "triangle", startAt: start + index * 0.08 });
    });
  }

  function failure() {
    stopMusic();
    if (!ensureContext()) return;
    const start = context.currentTime;
    [220, 165, 110].forEach((frequency, index) => {
      tone({ frequency, endFrequency: frequency * 0.75, duration: 0.2, gain: 0.08, type: "sawtooth", startAt: start + index * 0.1 });
    });
  }

  function updateSettings({ nextVolume = volume, nextMuted = muted } = {}) {
    volume = Number.isFinite(nextVolume) ? Math.min(1, Math.max(0, nextVolume)) : volume;
    muted = Boolean(nextMuted);
    updateGain();
  }

  function cleanup() {
    stopMusic();
    if (context && context.state !== "closed") context.close().catch(() => {});
    context = undefined;
  }

  const unlock = () => ensureContext();
  const onSettingsChanged = (event) => updateSettings({
    nextVolume: event.detail?.volume,
    nextMuted: event.detail?.muted,
  });
  host.addEventListener?.("pointerdown", unlock, { passive: true });
  host.addEventListener?.("keydown", unlock, { passive: true });
  host.addEventListener?.("bassbounce:audio-settings", onSettingsChanged);

  return {
    sync,
    pulse,
    collision,
    target,
    victory,
    failure,
    updateSettings,
    cleanup() {
      host.removeEventListener?.("pointerdown", unlock);
      host.removeEventListener?.("keydown", unlock);
      host.removeEventListener?.("bassbounce:audio-settings", onSettingsChanged);
      cleanup();
    },
  };
}
