/* SleepShift HK v3 — Clinical Multi-Modality Engine & Eyes-Closed Blackout Audio UX */

(function () {
  const MODALITIES = window.SleepShiftModalities;
  const AUDIO = window.SleepShiftAudio;
  const { LIVE_CHECKOUT_CONFIG, BRAND_PRESETS, resolveBrandConfig } = window.SleepShiftConfig;
  const STORAGE_KEY = 'sleepshift_hk_v3_state';

  const resolved = resolveBrandConfig();

  const state = {
    config: resolved.config,
    hideBar: resolved.hideBar,
    builderOpen: false,
    view: 'landing', // 'landing' | 'quiz' | 'paywall' | 'practice'
    practiceTab: 'tonight', // 'tonight' | 'syllabus' | 'morning'
    quizStep: 0, // 0, 1, 2 (modality questions), 3 (checks + PDPO)
    answers: {
      q0: null,
      q1: null,
      q2: null,
      checks: [1, 1, 0],
      pdpoAccepted: false
    },
    payMethod: 'Apple Pay / 信用卡',
    unlocked: false,
    completedNights: 0,
    morningLogs: [],
    morningSpeed: '15 分鐘內入睡',
    morningRefresh: 4,
    activeSessionIndex: 0,
    voiceEnabled: true,
    audioMuted: false,
    audioSourceMode: 'synth',
    blackoutActive: false,
    sessionRunning: false,
    remainingSec: 240,
    phaseIndex: 0,
    cycleCount: 0,
    lastTapMs: 0
  };

  let countdownInterval = null;
  let phaseTimeout = null;
  let countdownArmTimeout = null;

  function getModality() {
    return MODALITIES[state.config.modality] || MODALITIES.sleepshift;
  }

  function getActiveSession() {
    const mod = getModality();
    return mod.sessions[state.activeSessionIndex] || mod.sessions[0];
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
      if (Array.isArray(saved.morningLogs)) {
        state.morningLogs = saved.morningLogs.slice(-14);
      }
    } catch (_err) {
      // Safe storage ignore
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          completedNights: state.completedNights,
          unlocked: state.unlocked,
          morningLogs: state.morningLogs
        })
      );
    } catch (_err) {
      // Safe storage ignore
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

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopSession(exitBlackout) {
    state.sessionRunning = false;
    window.clearInterval(countdownInterval);
    window.clearTimeout(phaseTimeout);
    window.clearTimeout(countdownArmTimeout);
    AUDIO.stopImmediate();
    if (exitBlackout) {
      state.blackoutActive = false;
      const curtain = document.getElementById('blackout-curtain');
      if (curtain) curtain.classList.add('is-hidden');
    }
  }

  function runNextPhase() {
    if (!state.sessionRunning) return;
    const session = getActiveSession();
    const phases = session.phases;
    const phase = phases[state.phaseIndex % phases.length];

    const isFirstCycle = state.cycleCount === 0;
    const speakEveryCycle = state.cycleCount < 3; // Repeat spoken cue for first 3 cycles, then purely serene ear-cues!
    AUDIO.playPhaseCue(phase, isFirstCycle, speakEveryCycle);

    const phaseEl = document.getElementById('blackout-phase');
    const dotEl = document.getElementById('blackout-dot');
    if (phaseEl) phaseEl.textContent = phase.label;
    if (dotEl) {
      const expand = phase.type === 'inhale' || phase.type === 'topup';
      dotEl.classList.toggle('is-expand', expand);
    }

    phaseTimeout = window.setTimeout(() => {
      if (!state.sessionRunning) return;
      state.phaseIndex += 1;
      if (state.phaseIndex % phases.length === 0) {
        state.cycleCount += 1;
      }
      runNextPhase();
    }, phase.durationMs);
  }

  function startEyesClosedSession() {
    const session = getActiveSession();
    stopSession(false);

    state.blackoutActive = true;
    state.sessionRunning = true;
    state.remainingSec = session.durationSec;
    state.phaseIndex = 0;
    state.cycleCount = 0;

    const curtain = document.getElementById('blackout-curtain');
    const titleEl = document.getElementById('blackout-session-title');
    const phaseEl = document.getElementById('blackout-phase');
    const hintEl = document.getElementById('blackout-hint');
    const timerEl = document.getElementById('blackout-timer');

    if (titleEl) titleEl.textContent = session.title;
    if (phaseEl) phaseEl.textContent = '3 秒後開始導引，請反轉電話並合埋眼…';
    if (hintEl) hintEl.textContent = '全程唔使望螢幕・播完會自動漸弱至靜音';
    if (timerEl) timerEl.textContent = formatMMSS(state.remainingSec);
    if (curtain) curtain.classList.remove('is-hidden');

    AUDIO.setOptions({ muted: state.audioMuted, voiceEnabled: state.voiceEnabled });
    AUDIO.startSessionAudio(session.audioSrc, (mode) => {
      state.audioSourceMode = mode;
    });

    countdownArmTimeout = window.setTimeout(() => {
      if (!state.sessionRunning) return;
      runNextPhase();
    }, 2800);

    countdownInterval = window.setInterval(() => {
      if (!state.sessionRunning) return;
      state.remainingSec = Math.max(0, state.remainingSec - 1);
      if (timerEl) timerEl.textContent = formatMMSS(state.remainingSec);

      if (state.remainingSec === 0) {
        state.sessionRunning = false;
        window.clearInterval(countdownInterval);
        window.clearTimeout(phaseTimeout);
        if (phaseEl) phaseEl.textContent = '導引已完成，聲頻正緩慢淡出至靜音…';
        if (hintEl) hintEl.textContent = '唔使起身打卡住，安心瞓啦，聽朝醒先記錄';
        // Fade gracefully to zero without bright popup or sound alert!
        AUDIO.fadeOutToSilence(() => {
          if (phaseEl) phaseEl.textContent = '靜音待機中・晚安';
        });
      }
    }, 1000);
  }

  function buildCustomDemoUrl() {
    const modSelect = document.getElementById('input-custom-modality');
    const nameInput = document.getElementById('input-custom-name');
    const priceInput = document.getElementById('input-custom-price');
    const upsellInput = document.getElementById('input-custom-upsell');

    const modality = modSelect ? modSelect.value : 'tcm';
    const name = nameInput && nameInput.value.trim() ? nameInput.value.trim() : '和氣堂註冊中醫診所';
    const price = priceInput && priceInput.value.trim() ? priceInput.value.trim() : '268';
    const upsell = upsellInput && upsellInput.value.trim() ? upsellInput.value.trim() : '註冊中醫初診把脈辨證療程';

    const baseUrl = window.location.origin === 'null' ? './index.html' : window.location.origin + window.location.pathname;
    const qs = new URLSearchParams({
      brand: modality,
      modality,
      mode: 'b2b',
      name,
      price,
      upsell,
      hidebar: '1'
    });
    return `${baseUrl}?${qs.toString()}`;
  }

  function applyPreset(presetKey) {
    stopSession(true);
    state.config = Object.assign({}, BRAND_PRESETS[presetKey]);
    state.answers = { q0: null, q1: null, q2: null, checks: [1, 1, 0], pdpoAccepted: false };
    state.quizStep = 0;
    state.activeSessionIndex = 0;
    state.view = 'landing';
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

    const toggleBtn = document.getElementById('btn-toggle-builder');
    if (toggleBtn) toggleBtn.classList.toggle('is-active', state.builderOpen);

    const drawer = document.getElementById('builder-drawer');
    if (drawer) drawer.classList.toggle('is-open', state.builderOpen);

    const urlPreview = document.getElementById('url-preview');
    if (urlPreview) urlPreview.textContent = buildCustomDemoUrl();
  }

  function renderHeader() {
    const nameEl = document.getElementById('brand-name');
    const subEl = document.getElementById('brand-sub');
    if (nameEl) nameEl.textContent = state.config.brandName;
    if (subEl) subEl.textContent = state.config.subtitle;
  }

  function renderLanding() {
    const mod = getModality();
    const isB2B = state.config.mode === 'b2b';

    return `
      <section class="surface-card" aria-label="專科首頁">
        <span class="section-kicker">${state.config.expertTitle} ・ ${mod.badge}</span>
        <h1 class="hero-title">${state.config.landingHook}</h1>
        <p class="hero-desc">${state.config.landingSub}</p>

        <div class="workflow-grid" aria-label="真實睡前無螢幕流程">
          ${mod.workflowSteps
            .map(
              (w) => `
            <div class="workflow-item">
              <div class="workflow-num">STEP ${w.step}</div>
              <div class="workflow-title">${w.title}</div>
              <div class="workflow-desc">${w.desc}</div>
            </div>
          `
            )
            .join('')}
        </div>

        <button id="btn-start-quiz" class="btn-primary" type="button">
          開始 60 秒免費專科睡眠測評（附三維分析報告）
        </button>

        ${
          state.unlocked
            ? `<button id="btn-jump-practice" class="btn-secondary" type="button">已開通療程：進入今晚導引／朝早補打卡 (${state.completedNights}/14)</button>`
            : ''
        }
      </section>

      <section class="surface-card" aria-label="臨床機制與三維柱石">
        <span class="section-kicker">臨床方法論・非泛泛冥想音樂</span>
        <h2 class="section-heading">${mod.methodologyTitle}</h2>
        <p class="hero-desc">${mod.methodologyDesc}</p>
        <div class="pillars-stack">
          ${mod.pillars
            .map(
              (p) => `
            <div class="pillar-row">
              <div class="pillar-title">${p.title}</div>
              <div class="pillar-desc">${p.desc}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </section>

      <section class="surface-card" aria-label="14晚結構化課綱">
        <span class="section-kicker">三階段循序漸進</span>
        <h2 class="section-heading">14 晚系統化完整課綱預覽</h2>
        ${mod.curriculumPhases
          .map(
            (ph) => `
          <div class="syllabus-phase">
            <div class="syllabus-phase-head">
              <div class="syllabus-phase-title">${ph.phase}</div>
              <div class="syllabus-phase-goal">${ph.goal}</div>
            </div>
            <ul class="syllabus-list">
              ${ph.nights.map((n) => `<li class="syllabus-item">${n}</li>`).join('')}
            </ul>
          </div>
        `
          )
          .join('')}
        ${
          isB2B
            ? `<div class="o2o-voucher-box"><div class="o2o-title">🎁 ${state.config.brandName} O2O 銜接保障</div><div class="o2o-desc">完成 14 晚系統訓練後，自動解鎖 <strong>HK$${state.config.price} 現金券</strong>，全額抵扣「${state.config.upsellTitle}」費用。</div></div>`
            : ''
        }
      </section>

      <section class="surface-card" aria-label="常見問題">
        <span class="section-kicker">真實使用解答</span>
        <h2 class="section-heading">常見臨床與操作疑問</h2>
        ${mod.faqs
          .map(
            (f, i) => `
          <details class="faq-item" ${i === 0 ? 'open' : ''}>
            <summary>${f.q}</summary>
            <div class="faq-answer">${f.a}</div>
          </details>
        `
          )
          .join('')}
      </section>

      <p class="compliance-foot">合規聲明：本系統為日常睡眠習慣、呼吸節律與經絡／筋膜自我鬆弛輔助工具，非醫療診斷、中藥處方或西藥治療。資料依香港《個人資料（私隱）條例》嚴格加密處理。</p>
    `;
  }

  function renderQuiz() {
    const mod = getModality();
    const step = state.quizStep;
    const pct = ((step + 1) / 4) * 100;

    let inner = '';
    if (step < 3) {
      const qObj = mod.questions[step];
      const answerKey = `q${step}`;
      inner = `
        <span class="section-kicker">${qObj.kicker}</span>
        <h1 class="section-heading">${qObj.title}</h1>
        <div class="why-ask-note"><strong>問診原意：</strong>${qObj.whyAsk}</div>
        <div class="options-stack">
          ${qObj.options
            .map(
              (opt, idx) => `
            <button id="quiz-opt-${idx}" class="option-btn ${state.answers[answerKey] === idx ? 'is-selected' : ''}" data-qstep="${step}" data-qidx="${idx}" type="button">
              <span>${opt.label}</span>
              <span class="option-mark">✓</span>
            </button>
          `
            )
            .join('')}
        </div>
      `;
    } else {
      inner = `
        <span class="section-kicker">臨床問診 4 / 4・夜間訊號核對</span>
        <h1 class="section-heading">最後核對 3 項夜間身體表現，即出三維評估報告</h1>
        <div class="options-stack">
          ${mod.checks
            .map((chk, cIdx) => {
              const cur = state.answers.checks[cIdx];
              return `
                <div class="somatic-row">
                  <div class="somatic-question">${chk}</div>
                  <div class="tri-toggle">
                    <button class="tri-btn ${cur === 2 ? 'is-active' : ''}" data-chk="${cIdx}:2" type="button">成日係</button>
                    <button class="tri-btn ${cur === 1 ? 'is-active' : ''}" data-chk="${cIdx}:1" type="button">有時</button>
                    <button class="tri-btn ${cur === 0 ? 'is-active' : ''}" data-chk="${cIdx}:0" type="button">唔係</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <label class="consent-box" for="chk-pdpo-consent">
          <input id="chk-pdpo-consent" type="checkbox" ${state.answers.pdpoAccepted ? 'checked' : ''} />
          <span>本人同意《收集個人資料聲明》(PDPO)，上述問卷僅用於即時演算本人之三維睡眠評估分型及個人化伴跑方案。</span>
        </label>

        <button id="btn-submit-quiz" class="btn-primary" type="button" ${state.answers.pdpoAccepted ? '' : 'disabled'}>
          生成三維專科評估報告與專屬方案
        </button>
      `;
    }

    return `
      <section class="surface-card" aria-label="專科問診流程">
        <div class="progress-meta">
          <span>${mod.shortName} ・ 進度 ${step + 1} / 4</span>
          <button id="btn-quiz-back" class="icon-pill-btn" type="button">返回上一步</button>
        </div>
        <div class="progress-track">
          <div class="progress-fill" style="width: ${pct}%"></div>
        </div>
        ${inner}
      </section>
    `;
  }

  function renderPaywall() {
    const mod = getModality();
    const diag = mod.diagnose(state.answers);
    const isB2B = state.config.mode === 'b2b';
    const isLivePay =
      LIVE_CHECKOUT_CONFIG.enabled &&
      (LIVE_CHECKOUT_CONFIG.stripePaymentLink || LIVE_CHECKOUT_CONFIG.paymeLink);

    const methods = ['Apple Pay / 信用卡', 'PayMe', 'FPS 轉數快'];

    return `
      <section class="surface-card" aria-label="三維評估報告與專屬方案">
        <div class="score-banner">
          <div>
            <div class="section-kicker">${mod.shortName}・綜合評估指數</div>
            <div class="score-value">${diag.totalScore}<span class="score-unit"> / 100</span></div>
          </div>
          <div style="text-align: right;">
            <span class="syndrome-badge">${diag.syndromeName}</span>
            <div class="field-label" style="margin-top: 4px;">${diag.badgeText}</div>
          </div>
        </div>

        <div class="axis-meter-list" aria-label="三維指標剖析">
          <div class="sub-heading">三維指標剖析（決定你今晚做法）</div>
          ${diag.axisScores
            .map(
              (ax) => `
            <div class="axis-row">
              <div class="axis-head">
                <span>${ax.label}</span>
                <span class="axis-num">${ax.value} / 100</span>
              </div>
              <div class="axis-meter-track">
                <div class="axis-meter-fill" style="width: ${ax.value}%"></div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <h1 class="section-heading">${diag.mirrorTitle}</h1>

        <div class="mirror-quote">
          <strong>點解過往方法未能斷尾？</strong><br/>
          ${diag.mirrorWhyFailed}
        </div>

        <div class="tip-box">
          <strong>專業日間配合建議：</strong>${diag.daytimeTip}
        </div>

        <div class="surface-elevated">
          <div class="sub-heading" style="margin-bottom: 8px;">價值與效用對比</div>
          <table class="value-table">
            <thead>
              <tr><th>方案類型</th><th>參考費用</th><th>實際體驗差異</th></tr>
            </thead>
            <tbody>
              ${diag.valueAnchors
                .map(
                  (v, idx) => `
                <tr>
                  <td>${v.label}</td>
                  <td>${idx === diag.valueAnchors.length - 1 ? `HK$${state.config.price}` : v.cost}</td>
                  <td>${v.note}</td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>

        ${
          isB2B
            ? `
          <div class="o2o-voucher-box">
            <div class="o2o-title">🎁 ${state.config.brandName} 14 晚全額抵扣承諾</div>
            <div class="o2o-desc">完成 14 晚系統打卡，即發放 <strong>HK$${state.config.price} 現金券</strong>，全額抵扣預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」費用！</div>
          </div>
        `
            : ''
        }

        <div class="price-block">
          <div>
            <div class="section-kicker">14 晚完整伴跑系統（含蓋機語音引導＋夜醒急救）</div>
            <div class="price-main">HK$${state.config.price}</div>
          </div>
          <div class="price-note">
            每日僅約 HK$${Math.round(state.config.price / 14)}<br/>
            ${isB2B ? '無任何自動續訂扣款' : `次月可選自願續訂 HK$${state.config.renewalPrice}/月`}
          </div>
        </div>

        <div class="field-group">
          <span class="field-label">選擇香港即時付款方式：</span>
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
              ? `立即以 ${state.payMethod} 付款 HK$${state.config.price} 開通`
              : '立即開通今晚 10 秒準備 ＋ 蓋機閉眼導引（Demo 一鍵體驗）'
          }
        </button>

        <button id="btn-retake-quiz" class="btn-secondary" type="button">重新填寫問診選項</button>
      </section>
    `;
  }

  function renderPractice() {
    const mod = getModality();
    const session = getActiveSession();
    const curNight = Math.min(14, state.completedNights + 1);
    const isFinished = state.completedNights >= 14;
    const isB2B = state.config.mode === 'b2b';

    let tabHtml = '';

    if (state.practiceTab === 'tonight') {
      tabHtml = `
        <div class="state-chips" aria-label="選擇今晚專科音軌">
          ${mod.sessions
            .map(
              (s, idx) => `
            <button class="state-chip ${state.activeSessionIndex === idx ? 'is-active' : ''}" data-session-idx="${idx}" type="button">${s.shortLabel}</button>
          `
            )
            .join('')}
        </div>

        <h1 class="section-heading">${session.title}</h1>
        <p class="hero-desc" style="font-size: 0.875rem;">${session.summary}</p>

        <div class="prep-diagram-box">
          <div class="sub-heading">睡前 10 秒定位圖解（做完就唔使再望電話）</div>
          ${mod.prepSvg}
          <ol class="prep-steps-list">
            ${mod.prepSteps.map((st) => `<li>${st}</li>`).join('')}
          </ol>
        </div>

        <div class="audio-ctrl-row">
          <button id="btn-preview-sound" class="btn-secondary btn-compact" type="button" style="flex:1;">🔊 試聽 5 秒聲景＋粵語音量</button>
          <button id="btn-toggle-voice" class="icon-pill-btn" type="button">${state.voiceEnabled ? '🗣️ 粵語導引：開' : '🗣️ 粵語導引：關（純音）'}</button>
          <button id="btn-toggle-mute" class="icon-pill-btn" type="button">${state.audioMuted ? '🔇 靜音中' : '🔊 有聲'}</button>
        </div>

        <button id="btn-start-blackout" class="btn-primary" type="button">
          🌙 開始今晚閉眼導引（3 秒後自動純黑・可反轉電話）
        </button>

        <p class="compliance-foot">提示：倒數完畢後系統會喺 8 秒內自動淡出靜音並保持熄屏保護，絕對唔會彈窗或響鈴整醒你；請於聽朝醒來再點「☀️ 朝早補打卡」。</p>
      `;
    } else if (state.practiceTab === 'syllabus') {
      tabHtml = `
        <h1 class="section-heading">${mod.shortName} — 14 晚完整進度課綱</h1>
        <p class="hero-desc" style="font-size: 0.8125rem;">已完成 ${state.completedNights} / 14 晚。Wave 1 已內置 N1–N3 與夜醒急救音軌，可切回「🌙 今晚導引」隨時播放。</p>
        ${mod.curriculumPhases
          .map(
            (ph) => `
          <div class="syllabus-phase">
            <div class="syllabus-phase-head">
              <div class="syllabus-phase-title">${ph.phase}</div>
              <div class="syllabus-phase-goal">${ph.goal}</div>
            </div>
            <ul class="syllabus-list">
              ${ph.nights.map((n) => `<li class="syllabus-item">${n}</li>`).join('')}
            </ul>
          </div>
        `
          )
          .join('')}
      `;
    } else {
      const cells = Array.from({ length: 14 }, (_, i) => {
        const n = i + 1;
        const done = n <= state.completedNights;
        const current = !isFinished && n === curNight;
        return `<div class="night-cell ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}">N${n}${done ? ' ✓' : ''}</div>`;
      }).join('');

      const speedOpts = ['15 分鐘內入睡', '約 20–30 分鐘', '聽完中途醒過但極快瞓返'];

      tabHtml = `
        <h1 class="section-heading">☀️ 朝早醒後補打卡與睡眠紀錄</h1>
        <p class="hero-desc" style="font-size: 0.8125rem;">夜晚聽完音頻直接瞓覺就得；朝早起身花 5 秒鐘記錄尋晚體感，累積滿 14 晚即解鎖完成獎勵。</p>

        <div class="surface-elevated" style="display: flex; flex-direction: column; gap: 10px;">
          <div class="sub-heading">記錄第 ${curNight} 晚表現</div>
          <div class="field-label">尋晚聽完導引後入睡速度：</div>
          <div class="state-chips">
            ${speedOpts
              .map(
                (sp) => `
              <button class="state-chip ${state.morningSpeed === sp ? 'is-active' : ''}" data-speed="${sp}" type="button">${sp}</button>
            `
              )
              .join('')}
          </div>

          <div class="field-label">今朝醒來精神清爽度（1 = 依然頭重，5 = 好精神）：</div>
          <div class="tri-toggle" style="grid-template-columns: repeat(5, 1fr);">
            ${[1, 2, 3, 4, 5]
              .map(
                (r) => `
              <button class="tri-btn ${state.morningRefresh === r ? 'is-active' : ''}" data-refresh="${r}" type="button">${r} 分</button>
            `
              )
              .join('')}
          </div>

          <button id="btn-checkin-morning" class="btn-primary" type="button" ${isFinished ? 'disabled' : ''}>
            ${isFinished ? '🎉 已完成全部 14 晚伴跑療程！' : `✓ 補打第 ${curNight} 晚完成卡`}
          </button>
        </div>

        <div>
          <div class="progress-meta" style="margin-bottom: 8px;">
            <span>14 晚累計進度 (${state.completedNights} / 14)</span>
            <button id="btn-demo-fastforward" class="icon-pill-btn" type="button">⚡ Demo 模擬完成 14 晚</button>
          </div>
          <div class="nights-grid">${cells}</div>
        </div>

        ${
          isFinished
            ? `
          <div class="voucher-unlocked">
            <div class="o2o-title">
              ${isB2B ? `🏆 恭喜！已解鎖 ${state.config.brandName} HK$${state.config.price} 現金券` : '🏆 恭喜完成 14 晚睡眠重塑！'}
            </div>
            <div class="o2o-desc">
              ${
                isB2B
                  ? `優惠碼 <strong>SHIFT14-${state.config.price}</strong> 已生效！憑此畫面預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」即全額抵扣 HK$${state.config.price}。`
                  : `想長期維持深睡？可選擇續訂進階庫（HK$${state.config.renewalPrice}/月，隨時取消），或預約合作專科診所 8 折線下評估。`
              }
            </div>
            <button id="btn-voucher-action" class="btn-primary" type="button">
              ${isB2B ? `WhatsApp 預約「${state.config.upsellTitle}」` : '領取合作專科評估優惠券'}
            </button>
          </div>
        `
            : ''
        }

        <div class="whatsapp-card">
          <div class="whatsapp-meta">💬 每晚 22:30 WhatsApp 免搵連結自動提醒（預覽）</div>
          <div class="whatsapp-text">
            「夜晚好！今朝見你記錄咗『${state.morningSpeed}（清爽度 ${state.morningRefresh}/5 分）』。今晚臨瞓反轉電話撳呢條連結，合埋眼聽 4 分鐘就得 👉 ${window.location.origin === 'null' ? 'https://sleepshift.hk' : window.location.origin}/?paid=1」
          </div>
        </div>

        <button id="btn-reset-progress" class="btn-secondary" type="button">重設所有紀錄並返回首頁</button>
      `;
    }

    return `
      <section class="surface-card" aria-label="閉眼伴跑與朝早追蹤工作台">
        <div class="sub-tabs" role="tablist">
          <button class="sub-tab-btn ${state.practiceTab === 'tonight' ? 'is-active' : ''}" data-ptab="tonight" type="button">🌙 今晚閉眼導引</button>
          <button class="sub-tab-btn ${state.practiceTab === 'syllabus' ? 'is-active' : ''}" data-ptab="syllabus" type="button">📋 14 晚課綱</button>
          <button class="sub-tab-btn ${state.practiceTab === 'morning' ? 'is-active' : ''}" data-ptab="morning" type="button">☀️ 朝早補打卡</button>
        </div>
        ${tabHtml}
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
    document.getElementById('btn-start-quiz')?.addEventListener('click', () => {
      state.view = 'quiz';
      state.quizStep = 0;
      renderView();
    });

    document.getElementById('btn-jump-practice')?.addEventListener('click', () => {
      state.view = 'practice';
      state.practiceTab = 'tonight';
      renderView();
    });

    document.querySelectorAll('[data-qstep]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = parseInt(btn.getAttribute('data-qstep'), 10);
        const i = parseInt(btn.getAttribute('data-qidx'), 10);
        state.answers[`q${s}`] = i;
        state.quizStep = s + 1;
        renderView();
      });
    });

    document.querySelectorAll('[data-chk]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [ci, val] = btn.getAttribute('data-chk').split(':').map(Number);
        state.answers.checks[ci] = val;
        renderView();
      });
    });

    document.getElementById('chk-pdpo-consent')?.addEventListener('change', (e) => {
      state.answers.pdpoAccepted = e.target.checked;
      const sub = document.getElementById('btn-submit-quiz');
      if (sub) sub.disabled = !state.answers.pdpoAccepted;
    });

    document.getElementById('btn-submit-quiz')?.addEventListener('click', () => {
      if (!state.answers.pdpoAccepted) return;
      state.view = 'paywall';
      renderView();
    });

    document.getElementById('btn-quiz-back')?.addEventListener('click', () => {
      if (state.quizStep > 0) state.quizStep -= 1;
      else state.view = 'landing';
      renderView();
    });

    document.querySelectorAll('[data-pay]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.payMethod = btn.getAttribute('data-pay');
        renderView();
      });
    });

    document.getElementById('btn-unlock-demo')?.addEventListener('click', () => {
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
      state.view = 'practice';
      state.practiceTab = 'tonight';
      saveProgress();
      showToast('已開通！請先花 10 秒看圖擺位並試音');
      renderView();
    });

    document.getElementById('btn-retake-quiz')?.addEventListener('click', () => {
      state.view = 'quiz';
      state.quizStep = 0;
      renderView();
    });

    document.querySelectorAll('[data-ptab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.practiceTab = btn.getAttribute('data-ptab');
        renderView();
      });
    });

    document.querySelectorAll('[data-session-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeSessionIndex = parseInt(btn.getAttribute('data-session-idx'), 10);
        renderView();
      });
    });

    document.getElementById('btn-preview-sound')?.addEventListener('click', () => {
      AUDIO.setOptions({ muted: state.audioMuted, voiceEnabled: state.voiceEnabled });
      AUDIO.previewSound();
      showToast('正播放 5 秒聲景及粵語音量示範…');
    });

    document.getElementById('btn-toggle-voice')?.addEventListener('click', () => {
      state.voiceEnabled = !state.voiceEnabled;
      AUDIO.setOptions({ voiceEnabled: state.voiceEnabled });
      renderView();
    });

    document.getElementById('btn-toggle-mute')?.addEventListener('click', () => {
      state.audioMuted = !state.audioMuted;
      AUDIO.setOptions({ muted: state.audioMuted });
      renderView();
    });

    document.getElementById('btn-start-blackout')?.addEventListener('click', startEyesClosedSession);

    document.querySelectorAll('[data-speed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.morningSpeed = btn.getAttribute('data-speed');
        renderView();
      });
    });

    document.querySelectorAll('[data-refresh]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.morningRefresh = parseInt(btn.getAttribute('data-refresh'), 10);
        renderView();
      });
    });

    document.getElementById('btn-checkin-morning')?.addEventListener('click', () => {
      if (state.completedNights < 14) {
        state.completedNights += 1;
        state.morningLogs.push({
          night: state.completedNights,
          speed: state.morningSpeed,
          refresh: state.morningRefresh
        });
        saveProgress();
        showToast(`早安！已補打第 ${state.completedNights} 晚睡眠紀錄`);
        renderView();
      }
    });

    document.getElementById('btn-demo-fastforward')?.addEventListener('click', () => {
      state.completedNights = 14;
      saveProgress();
      showToast('已模擬完成 14 晚！請查看下方診所現金抵扣券');
      renderView();
    });

    document.getElementById('btn-voucher-action')?.addEventListener('click', () => {
      if (LIVE_CHECKOUT_CONFIG.enabled && LIVE_CHECKOUT_CONFIG.whatsappBusinessPhone) {
        const msg = encodeURIComponent(
          `你好！我已完成 ${state.config.brandName} 14 晚睡眠伴跑，憑優惠碼 SHIFT14-${state.config.price} 預約「${state.config.upsellTitle || '專業評估'}」。`
        );
        window.open(`https://wa.me/${LIVE_CHECKOUT_CONFIG.whatsappBusinessPhone}?text=${msg}`, '_blank');
        return;
      }
      showToast('Demo 提示：正式上線將一鍵跳轉 WhatsApp 自動帶入抵扣碼');
    });

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      stopSession(true);
      state.completedNights = 0;
      state.unlocked = false;
      state.morningLogs = [];
      saveProgress();
      state.view = 'landing';
      renderHeader();
      renderView();
    });
  }

  function attachGlobalListeners() {
    document.querySelectorAll('[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.builderOpen = false;
        applyPreset(btn.getAttribute('data-preset'));
      });
    });

    document.getElementById('btn-toggle-builder')?.addEventListener('click', () => {
      state.builderOpen = !state.builderOpen;
      renderTopBar();
    });

    const modSelect = document.getElementById('input-custom-modality');
    if (modSelect) {
      modSelect.addEventListener('change', () => {
        const m = modSelect.value;
        const nameEl = document.getElementById('input-custom-name');
        const priceEl = document.getElementById('input-custom-price');
        const upsellEl = document.getElementById('input-custom-upsell');
        if (m === 'tcm') {
          if (nameEl) nameEl.value = '和氣堂註冊中醫診所';
          if (priceEl) priceEl.value = '268';
          if (upsellEl) upsellEl.value = '註冊中醫初診把脈辨證療程';
        } else if (m === 'physio') {
          if (nameEl) nameEl.value = '康健物理治療中心';
          if (priceEl) priceEl.value = '280';
          if (upsellEl) upsellEl.value = '1 對 1 頸椎及深層筋膜物理評估';
        } else {
          if (nameEl) nameEl.value = '安心睡眠顧問中心';
          if (priceEl) priceEl.value = '238';
          if (upsellEl) upsellEl.value = '1 對 1 深度失眠認知行為諮詢';
        }
        const prev = document.getElementById('url-preview');
        if (prev) prev.textContent = buildCustomDemoUrl();
      });
    }

    ['input-custom-name', 'input-custom-price', 'input-custom-upsell'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', () => {
        const prev = document.getElementById('url-preview');
        if (prev) prev.textContent = buildCustomDemoUrl();
      });
    });

    document.getElementById('btn-apply-custom')?.addEventListener('click', () => {
      const m = document.getElementById('input-custom-modality')?.value || 'tcm';
      const n = document.getElementById('input-custom-name')?.value.trim() || '和氣堂註冊中醫診所';
      const p = parseInt(document.getElementById('input-custom-price')?.value, 10) || 268;
      const u = document.getElementById('input-custom-upsell')?.value.trim() || '註冊中醫初診把脈辨證療程';

      const base = BRAND_PRESETS[m] || BRAND_PRESETS.tcm;
      state.config = Object.assign({}, base, {
        modality: m,
        mode: 'b2b',
        brandName: n,
        expertTitle: `${n}・專科團隊主理`,
        price: p,
        upsellTitle: u
      });
      state.answers = { q0: null, q1: null, q2: null, checks: [1, 1, 0], pdpoAccepted: false };
      state.quizStep = 0;
      state.activeSessionIndex = 0;
      state.view = 'landing';
      renderTopBar();
      renderHeader();
      renderView();
      showToast(`已切換「${MODALITIES[m].shortName}」白標：${n}`);
    });

    document.getElementById('btn-copy-custom-url')?.addEventListener('click', () => {
      const url = buildCustomDemoUrl();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).then(() => {
          showToast('已複製該專科純淨白標 Link（含 &hidebar=1）！');
        });
      } else {
        showToast('請複製上方連結即可發送！');
      }
    });

    // Header 3AM SOS jumps directly into active modality's SOS session prep
    document.getElementById('btn-header-sos')?.addEventListener('click', () => {
      const mod = getModality();
      state.activeSessionIndex = mod.sessions.length - 1;
      state.view = 'practice';
      state.practiceTab = 'tonight';
      renderView();
      showToast('已切至專科夜間急救：請撳開始進入純黑模式');
    });

    // Double-Tap Blackout Curtain protection (prevents accidental bright wakeup on pillow!)
    document.getElementById('blackout-curtain')?.addEventListener('click', () => {
      const now = Date.now();
      const exitHint = document.getElementById('blackout-exit-hint');
      if (now - state.lastTapMs < 480) {
        stopSession(true);
        state.lastTapMs = 0;
        renderView();
      } else {
        state.lastTapMs = now;
        if (exitHint) {
          exitHint.textContent = '請於半秒內再輕點多一下，先會退出純黑模式';
          exitHint.style.opacity = '1';
          window.setTimeout(() => {
            if (exitHint) {
              exitHint.textContent = '連點螢幕兩下可返回畫面（防枕頭誤觸）';
              exitHint.style.opacity = '0.65';
            }
          }, 1500);
        }
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {
        // Silent ignore
      });
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    if (resolved.paidReturn) {
      state.unlocked = true;
      state.view = 'practice';
      state.practiceTab = 'tonight';
      saveProgress();
    }
    attachGlobalListeners();
    renderTopBar();
    renderHeader();
    renderView();
    registerServiceWorker();
    if (resolved.paidReturn) {
      showToast('付款成功！已為你解鎖 14 晚閉眼伴跑系統');
    }
  });
})();
