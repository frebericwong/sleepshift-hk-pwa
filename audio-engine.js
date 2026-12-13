/* SleepShift HK v4 — Non-Breathing Clinical Audio Engine (Rep Counters, Cognitive Shuffling, Stimulus Control & 8s Silent Fadeout) */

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
      cueGain.gain.value = 0.22;
      cueGain.connect(masterGain);

      // Gentle low-pass ambient rain/surf noise bed
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 2.0;
      }

      surfNode = ctx.createBufferSource();
      surfNode.buffer = buffer;
      surfNode.loop = true;

      const surfFilter = ctx.createBiquadFilter();
      surfFilter.type = 'lowpass';
      surfFilter.frequency.value = 210;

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
      utter.rate = 0.84;
      utter.pitch = 0.94;
      utter.volume = 0.9;
      window.speechSynthesis.speak(utter);
    } catch (_err) {
      // Safe fallback
    }
  }

  function playSoftChime(freq) {
    const c = ensureContext();
    if (!c || audioMuted || usingMp3) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq || 261.6, now);
    osc.frequency.exponentialRampToValueAtTime((freq || 261.6) * 0.82, now + 0.35);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.14, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);
    osc.connect(g);
    g.connect(cueGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  function startSessionAudio(audioSrc, onSourceResolved) {
    ensureContext();
    usingMp3 = false;
    if (surfGain && ctx && !audioMuted) {
      surfGain.gain.setTargetAtTime(0.09, ctx.currentTime, 0.5);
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

  function triggerClinicalStep(step, cueType) {
    if (audioMuted || usingMp3) return;
    if (cueType === 'acupoint_count' || cueType === 'physio_rep') {
      playSoftChime(293.6);
    } else if (cueType === 'pmr') {
      playSoftChime(step.label.indexOf('收緊') >= 0 ? 293.6 : 196);
    } else if (cueType === 'shuffle') {
      playSoftChime(220);
    } else {
      playSoftChime(246.9);
    }
    speakCantonese(step.voice);
  }

  function previewSound() {
    const c = ensureContext();
    if (surfGain && c && !audioMuted) {
      surfGain.gain.setTargetAtTime(0.09, c.currentTime, 0.2);
    }
    playSoftChime(261.6);
    speakCantonese('音量適中。陣間反轉電話蓋低，跟住我把粵語指令做專屬動作或者聽畫面詞彙就可以。');
    window.setTimeout(() => {
      if (surfGain && ctx) {
        surfGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.6);
      }
    }, 4500);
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
    triggerClinicalStep,
    previewSound,
    fadeOutToSilence,
    stopImmediate
  };
})();
