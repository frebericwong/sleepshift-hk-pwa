/* SleepShift HK v3 — Eyes-Closed Acoustic Ear-Cues, Night Surf Bed, Cantonese Voice Guidance & 8-Second Sleep Fade */

(function () {
  let ctx = null;
  let masterGain = null;
  let surfNode = null;
  let surfGain = null;
  let cueGain = null;
  let mp3Audio = null;

  let voiceEnabled = true;
  let audioMuted = false;
  let usingMp3 = false;

  function ensureContext() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!ctx) {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = 0.9;
      masterGain.connect(ctx.destination);

      cueGain = ctx.createGain();
      cueGain.gain.value = 0.25;
      cueGain.connect(masterGain);

      // Build soothing procedural night surf / brown noise buffer (4s loopable)
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.2;
      }

      surfNode = ctx.createBufferSource();
      surfNode.buffer = buffer;
      surfNode.loop = true;

      const surfFilter = ctx.createBiquadFilter();
      surfFilter.type = 'lowpass';
      surfFilter.frequency.value = 215;

      surfGain = ctx.createGain();
      surfGain.gain.value = 0.0001;

      surfNode.connect(surfFilter);
      surfFilter.connect(surfGain);
      surfGain.connect(masterGain);
      surfNode.start();
    }

    if (ctx.state === 'suspended') {
      ctx.resume();
    }
    return ctx;
  }

  function setOptions(opts) {
    if (typeof opts.muted === 'boolean') {
      audioMuted = opts.muted;
      if (mp3Audio) mp3Audio.muted = audioMuted;
      if (masterGain && ctx) {
        masterGain.gain.setTargetAtTime(audioMuted ? 0.0001 : 0.9, ctx.currentTime, 0.18);
      }
      if (audioMuted && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
    if (typeof opts.voiceEnabled === 'boolean') {
      voiceEnabled = opts.voiceEnabled;
      if (!voiceEnabled && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  }

  function pickCantoneseVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => /zh[-_]?HK|yue/i.test(v.lang)) ||
      voices.find((v) => /hong kong|cantonese|粵/i.test(v.name)) ||
      voices.find((v) => /zh[-_]?TW/i.test(v.lang)) ||
      null
    );
  }

  function speakCantonese(text) {
    if (audioMuted || !voiceEnabled || usingMp3) return;
    if (!('speechSynthesis' in window) || !text) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const voice = pickCantoneseVoice();
      if (voice) utter.voice = voice;
      utter.lang = voice ? voice.lang : 'zh-HK';
      utter.rate = 0.80;
      utter.pitch = 0.92;
      utter.volume = 0.88;
      window.speechSynthesis.speak(utter);
    } catch (_err) {
      // Safe fallback when speech synthesis is unavailable
    }
  }

  function playTone(startFreq, endFreq, durationSec, peakVol, type) {
    const c = ensureContext();
    if (!c || audioMuted || usingMp3) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    const filter = c.createBiquadFilter();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    if (endFreq && endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + durationSec);
    }

    filter.type = 'lowpass';
    filter.frequency.value = 520;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peakVol, now + Math.min(0.45, durationSec * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(cueGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.05);
  }

  function playAcupointWoodChime() {
    const c = ensureContext();
    if (!c || audioMuted || usingMp3) return;
    const now = c.currentTime;
    [0, 0.24].forEach((offset) => {
      const osc = c.createOscillator();
      const g = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(329.6, now + offset);
      osc.frequency.exponentialRampToValueAtTime(220, now + offset + 0.2);
      g.gain.setValueAtTime(0.0001, now + offset);
      g.gain.linearRampToValueAtTime(0.16, now + offset + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);
      osc.connect(g);
      g.connect(cueGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    });
    if (navigator.vibrate) {
      try {
        navigator.vibrate([25, 45, 25]);
      } catch (_err) {
        // Ignore vibration block
      }
    }
  }

  function startSessionAudio(audioSrc, onSourceResolved) {
    ensureContext();
    usingMp3 = false;
    if (surfGain && ctx && !audioMuted) {
      surfGain.gain.setTargetAtTime(0.12, ctx.currentTime, 0.5);
    }
    if (!audioSrc) {
      if (onSourceResolved) onSourceResolved('synth');
      return;
    }

    if (!mp3Audio) {
      mp3Audio = new Audio();
      mp3Audio.preload = 'none';
    }
    mp3Audio.pause();
    mp3Audio.currentTime = 0;
    mp3Audio.src = audioSrc;
    mp3Audio.muted = audioMuted;

    const p = mp3Audio.play();
    if (p && typeof p.then === 'function') {
      p.then(() => {
        usingMp3 = true;
        if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        if (surfGain && ctx) surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.3);
        if (onSourceResolved) onSourceResolved('mp3');
      }).catch(() => {
        usingMp3 = false;
        if (onSourceResolved) onSourceResolved('synth');
      });
    } else if (onSourceResolved) {
      onSourceResolved('synth');
    }
  }

  function playPhaseCue(phase, isFirstCycle, speakEveryPhase) {
    if (audioMuted || usingMp3) return;
    const c = ensureContext();
    if (!c) return;

    if (surfGain) {
      const surfVol = phase.type === 'exhale' ? 0.16 : 0.08;
      surfGain.gain.setTargetAtTime(surfVol, c.currentTime, 0.6);
    }

    if (phase.type === 'inhale') {
      playTone(174, 246.9, Math.min(2.6, phase.durationMs / 1000), 0.14, 'sine');
    } else if (phase.type === 'topup') {
      playTone(246.9, 293.6, 1.1, 0.12, 'sine');
    } else if (phase.type === 'acupoint' || phase.type === 'hold') {
      playAcupointWoodChime();
    } else if (phase.type === 'exhale') {
      playTone(233, 130.8, Math.min(3.5, phase.durationMs / 1000), 0.14, 'sine');
    }

    if (isFirstCycle || speakEveryPhase) {
      speakCantonese(phase.voice);
    }
  }

  function previewSound() {
    const c = ensureContext();
    if (surfGain && c && !audioMuted) {
      surfGain.gain.setTargetAtTime(0.11, c.currentTime, 0.2);
    }
    playTone(174, 246.9, 1.8, 0.14, 'sine');
    speakCantonese('音量舒適。陣間反轉電話蓋低，合埋眼聽聲呼吸就得。');
    window.setTimeout(() => {
      if (surfGain && ctx) {
        surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.6);
      }
    }, 4200);
  }

  function fadeOutToSilence(onDone) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (mp3Audio && usingMp3) {
      let vol = mp3Audio.volume;
      const step = setInterval(() => {
        vol = Math.max(0, vol - 0.08);
        mp3Audio.volume = vol;
        if (vol <= 0.01) {
          clearInterval(step);
          mp3Audio.pause();
          mp3Audio.volume = 1;
          if (onDone) onDone();
        }
      }, 450);
      return;
    }
    if (surfGain && ctx) {
      surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 2.2);
    }
    window.setTimeout(() => {
      if (onDone) onDone();
    }, 6500);
  }

  function stopImmediate() {
    usingMp3 = false;
    if (mp3Audio) {
      mp3Audio.pause();
      mp3Audio.currentTime = 0;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (surfGain && ctx) {
      surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.15);
    }
  }

  window.SleepShiftAudio = {
    setOptions,
    startSessionAudio,
    playPhaseCue,
    previewSound,
    fadeOutToSilence,
    stopImmediate
  };
})();
