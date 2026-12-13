/* SleepShift HK / ExpertShift HK — Interactive Dual-Track PWA Application */

(function () {
  const { LIVE_CHECKOUT_CONFIG, AUDIO_SESSIONS, BRAND_PRESETS, QUIZ_CONTENT, resolveBrandConfig } =
    window.SleepShiftConfig;
  const STORAGE_KEY = 'sleepshift_hk_state_v1';

  const resolved = resolveBrandConfig();

  const state = {
    config: resolved.config,
    hideBar: resolved.hideBar,
    builderOpen: false,
    view: 'landing', // 'landing' | 'quiz' | 'paywall' | 'practice'
    quizStep: 0, // 0: pain, 1: trigger, 2: failed, 3: somatic + PDPO
    answers: {
      painIdx: null,
      triggerIdx: null,
      failedIdx: null,
      somaticScores: [1, 1, 0],
      pdpoAccepted: false
    },
    payMethod: 'Apple Pay / 信用卡',
    unlocked: false,
    completedNights: 0,
    preState: '個腦好亂',
    activeSessionId: 'day1', // 'day1' | 'day2' | 'day3' | 'sos'
    sosMode: false,
    pacerRunning: false,
    audioMuted: false,
    audioSourceMode: 'synth', // 'mp3' | 'synth'
    pacerRemainingSec: 240,
    pacerPhaseIndex: 0
  };

  let pacerTimer = null;
  let phaseTimeout = null;
  let audioCtx = null;
  let droneGain = null;
  let droneOsc1 = null;
  let droneOsc2 = null;
  let mp3Player = null;

  const SIGH_PHASES = [
    {
      cls: 'phase-inhale1',
      durationMs: 3500,
      title: '用鼻深吸氣（7 分滿）',
      freq: 174
    },
    {
      cls: 'phase-inhale2',
      durationMs: 1500,
      title: '鼻再短促補吸一口！',
      freq: 196
    },
    {
      cls: 'phase-exhale',
      durationMs: 6000,
      title: '用口慢慢長呼氣⋯⋯鬆晒啲膊頭',
      freq: 130.8
    }
  ];

  const SOS_PHASES = [
    {
      cls: 'phase-inhale1',
      durationMs: 4000,
      title: '鼻輕吸 4 秒',
      freq: 146.8
    },
    {
      cls: 'phase-hold',
      durationMs: 7000,
      title: '輕輕閉氣停頓 7 秒',
      freq: 146.8
    },
    {
      cls: 'phase-exhale',
      durationMs: 8000,
      title: '緩慢吐氣 8 秒⋯⋯沉落張床度',
      freq: 110
    }
  ];

  function getActiveSession() {
    return AUDIO_SESSIONS.find((s) => s.id === state.activeSessionId) || AUDIO_SESSIONS[0];
  }

  function getActiveScriptCue(session, elapsedSec) {
    const cues = session.scriptCues || [];
    let current = session.summary || '';
    for (let i = 0; i < cues.length; i += 1) {
      if (elapsedSec >= cues[i].atSec) {
        current = cues[i].text;
      }
    }
    return current;
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.completedNights === 'number') {
        state.completedNights = Math.min(14, Math.max(0, saved.completedNights));
      }
      if (typeof saved.unlocked === 'boolean') {
        state.unlocked = saved.unlocked;
      }
    } catch (_err) {
      // Ignore storage read issues in restricted previews
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          completedNights: state.completedNights,
          unlocked: state.unlocked
        })
      );
    } catch (_err) {
      // Ignore storage write issues in restricted previews
    }
  }

  function showToast(msg) {
    const el = document.getElementById('toast-banner');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('is-visible');
    void el.offsetWidth;
    el.classList.add('is-visible');
    window.clearTimeout(showToast._tid);
    showToast._tid = window.setTimeout(() => {
      el.classList.remove('is-visible');
    }, 2600);
  }

  function computeHyperarousalScore() {
    const painScore =
      state.answers.painIdx !== null
        ? QUIZ_CONTENT.painOptions[state.answers.painIdx].baseScore
        : 26;
    const triggerScore =
      state.answers.triggerIdx !== null
        ? QUIZ_CONTENT.triggerOptions[state.answers.triggerIdx].baseScore
        : 15;
    const failedScore =
      state.answers.failedIdx !== null
        ? QUIZ_CONTENT.failedOptions[state.answers.failedIdx].baseScore
        : 12;
    const somaticSum = state.answers.somaticScores.reduce((acc, v) => acc + v * 5, 0);
    return Math.min(94, Math.max(58, painScore + triggerScore + failedScore + somaticSum));
  }

  function stopMp3Player() {
    if (mp3Player) {
      mp3Player.pause();
      mp3Player.currentTime = 0;
    }
  }

  function initOrResumeSynthAudio() {
    if (state.audioMuted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) {
      audioCtx = new AudioCtx();
      droneGain = audioCtx.createGain();
      droneGain.gain.value = 0.001;

      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;

      droneOsc1 = audioCtx.createOscillator();
      droneOsc1.type = 'sine';
      droneOsc1.frequency.value = 130.8;

      droneOsc2 = audioCtx.createOscillator();
      droneOsc2.type = 'triangle';
      droneOsc2.frequency.value = 196;

      const subGain = audioCtx.createGain();
      subGain.gain.value = 0.18;

      droneOsc1.connect(filter);
      droneOsc2.connect(subGain);
      subGain.connect(filter);
      filter.connect(droneGain);
      droneGain.connect(audioCtx.destination);

      droneOsc1.start();
      droneOsc2.start();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    if (droneGain && audioCtx && state.audioSourceMode === 'synth') {
      droneGain.gain.setTargetAtTime(0.06, audioCtx.currentTime, 0.35);
    }
  }

  function updateAudioTone(freq) {
    if (mp3Player && state.audioSourceMode === 'mp3') {
      mp3Player.muted = state.audioMuted;
      if (droneGain && audioCtx) {
        droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
      }
      return;
    }
    if (!audioCtx || !droneOsc1 || !droneGain) return;
    if (state.audioMuted || !state.pacerRunning) {
      droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.25);
      return;
    }
    droneOsc1.frequency.setTargetAtTime(freq, audioCtx.currentTime, 0.45);
    droneOsc2.frequency.setTargetAtTime(freq * 1.5, audioCtx.currentTime, 0.45);
    droneGain.gain.setTargetAtTime(0.065, audioCtx.currentTime, 0.3);
  }

  function tryStartSessionAudio(session) {
    if (state.audioMuted) return;
    if (!mp3Player) {
      mp3Player = new Audio();
      mp3Player.preload = 'none';
    }
    stopMp3Player();
    mp3Player.src = session.audioSrc;
    mp3Player.muted = state.audioMuted;

    const playPromise = mp3Player.play();
    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          state.audioSourceMode = 'mp3';
          if (droneGain && audioCtx) {
            droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
          }
          const srcLabel = document.getElementById('audio-source-badge');
          if (srcLabel) srcLabel.textContent = '🎧 廣東話真人錄音播放中';
        })
        .catch(() => {
          state.audioSourceMode = 'synth';
          initOrResumeSynthAudio();
        });
    } else {
      state.audioSourceMode = 'synth';
      initOrResumeSynthAudio();
    }
  }

  function stopPacer(resetTime) {
    state.pacerRunning = false;
    window.clearInterval(pacerTimer);
    window.clearTimeout(phaseTimeout);
    stopMp3Player();
    if (droneGain && audioCtx) {
      droneGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.2);
    }
    if (resetTime) {
      const session = getActiveSession();
      state.pacerRemainingSec = session.durationSec;
      state.pacerPhaseIndex = 0;
    }
  }

  function runPacerPhase() {
    if (!state.pacerRunning) return;
    const session = getActiveSession();
    const phases = session.pacerMode === 'sos478' ? SOS_PHASES : SIGH_PHASES;
    const phase = phases[state.pacerPhaseIndex % phases.length];

    const orb = document.getElementById('breathing-orb');
    const instrEl = document.getElementById('pacer-instruction');
    const captionEl = document.getElementById('pacer-caption');

    if (orb) orb.className = 'orb-core ' + phase.cls;
    if (instrEl) instrEl.textContent = phase.title;
    if (captionEl) {
      const elapsed = session.durationSec - state.pacerRemainingSec;
      captionEl.textContent = getActiveScriptCue(session, elapsed);
    }

    updateAudioTone(phase.freq);

    phaseTimeout = window.setTimeout(() => {
      if (!state.pacerRunning) return;
      state.pacerPhaseIndex = (state.pacerPhaseIndex + 1) % phases.length;
      runPacerPhase();
    }, phase.durationMs);
  }

  function startPacer() {
    const session = getActiveSession();
    state.audioSourceMode = 'synth';
    initOrResumeSynthAudio();
    tryStartSessionAudio(session);
    state.pacerRunning = true;
    state.pacerPhaseIndex = 0;
    runPacerPhase();

    window.clearInterval(pacerTimer);
    pacerTimer = window.setInterval(() => {
      if (!state.pacerRunning) return;
      state.pacerRemainingSec = Math.max(0, state.pacerRemainingSec - 1);
      const timerEl = document.getElementById('pacer-timer');
      if (timerEl) {
        const m = String(Math.floor(state.pacerRemainingSec / 60)).padStart(2, '0');
        const s = String(state.pacerRemainingSec % 60).padStart(2, '0');
        timerEl.textContent = `${m}:${s}`;
      }
      const captionEl = document.getElementById('pacer-caption');
      if (captionEl) {
        const elapsed = session.durationSec - state.pacerRemainingSec;
        captionEl.textContent = getActiveScriptCue(session, elapsed);
      }
      if (state.pacerRemainingSec === 0) {
        stopPacer(true);
        showToast('神經降頻引導完成！而家可以打卡記錄');
        renderView();
      }
    }, 1000);
    renderView();
  }

  function selectSession(sessionId) {
    stopPacer(false);
    state.activeSessionId = sessionId;
    const session = getActiveSession();
    state.pacerRemainingSec = session.durationSec;
    state.pacerPhaseIndex = 0;

    const shouldBeSos = sessionId === 'sos';
    state.sosMode = shouldBeSos;
    document.body.classList.toggle('sos-mode', shouldBeSos);
    renderHeader();
    renderView();
  }

  function buildCustomDemoUrl() {
    const nameInput = document.getElementById('input-custom-name');
    const priceInput = document.getElementById('input-custom-price');
    const upsellInput = document.getElementById('input-custom-upsell');

    const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : '陳志明物理治療中心';
    const price = priceInput && priceInput.value.trim() ? priceInput.value.trim() : '280';
    const upsell = upsellInput && upsellInput.value.trim() ? upsellInput.value.trim() : '1 對 1 頸椎及自律神經評估';

    const baseUrl = window.location.origin === 'null' ? './index.html' : window.location.origin + window.location.pathname;
    const qs = new URLSearchParams({
      brand: 'physio',
      mode: 'b2b',
      name,
      price,
      upsell,
      hidebar: '1'
    });
    return `${baseUrl}?${qs.toString()}`;
  }

  function applyPreset(presetKey) {
    stopPacer(true);
    state.sosMode = false;
    state.activeSessionId = 'day1';
    document.body.classList.remove('sos-mode');
    state.config = Object.assign({}, BRAND_PRESETS[presetKey]);
    renderTopBar();
    renderHeader();
    renderView();
  }

  function renderTopBar() {
    const bar = document.getElementById('bdm-bar');
    if (!bar) return;
    if (state.hideBar) {
      bar.classList.add('is-hidden');
      return;
    }
    bar.classList.remove('is-hidden');

    document.querySelectorAll('[data-preset]').forEach((btn) => {
      const k = btn.getAttribute('data-preset');
      btn.classList.toggle('is-active', state.config.key === k && !state.builderOpen);
    });

    const toggleBuilderBtn = document.getElementById('btn-toggle-builder');
    if (toggleBuilderBtn) {
      toggleBuilderBtn.classList.toggle('is-active', state.builderOpen);
    }

    const drawer = document.getElementById('builder-drawer');
    if (drawer) {
      drawer.classList.toggle('is-open', state.builderOpen);
    }

    const urlPreview = document.getElementById('url-preview');
    if (urlPreview) {
      urlPreview.textContent = buildCustomDemoUrl();
    }
  }

  function renderHeader() {
    const nameEl = document.getElementById('brand-name');
    const subEl = document.getElementById('brand-sub');
    const sosBtn = document.getElementById('btn-header-sos');
    if (nameEl) nameEl.textContent = state.config.brandName;
    if (subEl) subEl.textContent = state.config.subtitle;
    if (sosBtn) {
      sosBtn.classList.toggle('is-sos', state.sosMode);
      sosBtn.textContent = state.sosMode ? '退出夜間防藍光' : '3AM 夜醒急救';
    }
  }

  function renderLanding() {
    const isB2B = state.config.mode === 'b2b';
    return `
      <section class="surface-card" aria-label="睡眠評估首頁">
        <span class="section-kicker">${state.config.expertTitle}</span>
        <h1 class="hero-title">${state.config.landingHook}</h1>
        <p class="hero-desc">${state.config.landingSub}</p>

        <ul class="meta-list">
          <li class="meta-item"><span class="meta-dot">•</span><span>60 秒評估出你嘅交感神經緊繃盲點</span></li>
          <li class="meta-item"><span class="meta-dot">•</span><span>每晚 4 分鐘廣東話生理嘆息實戰導引（唔使睇英文冥想）</span></li>
          <li class="meta-item"><span class="meta-dot">•</span><span>內置凌晨 3 點零藍光急救掣 ＋ 每晚 WhatsApp 貼心提醒</span></li>
          ${
            isB2B
              ? `<li class="meta-item"><span class="meta-dot">•</span><span>完成 14 晚伴跑可全額抵扣 <strong>${state.config.upsellTitle}</strong> 費用</span></li>`
              : ''
          }
        </ul>

        <button id="btn-start-quiz" class="btn-primary" type="button">
          立即開始 60 秒免費睡眠神經評估
        </button>

        ${
          state.unlocked
            ? `<button id="btn-jump-practice" class="btn-secondary" type="button">已解鎖課程：直接進入第 ${Math.min(14, state.completedNights + 1)} 晚練習 (${state.completedNights}/14)</button>`
            : ''
        }
      </section>
      <p class="compliance-foot">本系統屬日常睡前放鬆習慣與呼吸節律輔助工具，非醫療診斷或藥物治療；私隱資料依香港《個人資料（私隱）條例》嚴格加密處理。</p>
    `;
  }

  function renderQuiz() {
    const step = state.quizStep;
    const pct = ((step + 1) / 4) * 100;

    let bodyHtml = '';
    if (step === 0) {
      bodyHtml = `
        <span class="section-kicker">第 1 題（共 4 步）</span>
        <h1 class="section-heading">最近最困擾你嘅睡眠狀況係邊一種？</h1>
        <div class="options-stack">
          ${QUIZ_CONTENT.painOptions
            .map(
              (opt, idx) => `
            <button id="opt-pain-${idx}" class="option-btn ${state.answers.painIdx === idx ? 'is-selected' : ''}" data-quiz-pain="${idx}" type="button">
              <span>${opt.label}</span>
              <span class="option-mark">✓</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    } else if (step === 1) {
      bodyHtml = `
        <span class="section-kicker">第 2 題（共 4 步）</span>
        <h1 class="section-heading">臨瞓前通常係咩令你個神經落唔到閘？</h1>
        <div class="options-stack">
          ${QUIZ_CONTENT.triggerOptions
            .map(
              (opt, idx) => `
            <button id="opt-trigger-${idx}" class="option-btn ${state.answers.triggerIdx === idx ? 'is-selected' : ''}" data-quiz-trigger="${idx}" type="button">
              <span>${opt.label}</span>
              <span class="option-mark">✓</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    } else if (step === 2) {
      bodyHtml = `
        <span class="section-kicker">第 3 題（共 4 步）</span>
        <h1 class="section-heading">之前有冇試過以下方法但覺得無用？</h1>
        <div class="options-stack">
          ${QUIZ_CONTENT.failedOptions
            .map(
              (opt, idx) => `
            <button id="opt-failed-${idx}" class="option-btn ${state.answers.failedIdx === idx ? 'is-selected' : ''}" data-quiz-failed="${idx}" type="button">
              <span>${opt.label}</span>
              <span class="option-mark">✓</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    } else {
      bodyHtml = `
        <span class="section-kicker">第 4 步・身體基線核對</span>
        <h1 class="section-heading">最後 3 秒身體訊號核對，即刻生成個人報告</h1>
        <div class="options-stack">
          ${QUIZ_CONTENT.somaticQuestions
            .map((q, qIdx) => {
              const cur = state.answers.somaticScores[qIdx];
              return `
                <div class="somatic-row">
                  <div class="somatic-question">${q}</div>
                  <div class="tri-toggle">
                    <button id="somatic-${qIdx}-2" class="tri-btn ${cur === 2 ? 'is-active' : ''}" data-somatic="${qIdx}:2" type="button">成日係</button>
                    <button id="somatic-${qIdx}-1" class="tri-btn ${cur === 1 ? 'is-active' : ''}" data-somatic="${qIdx}:1" type="button">有時</button>
                    <button id="somatic-${qIdx}-0" class="tri-btn ${cur === 0 ? 'is-active' : ''}" data-somatic="${qIdx}:0" type="button">唔係</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <label class="consent-box" for="chk-pdpo-consent">
          <input id="chk-pdpo-consent" type="checkbox" ${state.answers.pdpoAccepted ? 'checked' : ''} />
          <span>本人同意《收集個人資料聲明》(PDPO)，上述評估作答僅用於即時計算本人之「夜間神經亢奮指數」及個人化睡眠練習建議。</span>
        </label>

        <button id="btn-submit-quiz" class="btn-primary" type="button" ${state.answers.pdpoAccepted ? '' : 'disabled'}>
          生成我嘅睡眠神經評估報告
        </button>
      `;
    }

    return `
      <section class="surface-card" aria-label="睡眠評估問題">
        <div class="progress-meta">
          <span>進度 ${step + 1} / 4</span>
          <button id="btn-quiz-back" class="icon-pill-btn" type="button">返回上一步</button>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>
        ${bodyHtml}
      </section>
    `;
  }

  function renderPaywall() {
    const score = computeHyperarousalScore();
    const painObj = QUIZ_CONTENT.painOptions[state.answers.painIdx ?? 0];
    const trigObj = QUIZ_CONTENT.triggerOptions[state.answers.triggerIdx ?? 0];
    const failObj = QUIZ_CONTENT.failedOptions[state.answers.failedIdx ?? 0];
    const isB2B = state.config.mode === 'b2b';
    const isLivePay =
      LIVE_CHECKOUT_CONFIG.enabled &&
      (LIVE_CHECKOUT_CONFIG.stripePaymentLink || LIVE_CHECKOUT_CONFIG.paymeLink);

    const methods = ['Apple Pay / 信用卡', 'PayMe', 'FPS 轉數快'];

    return `
      <section class="surface-card" aria-label="評估結果與專屬方案">
        <div class="score-banner">
          <div>
            <div class="section-kicker">你的夜間交感神經亢奮指數</div>
            <div class="score-value">${score}<span class="score-unit"> / 100</span></div>
          </div>
          <span class="score-badge">${score >= 78 ? '偏高警戒・急需降頻' : '中度亢奮・易受干擾'}</span>
        </div>

        <h1 class="section-heading">
          專為解決你「${painObj.mirrorTag}」及「${trigObj.mirrorTag}」嘅 14 晚睡前 4 分鐘神經降頻計劃
        </h1>

        <div class="mirror-quote">
          <span class="mirror-highlight">點解之前唔見效？</span> ${failObj.mirrorText}
        </div>

        <ul class="meta-list">
          <li class="meta-item"><span class="meta-dot">✓</span><span><strong>14 晚廣東話 4 分鐘生理嘆息引導</strong>（每晚只需 240 秒幫迷走神經減速）</span></li>
          <li class="meta-item"><span class="meta-dot">✓</span><span><strong>3AM 夜醒零藍光急救掣</strong>（凌晨醒咗 1 撳即跟呼吸，唔再越睇鐘越精神）</span></li>
          <li class="meta-item"><span class="meta-dot">✓</span><span><strong>每晚 22:30 WhatsApp 溫柔提你放低手機</strong>（一撳連結即入練習，零額外 App 負擔）</span></li>
        </ul>

        ${
          isB2B
            ? `
          <div class="o2o-voucher-box">
            <div class="o2o-title">🎁 ${state.config.brandName} 專屬完成回贈</div>
            <div class="o2o-desc">完成 14 晚打卡後，系統自動發放 <strong>HK$${state.config.price} 現金抵扣券</strong>，全額扣減預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」費用！</div>
          </div>
        `
            : ''
        }

        <div class="price-block">
          <div>
            <div class="section-kicker">14 晚完整通行證（首月任用 3AM 急救庫）</div>
            <div class="price-main">HK$${state.config.price}</div>
          </div>
          <div class="price-note">
            約每日 HK$${Math.round(state.config.price / 14)}<br/>
            ${isB2B ? '無任何隱藏自動扣款' : `次月可選自願續訂 HK$${state.config.renewalPrice}/月`}
          </div>
        </div>

        <div class="field-group">
          <span class="field-label">選擇香港本地即時付款方式：</span>
          <div class="pay-methods">
            ${methods
              .map(
                (m, idx) => `
              <button id="pay-method-${idx}" class="pay-btn ${state.payMethod === m ? 'is-active' : ''}" data-pay="${m}" type="button">${m}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <button id="btn-unlock-demo" class="btn-primary" type="button">
          ${
            isLivePay
              ? `立即以 ${state.payMethod} 付款 HK$${state.config.price} 解鎖`
              : '立即解鎖第 1 晚練習（Demo 免付費一鍵體驗）'
          }
        </button>

        <button id="btn-retake-quiz" class="btn-secondary" type="button">
          重新測試選項
        </button>
      </section>
      <p class="compliance-foot">7 日無條件滿意保證｜本產品屬日常身心放鬆與呼吸訓練工具，不作任何醫療診斷或替代醫生處方藥物之用途。</p>
    `;
  }

  function renderPractice() {
    const currentNight = Math.min(14, state.completedNights + 1);
    const isFinished = state.completedNights >= 14;
    const isB2B = state.config.mode === 'b2b';
    const session = getActiveSession();
    const mm = String(Math.floor(state.pacerRemainingSec / 60)).padStart(2, '0');
    const ss = String(state.pacerRemainingSec % 60).padStart(2, '0');

    const cells = Array.from({ length: 14 }, (_, i) => {
      const n = i + 1;
      const done = n <= state.completedNights;
      const current = !isFinished && n === currentNight;
      return `<div class="night-cell ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}">N${n}${done ? ' ✓' : ''}</div>`;
    }).join('');

    return `
      <section class="surface-card" aria-label="14 晚睡眠降頻練習區">
        <div class="progress-meta">
          <span class="section-kicker">${state.sosMode ? '🚨 3AM 夜醒零藍光急救模式' : `Wave 1 錄音課節（總進度 ${state.completedNights}/14 晚）`}</span>
          <button id="btn-toggle-mute" class="icon-pill-btn" type="button">${state.audioMuted ? '🔇 靜音中' : '🔊 療癒聲頻開啟'}</button>
        </div>

        <div class="state-chips" aria-label="切換今晚練習音軌">
          ${AUDIO_SESSIONS.map(
            (s) => `
            <button id="session-tab-${s.id}" class="state-chip ${state.activeSessionId === s.id ? 'is-active' : ''}" data-session="${s.id}" type="button">${s.shortLabel}</button>
          `
          ).join('')}
        </div>

        <h1 class="section-heading">${session.title}</h1>

        <div>
          <div class="field-label" style="margin-bottom: 6px;">開始前，你而家身體邊度最繃緊？</div>
          <div class="state-chips">
            ${QUIZ_CONTENT.practiceStates
              .map(
                (st, idx) => `
              <button id="chip-state-${idx}" class="state-chip ${state.preState === st ? 'is-active' : ''}" data-prestate="${st}" type="button">${st}</button>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="pacer-stage">
          <div class="orb-frame">
            <div class="orb-ring"></div>
            <div id="breathing-orb" class="orb-core"></div>
          </div>
          <div id="pacer-instruction" class="pacer-instruction">
            ${state.pacerRunning ? '跟住光圈節奏呼吸' : '撳下面「開始引導」即播放音頻與呼吸引導'}
          </div>
          <div id="pacer-caption" class="pacer-caption">
            ${state.pacerRunning ? getActiveScriptCue(session, session.durationSec - state.pacerRemainingSec) : session.summary}
          </div>
          <div id="audio-source-badge" class="field-label">
            ${state.audioSourceMode === 'mp3' ? '🎧 廣東話真人錄音播放中' : '🌊 內置療癒聲頻 ＋ 同步廣東話提詞（上載 MP3 即自動替換）'}
          </div>
          <div id="pacer-timer" class="pacer-timer">${mm}:${ss}</div>

          <div class="pacer-controls">
            <button id="btn-pacer-toggle" class="btn-primary" type="button" style="flex: 2;">
              ${state.pacerRunning ? '暫停練習' : `▶ 開始 ${Math.round(session.durationSec / 60)} 分鐘引導`}
            </button>
            <button id="btn-sos-toggle" class="btn-secondary" type="button" style="flex: 1;">
              ${state.sosMode ? '返標準睡前版' : '🚨 3AM 急救'}
            </button>
          </div>
        </div>

        <button id="btn-checkin-night" class="btn-primary" type="button" ${isFinished ? 'disabled' : ''}>
          ${isFinished ? '🎉 已完成全部 14 晚降頻伴跑！' : `✓ 完成第 ${currentNight} 晚練習打卡（眼皮開始重）`}
        </button>

        <div>
          <div class="progress-meta" style="margin-bottom: 8px;">
            <span>14 晚打卡進度 (${state.completedNights} / 14)</span>
            <button id="btn-demo-fastforward" class="icon-pill-btn" type="button">⚡ Demo 模擬打爆 14 晚</button>
          </div>
          <div class="nights-grid">${cells}</div>
        </div>

        ${
          isFinished
            ? `
          <div class="voucher-unlocked">
            <div class="o2o-title">
              ${isB2B ? `🏆 恭喜！已解鎖 ${state.config.brandName} HK$${state.config.price} 現金券` : '🏆 恭喜完成 14 晚！你嘅深層睡眠穩定度已大幅提升'}
            </div>
            <div class="o2o-desc">
              ${
                isB2B
                  ? `優惠碼 <strong>SHIFT14-${state.config.price}</strong> 已生效！憑此畫面預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」即減 HK$${state.config.price}。`
                  : `想保持每晚高質深睡？可選擇續訂「深度睡眠與自律神經調頻庫」（HK$${state.config.renewalPrice}/月，隨時取消），或預約合作物理治療／中醫評估。`
              }
            </div>
            <button id="btn-voucher-action" class="btn-primary" type="button">
              ${isB2B ? `WhatsApp 預約「${state.config.upsellTitle}」` : '領取合作睡前調理專家 8 折券'}
            </button>
          </div>
        `
            : ''
        }

        <div class="whatsapp-card">
          <div class="whatsapp-meta">💬 每晚 22:30 WhatsApp 自動伴跑提醒（預覽效果）</div>
          <div class="whatsapp-text">
            「夜晚好！你尋晚揀咗『${state.preState}』後順利完成打卡。今晚 22:30 記得放低手機，撳呢條 4 分鐘連結幫神經落閘 👉 ${window.location.origin === 'null' ? 'https://sleepshift.hk' : window.location.origin}/?paid=1」
          </div>
        </div>

        <button id="btn-reset-progress" class="btn-secondary" type="button">重設打卡紀錄並返回首頁</button>
      </section>
    `;
  }

  function renderView() {
    const root = document.getElementById('app-main');
    if (!root) return;
    if (state.view === 'landing') root.innerHTML = renderLanding();
    else if (state.view === 'quiz') root.innerHTML = renderQuiz();
    else if (state.view === 'paywall') root.innerHTML = renderPaywall();
    else if (state.view === 'practice') root.innerHTML = renderPractice();
    attachViewListeners();
  }

  function attachViewListeners() {
    const startBtn = document.getElementById('btn-start-quiz');
    if (startBtn) {
      startBtn.addEventListener('click', () => {
        state.view = 'quiz';
        state.quizStep = 0;
        renderView();
      });
    }

    const jumpBtn = document.getElementById('btn-jump-practice');
    if (jumpBtn) {
      jumpBtn.addEventListener('click', () => {
        state.view = 'practice';
        renderView();
      });
    }

    document.querySelectorAll('[data-quiz-pain]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.answers.painIdx = parseInt(btn.getAttribute('data-quiz-pain'), 10);
        state.quizStep = 1;
        renderView();
      });
    });

    document.querySelectorAll('[data-quiz-trigger]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.answers.triggerIdx = parseInt(btn.getAttribute('data-quiz-trigger'), 10);
        state.quizStep = 2;
        renderView();
      });
    });

    document.querySelectorAll('[data-quiz-failed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.answers.failedIdx = parseInt(btn.getAttribute('data-quiz-failed'), 10);
        state.quizStep = 3;
        renderView();
      });
    });

    document.querySelectorAll('[data-somatic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [qStr, valStr] = btn.getAttribute('data-somatic').split(':');
        state.answers.somaticScores[parseInt(qStr, 10)] = parseInt(valStr, 10);
        renderView();
      });
    });

    const pdpoChk = document.getElementById('chk-pdpo-consent');
    if (pdpoChk) {
      pdpoChk.addEventListener('change', (e) => {
        state.answers.pdpoAccepted = e.target.checked;
        const submitBtn = document.getElementById('btn-submit-quiz');
        if (submitBtn) submitBtn.disabled = !state.answers.pdpoAccepted;
      });
    }

    const submitQuizBtn = document.getElementById('btn-submit-quiz');
    if (submitQuizBtn) {
      submitQuizBtn.addEventListener('click', () => {
        if (!state.answers.pdpoAccepted) return;
        state.view = 'paywall';
        renderView();
      });
    }

    const backBtn = document.getElementById('btn-quiz-back');
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        if (state.quizStep > 0) {
          state.quizStep -= 1;
        } else {
          state.view = 'landing';
        }
        renderView();
      });
    }

    document.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payMethod = btn.getAttribute('data-pay');
        renderView();
      });
    });

    const unlockBtn = document.getElementById('btn-unlock-demo');
    if (unlockBtn) {
      unlockBtn.addEventListener('click', () => {
        if (LIVE_CHECKOUT_CONFIG.enabled) {
          if (state.payMethod === 'PayMe' && LIVE_CHECKOUT_CONFIG.paymeLink) {
            window.location.href = LIVE_CHECKOUT_CONFIG.paymeLink;
            return;
          }
          if (LIVE_CHECKOUT_CONFIG.stripePaymentLink) {
            window.location.href = LIVE_CHECKOUT_CONFIG.stripePaymentLink;
            return;
          }
        }
        state.unlocked = true;
        saveProgress();
        state.view = 'practice';
        showToast(`已模擬以 ${state.payMethod} 解鎖第 1 晚練習`);
        renderView();
      });
    }

    const retakeBtn = document.getElementById('btn-retake-quiz');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', () => {
        state.view = 'quiz';
        state.quizStep = 0;
        renderView();
      });
    }

    document.querySelectorAll('[data-session]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectSession(btn.getAttribute('data-session'));
      });
    });

    document.querySelectorAll('[data-prestate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.preState = btn.getAttribute('data-prestate');
        renderView();
      });
    });

    const pacerToggleBtn = document.getElementById('btn-pacer-toggle');
    if (pacerToggleBtn) {
      pacerToggleBtn.addEventListener('click', () => {
        if (state.pacerRunning) {
          stopPacer(false);
          renderView();
        } else {
          startPacer();
        }
      });
    }

    const sosToggleBtn = document.getElementById('btn-sos-toggle');
    if (sosToggleBtn) {
      sosToggleBtn.addEventListener('click', () => {
        toggleSosMode();
      });
    }

    const muteBtn = document.getElementById('btn-toggle-mute');
    if (muteBtn) {
      muteBtn.addEventListener('click', () => {
        state.audioMuted = !state.audioMuted;
        if (!state.audioMuted && state.pacerRunning) {
          initOrResumeSynthAudio();
        }
        updateAudioTone(146.8);
        renderView();
      });
    }

    const checkinBtn = document.getElementById('btn-checkin-night');
    if (checkinBtn) {
      checkinBtn.addEventListener('click', () => {
        if (state.completedNights < 14) {
          state.completedNights += 1;
          saveProgress();
          showToast(`完成第 ${state.completedNights} 晚神經降頻打卡！`);
          renderView();
        }
      });
    }

    const ffBtn = document.getElementById('btn-demo-fastforward');
    if (ffBtn) {
      ffBtn.addEventListener('click', () => {
        state.completedNights = 14;
        saveProgress();
        showToast('已模擬完成 14 晚！請查看下方專屬轉化優惠券');
        renderView();
      });
    }

    const voucherBtn = document.getElementById('btn-voucher-action');
    if (voucherBtn) {
      voucherBtn.addEventListener('click', () => {
        if (LIVE_CHECKOUT_CONFIG.enabled && LIVE_CHECKOUT_CONFIG.whatsappBusinessPhone) {
          const msg = encodeURIComponent(
            `你好！我已完成 ${state.config.brandName} 14 晚降頻打卡，憑優惠碼 SHIFT14-${state.config.price} 預約「${state.config.upsellTitle || '專業評估'}」。`
          );
          window.open(`https://wa.me/${LIVE_CHECKOUT_CONFIG.whatsappBusinessPhone}?text=${msg}`, '_blank');
          return;
        }
        showToast('Demo 提示：正式上線將一鍵跳轉 WhatsApp 自動帶入抵扣碼');
      });
    }

    const resetBtn = document.getElementById('btn-reset-progress');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        stopPacer(true);
        state.completedNights = 0;
        state.unlocked = false;
        state.sosMode = false;
        state.activeSessionId = 'day1';
        document.body.classList.remove('sos-mode');
        saveProgress();
        state.view = 'landing';
        renderHeader();
        renderView();
      });
    }
  }

  function toggleSosMode() {
    if (state.sosMode) {
      selectSession('day1');
    } else {
      selectSession('sos');
      state.view = 'practice';
      renderView();
    }
  }

  function attachTopChromeListeners() {
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builderOpen = false;
        applyPreset(btn.getAttribute('data-preset'));
      });
    });

    const builderToggle = document.getElementById('btn-toggle-builder');
    if (builderToggle) {
      builderToggle.addEventListener('click', () => {
        state.builderOpen = !state.builderOpen;
        renderTopBar();
      });
    }

    ['input-custom-name', 'input-custom-price', 'input-custom-upsell'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', () => {
          const urlPreview = document.getElementById('url-preview');
          if (urlPreview) urlPreview.textContent = buildCustomDemoUrl();
        });
      }
    });

    const applyCustomBtn = document.getElementById('btn-apply-custom');
    if (applyCustomBtn) {
      applyCustomBtn.addEventListener('click', () => {
        const nameVal = document.getElementById('input-custom-name').value.trim() || '陳志明物理治療中心';
        const priceVal = parseInt(document.getElementById('input-custom-price').value, 10) || 280;
        const upsellVal = document.getElementById('input-custom-upsell').value.trim() || '1 對 1 頸椎及自律神經評估';

        state.config = Object.assign({}, BRAND_PRESETS.physio, {
          brandName: nameVal,
          expertTitle: `${nameVal} 專業團隊主理`,
          price: priceVal,
          upsellTitle: upsellVal
        });
        renderTopBar();
        renderHeader();
        renderView();
        showToast(`已即時套用「${nameVal}」白標 Demo`);
      });
    }

    const copyUrlBtn = document.getElementById('btn-copy-custom-url');
    if (copyUrlBtn) {
      copyUrlBtn.addEventListener('click', () => {
        const url = buildCustomDemoUrl();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(() => {
            showToast('已複製純淨客戶專屬 Demo Link（含 &hidebar=1）！');
          });
        } else {
          showToast('請複製上方預覽列連結即可發送！');
        }
      });
    }

    const headerSos = document.getElementById('btn-header-sos');
    if (headerSos) {
      headerSos.addEventListener('click', toggleSosMode);
    }
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent fallback in non-HTTPS contexts
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    if (resolved.paidReturn) {
      state.unlocked = true;
      state.view = 'practice';
      saveProgress();
    }
    attachTopChromeListeners();
    renderTopBar();
    renderHeader();
    renderView();
    registerServiceWorker();
    if (resolved.paidReturn) {
      showToast('付款成功！已即時為你解鎖 14 晚練習');
    }
  });
})();
