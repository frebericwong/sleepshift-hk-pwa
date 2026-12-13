/* SleepShift HK v4 — Real Algorithmic Branching Across 12 Evidence-Based Clinical Protocols */

(function () {
  const MODALITIES = window.SleepShiftModalities;
  const MATH = window.SleepShiftMath;
  const AUDIO = window.SleepShiftAudio;
  const { LIVE_CHECKOUT_CONFIG, BRAND_PRESETS, resolveBrandConfig } = window.SleepShiftConfig;
  const STORAGE_KEY = 'sleepshift_hk_v4_state';

  const resolved = resolveBrandConfig();

  const state = {
    config: resolved.config,
    hideBar: resolved.hideBar,
    builderOpen: false,
    view: 'landing', // 'landing' | 'quiz' | 'paywall' | 'practice'
    practiceTab: 'tonight', // 'tonight' | 'syllabus' | 'morning'
    quizStep: 0, // 0, 1, 2, 3 (red flags + PDPO)
    answers: {
      q0: 0,
      q2: 0,
      redFlagsChecked: [],
      pdpoAccepted: false
    },
    cbti: {
      tib: 8.5,
      tst: 5.5,
      wakeTime: '07:30',
      worryNote: '',
      worryNextStep: '',
      diaryTib: 6.5,
      diaryTst: 5.5,
      titrationMsg: ''
    },
    activeSubtypeId: null,
    payMethod: 'Apple Pay / 信用卡',
    unlocked: false,
    completedNights: 0,
    morningVas: 4, // Physio pain VAS 0-10
    morningNote: '昨晚依足處方進行，半夜醒覺減少',
    voiceEnabled: true,
    audioMuted: false,
    sessionRunning: false,
    remainingSec: 240,
    stepIndex: 0,
    lastTapMs: 0
  };

  let countdownInterval = null;
  let stepTimeout = null;
  let armTimeout = null;

  function getModality() {
    return MODALITIES[state.config.modality] || MODALITIES.sleepshift;
  }

  function getSubtypeIds() {
    return Object.keys(getModality().subtypes);
  }

  function getActiveSubtype() {
    const mod = getModality();
    if (state.activeSubtypeId && mod.subtypes[state.activeSubtypeId]) {
      return mod.subtypes[state.activeSubtypeId];
    }
    const firstId = getSubtypeIds()[0];
    state.activeSubtypeId = firstId;
    return mod.subtypes[firstId];
  }

  function computeCbtiMath() {
    const tib = Math.max(4, Number(state.cbti.tib) || 8.5);
    const tst = Math.min(tib, Math.max(3, Number(state.cbti.tst) || 5.5));
    const se = Math.min(100, Math.round((tst / tib) * 100));
    const ptib = Math.max(5.5, Math.min(9.5, Math.round(tst * 4) / 4));
    const pttb = MATH.calcClockMinusHours(state.cbti.wakeTime || '07:30', ptib);
    const caffeineCutoff = MATH.calcClockMinusHours(pttb, 9);
    return { tib, tst, se, ptib, pttb, wakeTime: state.cbti.wakeTime || '07:30', caffeineCutoff };
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (typeof saved.completedNights === 'number') {
        state.completedNights = Math.min(14, Math.max(0, saved.completedNights));
      }
      if (typeof saved.unlocked === 'boolean') state.unlocked = saved.unlocked;
      if (saved.cbti) Object.assign(state.cbti, saved.cbti);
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
          cbti: state.cbti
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
    }, 2700);
  }

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function stopSession(exitBlackout) {
    state.sessionRunning = false;
    window.clearInterval(countdownInterval);
    window.clearTimeout(stepTimeout);
    window.clearTimeout(armTimeout);
    AUDIO.stopImmediate();
    if (exitBlackout) {
      document.getElementById('blackout-curtain')?.classList.add('is-hidden');
    }
  }

  function runClinicalStep() {
    if (!state.sessionRunning) return;
    const sub = getActiveSubtype();
    const ses = sub.audioSession;
    const step = ses.steps[state.stepIndex % ses.steps.length];

    AUDIO.triggerClinicalStep(step, ses.cueType);

    const phaseEl = document.getElementById('blackout-phase');
    const dotEl = document.getElementById('blackout-dot');
    if (phaseEl) phaseEl.textContent = step.label;
    if (dotEl) dotEl.classList.toggle('is-expand', state.stepIndex % 2 === 0);

    stepTimeout = window.setTimeout(() => {
      if (!state.sessionRunning) return;
      state.stepIndex += 1;
      runClinicalStep();
    }, step.durationMs);
  }

  function startEyesClosedSession() {
    const sub = getActiveSubtype();
    const ses = sub.audioSession;
    stopSession(false);

    state.sessionRunning = true;
    state.remainingSec = ses.durationSec;
    state.stepIndex = 0;

    const curtain = document.getElementById('blackout-curtain');
    const titleEl = document.getElementById('blackout-session-title');
    const phaseEl = document.getElementById('blackout-phase');
    const hintEl = document.getElementById('blackout-hint');
    const timerEl = document.getElementById('blackout-timer');

    if (titleEl) titleEl.textContent = `${sub.shortLabel}｜${ses.title}`;
    if (phaseEl) phaseEl.textContent = '3 秒後開始語音與報數指令，請反轉電話蓋低…';
    if (hintEl) hintEl.textContent = '全程唔使望螢幕・播完將喺 8 秒內漸弱至靜音';
    if (timerEl) timerEl.textContent = formatMMSS(state.remainingSec);
    if (curtain) curtain.classList.remove('is-hidden');

    AUDIO.setOptions({ muted: state.audioMuted, voiceEnabled: state.voiceEnabled });
    AUDIO.startSessionAudio(ses.audioSrc || '', () => {});

    armTimeout = window.setTimeout(() => {
      if (state.sessionRunning) runClinicalStep();
    }, 2800);

    countdownInterval = window.setInterval(() => {
      if (!state.sessionRunning) return;
      state.remainingSec = Math.max(0, state.remainingSec - 1);
      if (timerEl) timerEl.textContent = formatMMSS(state.remainingSec);
      if (state.remainingSec === 0) {
        state.sessionRunning = false;
        window.clearInterval(countdownInterval);
        window.clearTimeout(stepTimeout);
        if (phaseEl) phaseEl.textContent = '今晚導引完成，聲頻正緩慢淡出至靜音…';
        if (hintEl) hintEl.textContent = '唔使起身打卡住，安心瞓覺，聽朝醒先寫日記';
        AUDIO.fadeOutToSilence(() => {
          if (phaseEl) phaseEl.textContent = '靜音待機中・晚安';
        });
      }
    }, 1000);
  }

  function renderSubtypeSwitcher() {
    const mod = getModality();
    const active = getActiveSubtype();
    return `
      <div class="subtype-bar">
        <div class="field-label">🔍 即時驗證真實臨床分支（可隨時切換比對本專科 4 種完全唔同嘅處方）：</div>
        <div class="state-chips">
          ${Object.values(mod.subtypes)
            .map(
              (sub) => `
            <button class="state-chip ${active.id === sub.id ? 'is-active' : ''}" data-switch-sub="${sub.id}" type="button">${sub.shortLabel}</button>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderRedFlagAlert() {
    if (!state.answers.redFlagsChecked.length) return '';
    const mod = getModality();
    const items = state.answers.redFlagsChecked.map((idx) => mod.redFlags[idx]).filter(Boolean);
    return `
      <div class="red-flag-box" role="alert">
        <div class="red-flag-title">⚠️ 醫療安全紅旗提示（建議優先諮詢註冊醫生／專科）</div>
        <div class="red-flag-desc">
          你勾選了以下需臨床評估項目：<strong>${items.join('；')}</strong>。<br/>
          本系統屬非醫療輔助工具，<strong>嚴禁自行突然停用處方安眠藥</strong>，如有手腳麻痺或夜間憋醒應盡快由醫生面診排除器質性病變。
        </div>
      </div>
    `;
  }

  function renderPrescriptionDetails(sub) {
    const mod = getModality();
    if (mod.id === 'sleepshift') {
      const m = computeCbtiMath();
      return `
        <div class="surface-elevated">
          <div class="sub-heading">⏰ AASM 個人睡眠限制窗處方（Real Sleep Math）</div>
          <div class="sleep-window-grid">
            <div class="window-metric">
              <div class="window-label">目前睡眠效率 SE%</div>
              <div class="window-val">${m.se}%</div>
            </div>
            <div class="window-metric">
              <div class="window-label">最早落床時間</div>
              <div class="window-val">${m.pttb}</div>
            </div>
            <div class="window-metric">
              <div class="window-label">固定起床時間</div>
              <div class="window-val">${m.wakeTime}</div>
            </div>
          </div>
          <div class="field-label">處方總躺床窗：<strong>${MATH.formatHoursMin(m.ptib)}</strong>（未到 ${m.pttb} 嚴禁上床；咖啡因請於 <strong>${m.caffeineCutoff}</strong> 前停飲；起床後 30 分鐘內曬戶外晨光 20 分鐘）。</div>
        </div>

        <div class="rx-box">
          <div class="rx-title">🎯 本分型專屬介入：${sub.coreIntervention}</div>
          <div class="rx-desc"><strong>為何唔靠呼吸？</strong>${sub.whyNotBreathing}</div>
          <ul class="checklist-ul" style="margin-top: 4px;">
            ${sub.bedtimeChecklist.map((c) => `<li>${c}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    if (mod.id === 'tcm') {
      return `
        <div class="rx-box">
          <div class="rx-title">🎯 本證型外治：${sub.coreIntervention}</div>
          <div class="rx-desc"><strong>辨證施治邏輯：</strong>${sub.whyNotBreathing}</div>
          <div class="rx-desc" style="margin-top: 4px;"><strong>睡前穴位／外治法：</strong>${sub.acupointGuide}</div>
        </div>
        <div class="surface-elevated">
          <div class="sub-heading">🍵 專屬藥食同源茶飲 &amp; 足浴耳穴銜接</div>
          <div class="hero-desc" style="font-size: 0.8125rem;">${sub.teaFormula}</div>
          <div class="field-label">${sub.footbathAndEar}</div>
        </div>
        <div class="contra-box">
          ${sub.contraindication}
        </div>
      `;
    }

    // physio
    return `
      <div class="rx-box">
        <div class="rx-title">🎯 睡眠工學與減壓處方：${sub.coreIntervention}</div>
        <div class="rx-desc"><strong>力學原理：</strong>${sub.whyNotBreathing}</div>
      </div>
      <div class="surface-elevated">
        <div class="sub-heading">🛏️ 精準枕高、夾枕與睡姿處方</div>
        <div class="hero-desc" style="font-size: 0.8125rem;">${sub.ergonomicRx}</div>
      </div>
      <div class="surface-elevated">
        <div class="sub-heading">🤸 睡前 5 分鐘床邊復康微動作</div>
        <div class="hero-desc" style="font-size: 0.8125rem;">${sub.actionProtocol}</div>
      </div>
    `;
  }

  function renderLanding() {
    const mod = getModality();
    const isB2B = state.config.mode === 'b2b';
    return `
      <section class="surface-card" aria-label="專科首頁">
        <span class="section-kicker">${state.config.expertTitle} ・ ${mod.badge}</span>
        <h1 class="hero-title">${state.config.landingHook}</h1>
        <p class="hero-desc">${state.config.landingSub}</p>

        <div class="workflow-grid">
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
          開始臨床分診問卷（依你選項派發專屬非呼吸處方）
        </button>

        <button id="btn-jump-practice" class="btn-secondary" type="button">
          直接開啟「4 種分型處方對照庫」驗證真實差異
        </button>
      </section>

      <section class="surface-card" aria-label="實證臨床依據">
        <span class="section-kicker">實證臨床機制・非通用放鬆呼吸</span>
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
        <div class="surface-elevated">
          <div class="sub-heading">📚 參考臨床指引與醫學文獻</div>
          <ul class="evidence-list">
            ${mod.evidenceRefs.map((ref) => `<li>${ref}</li>`).join('')}
          </ul>
        </div>
        ${
          isB2B
            ? `<div class="rx-box"><div class="rx-title">🎁 ${state.config.brandName} O2O 線下銜接</div><div class="rx-desc">完成 14 晚療程打卡，自動解鎖 <strong>HK$${state.config.price} 現金券</strong>全額抵扣「${state.config.upsellTitle}」。</div></div>`
            : ''
        }
      </section>

      <p class="compliance-foot">合規聲明：本系統為睡眠行為、經絡養生與物理睡眠工學輔助工具，不取代註冊醫生／中醫師面診及處方藥物治療；資料依香港《個人資料（私隱）條例》嚴格加密處理。</p>
    `;
  }

  function renderQuiz() {
    const mod = getModality();
    const step = state.quizStep;
    const pct = ((step + 1) / 4) * 100;

    let inner = '';
    if (step < 3) {
      const qObj = mod.questions[step];
      if (qObj.type === 'cbti_math') {
        const m = computeCbtiMath();
        inner = `
          <span class="section-kicker">${qObj.kicker}</span>
          <h1 class="section-heading">${qObj.title}</h1>
          <div class="why-ask-note"><strong>問診原意：</strong>${qObj.whyAsk}</div>

          <div class="builder-grid builder-grid-3">
            <label class="field-group">
              <span class="field-label">總躺床時數 (TIB)</span>
              <input id="inp-cbti-tib" class="field-input" type="number" step="0.5" min="5" max="12" value="${state.cbti.tib}" />
            </label>
            <label class="field-group">
              <span class="field-label">實際睡著時數 (TST)</span>
              <input id="inp-cbti-tst" class="field-input" type="number" step="0.5" min="3" max="10" value="${state.cbti.tst}" />
            </label>
            <label class="field-group">
              <span class="field-label">固定起床時間</span>
              <input id="inp-cbti-wake" class="field-input" type="time" value="${state.cbti.wakeTime}" />
            </label>
          </div>

          <div class="surface-elevated">
            <div class="sub-heading">即時運算結果（AASM 睡眠限制公式）</div>
            <div class="sleep-window-grid">
              <div class="window-metric"><div class="window-label">睡眠效率 SE%</div><div id="live-se" class="window-val">${m.se}%</div></div>
              <div class="window-metric"><div class="window-label">處方落床 PTTB</div><div id="live-pttb" class="window-val">${m.pttb}</div></div>
              <div class="window-metric"><div class="window-label">咖啡因截斷</div><div id="live-caf" class="window-val">${m.caffeineCutoff}</div></div>
            </div>
          </div>

          <button id="btn-cbti-next" class="btn-primary" type="button">儲存我的時間窗並繼續下一步</button>
        `;
      } else {
        inner = `
          <span class="section-kicker">${qObj.kicker}</span>
          <h1 class="section-heading">${qObj.title}</h1>
          <div class="why-ask-note"><strong>臨床依據：</strong>${qObj.whyAsk}</div>
          <div class="options-stack">
            ${qObj.options
              .map(
                (opt, idx) => `
              <button class="option-btn ${state.answers[`q${step}`] === idx ? 'is-selected' : ''}" data-qstep="${step}" data-qidx="${idx}" type="button">
                <span>${opt.label}</span>
                <span class="option-mark">✓</span>
              </button>
            `
              )
              .join('')}
          </div>
        `;
      }
    } else {
      inner = `
        <span class="section-kicker">安全篩查 4 / 4・醫療紅旗與私隱確認</span>
        <h1 class="section-heading">請核對以下醫療安全紅旗（若無符合請直接勾選私隱條款）</h1>
        <div class="options-stack">
          ${mod.redFlags
            .map((rf, rIdx) => {
              const checked = state.answers.redFlagsChecked.includes(rIdx);
              return `
                <label class="consent-box">
                  <input type="checkbox" data-rf="${rIdx}" ${checked ? 'checked' : ''} />
                  <span>${rf}</span>
                </label>
              `;
            })
            .join('')}
        </div>

        <label class="consent-box" for="chk-pdpo-consent">
          <input id="chk-pdpo-consent" type="checkbox" ${state.answers.pdpoAccepted ? 'checked' : ''} />
          <span>本人同意《收集個人資料聲明》(PDPO)，並知悉本系統非處方醫療服務；上述問診將直接運算專屬我的臨床處方。</span>
        </label>

        <button id="btn-submit-quiz" class="btn-primary" type="button" ${state.answers.pdpoAccepted ? '' : 'disabled'}>
          按我作答生成專屬臨床處方
        </button>
      `;
    }

    return `
      <section class="surface-card" aria-label="分診問卷">
        <div class="progress-meta">
          <span>${mod.shortName} ・ 步驟 ${step + 1} / 4</span>
          <button id="btn-quiz-back" class="icon-pill-btn" type="button">返回上一步</button>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width: ${pct}%"></div></div>
        ${inner}
      </section>
    `;
  }

  function renderPaywall() {
    const mod = getModality();
    const sub = getActiveSubtype();
    const isB2B = state.config.mode === 'b2b';
    const isLivePay =
      LIVE_CHECKOUT_CONFIG.enabled &&
      (LIVE_CHECKOUT_CONFIG.stripePaymentLink || LIVE_CHECKOUT_CONFIG.paymeLink);
    const methods = ['Apple Pay / 信用卡', 'PayMe', 'FPS 轉數快'];

    const q2Opt =
      mod.questions[2] && mod.questions[2].options
        ? mod.questions[2].options[state.answers.q2 || 0]
        : null;

    return `
      <section class="surface-card" aria-label="個人化臨床處方評估頁">
        <span class="section-kicker">${mod.shortName}・已鎖定你的臨床分型</span>
        <h1 class="section-heading">${sub.name}</h1>

        ${renderSubtypeSwitcher()}
        ${renderRedFlagAlert()}
        ${renderPrescriptionDetails(sub)}

        ${
          q2Opt && q2Opt.mirrorTrap
            ? `<div class="why-ask-note"><strong>維持失眠地雷點破：</strong>${q2Opt.mirrorTrap}</div>`
            : ''
        }

        ${
          isB2B
            ? `
          <div class="rx-box">
            <div class="rx-title">🎁 ${state.config.brandName} 完成回贈承諾</div>
            <div class="rx-desc">跟進完成 14 晚系統後，即獲發 <strong>HK$${state.config.price} 現金券</strong>，全額抵扣預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」！</div>
          </div>
        `
            : ''
        }

        <div class="price-block">
          <div>
            <div class="section-kicker">解鎖專屬 14 晚實操方案＋蓋機語音引導＋日記追蹤</div>
            <div class="price-main">HK$${state.config.price}</div>
          </div>
          <div class="price-note">
            約每日 HK$${Math.round(state.config.price / 14)}<br/>
            ${isB2B ? '無自動扣款陷阱' : `次月可選自願續訂 HK$${state.config.renewalPrice}/月`}
          </div>
        </div>

        <div class="pay-methods">
          ${methods
            .map(
              (m) => `<button class="pay-btn ${state.payMethod === m ? 'is-active' : ''}" data-pay="${m}" type="button">${m}</button>`
            )
            .join('')}
        </div>

        <button id="btn-unlock-demo" class="btn-primary" type="button">
          ${
            isLivePay
              ? `以 ${state.payMethod} 付款 HK$${state.config.price} 開通處方`
              : `進入「${sub.shortLabel}」專屬實操工作台（Demo 一鍵開通）`
          }
        </button>
        <button id="btn-retake-quiz" class="btn-secondary" type="button">重做問卷重新分型</button>
      </section>
    `;
  }

  function renderPractice() {
    const mod = getModality();
    const sub = getActiveSubtype();
    const ses = sub.audioSession;
    const curNight = Math.min(14, state.completedNights + 1);
    const isFinished = state.completedNights >= 14;
    const isB2B = state.config.mode === 'b2b';

    let tabHtml = '';

    if (state.practiceTab === 'tonight') {
      tabHtml = `
        ${renderSubtypeSwitcher()}
        ${renderRedFlagAlert()}

        <h1 class="section-heading">${sub.name}</h1>
        ${renderPrescriptionDetails(sub)}

        ${
          mod.id === 'sleepshift'
            ? `
          <div class="surface-elevated">
            <div class="sub-heading">📝 黃昏「煩惱清倉簿」（請於 19:00 客廳寫完，唔好帶上床）</div>
            <input id="inp-worry-note" class="field-input" type="text" placeholder="例如：聽朝 10 點份 Proposal 未改完…" value="${state.cbti.worryNote}" />
            <input id="inp-worry-step" class="field-input" type="text" placeholder="聽朝 9 點第一步最小動作（例如：先覆李生 Email）" value="${state.cbti.worryNextStep}" />
            <button id="btn-save-worry" class="btn-secondary btn-compact" type="button">🔒 泊好雜念入抽屜（今晚不再思考）</button>
          </div>
        `
            : `
          <div class="surface-elevated">
            <div class="sub-heading">📍 10 秒找準位置圖解（做完即蓋機，唔使望螢幕）</div>
            ${sub.prepSvg}
          </div>
        `
        }

        <div class="surface-elevated">
          <div class="sub-heading">🎧 睡前蓋機實操導引：${ses.title}</div>
          <p class="hero-desc" style="font-size: 0.8125rem;">${ses.summary}</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap;">
            <button id="btn-preview-sound" class="btn-secondary btn-compact" type="button" style="flex:1;">🔊 試聽 5 秒語音音量</button>
            <button id="btn-toggle-voice" class="icon-pill-btn" type="button">${state.voiceEnabled ? '🗣️ 粵語指令：開' : '🗣️ 粵語指令：關'}</button>
            <button id="btn-toggle-mute" class="icon-pill-btn" type="button">${state.audioMuted ? '🔇 靜音' : '🔊 有聲'}</button>
          </div>
          <button id="btn-start-blackout" class="btn-primary" type="button" style="margin-top:4px;">
            🌙 開始蓋機純黑實操（3 秒熄屏・播完 8 秒靜音唔吵醒你）
          </button>
        </div>
      `;
    } else if (state.practiceTab === 'syllabus') {
      tabHtml = `
        ${renderSubtypeSwitcher()}
        <h1 class="section-heading">${sub.name} — 兩週結構化方案</h1>
        ${sub.curriculum
          .map(
            (c) => `
          <div class="syllabus-phase">
            <div class="syllabus-phase-title">${c.phase}</div>
            <ul class="syllabus-list">
              ${c.nights.map((n) => `<li class="syllabus-item">${n}</li>`).join('')}
            </ul>
          </div>
        `
          )
          .join('')}
        <div class="surface-elevated">
          <div class="sub-heading">📚 臨床依據文獻</div>
          <ul class="evidence-list">${mod.evidenceRefs.map((r) => `<li>${r}</li>`).join('')}</ul>
        </div>
      `;
    } else {
      const cells = Array.from({ length: 14 }, (_, i) => {
        const n = i + 1;
        const done = n <= state.completedNights;
        const current = !isFinished && n === curNight;
        return `<div class="night-cell ${done ? 'is-done' : ''} ${current ? 'is-current' : ''}">N${n}${done ? '✓' : ''}</div>`;
      }).join('');

      let diaryBlock = '';
      if (mod.id === 'sleepshift') {
        const m = computeCbtiMath();
        diaryBlock = `
          <div class="surface-elevated">
            <div class="sub-heading">📊 AASM 朝早睡眠日記（自動依 SE% 調整今晚睡眠窗）</div>
            <div class="builder-grid builder-grid-2">
              <label class="field-group">
                <span class="field-label">昨晚總躺床時數 (TIB)</span>
                <input id="inp-diary-tib" class="field-input" type="number" step="0.25" min="4" max="12" value="${state.cbti.diaryTib}" />
              </label>
              <label class="field-group">
                <span class="field-label">昨晚實際睡著時數 (TST)</span>
                <input id="inp-diary-tst" class="field-input" type="number" step="0.25" min="2" max="10" value="${state.cbti.diaryTst}" />
              </label>
            </div>
            ${state.cbti.titrationMsg ? `<div class="rx-box"><div class="rx-title">睡眠窗動態調整結果</div><div class="rx-desc">${state.cbti.titrationMsg}</div></div>` : `<div class="field-label">目前處方睡眠窗：<strong>${m.pttb} → ${m.wakeTime}</strong>（${MATH.formatHoursMin(m.ptib)}）</div>`}
          </div>
        `;
      } else if (mod.id === 'physio') {
        diaryBlock = `
          <div class="surface-elevated">
            <div class="sub-heading">📊 朝早痛楚 VAS 追蹤 ＋ Log-Roll 起床提醒</div>
            <div class="field-label">今朝醒來頸／肩／腰痛楚或麻痺程度（0 = 完全無痛，10 = 極痛）：</div>
            <div class="tri-toggle">
              ${[0, 2, 4, 6, 8].map((v) => `<button class="tri-btn ${state.morningVas === v ? 'is-active' : ''}" data-vas="${v}" type="button">${v} 分</button>`).join('')}
            </div>
            <div class="why-ask-note"><strong>起床護脊三步曲：</strong>先曲膝 ➔ 成個身側轉 ➔ 雙腳放落床邊並用雙手撐起上身。</div>
          </div>
        `;
      } else {
        diaryBlock = `
          <div class="surface-elevated">
            <div class="sub-heading">📊 中醫養生朝早體感追蹤（${sub.shortLabel}）</div>
            <div class="state-chips">
              ${['已停禁忌飲品・夜醒減少', '外治穴位按揉／擦湧泉後易睡咗', '晨起口苦／胃脹明顯減輕'].map((nt) => `<button class="state-chip ${state.morningNote === nt ? 'is-active' : ''}" data-tcmnote="${nt}" type="button">${nt}</button>`).join('')}
            </div>
          </div>
        `;
      }

      tabHtml = `
        <h1 class="section-heading">☀️ 朝早醒後日記追蹤與 14 晚進度</h1>
        ${diaryBlock}
        <button id="btn-checkin-morning" class="btn-primary" type="button" ${isFinished ? 'disabled' : ''}>
          ${isFinished ? '🎉 已完成全部 14 晚臨床處方療程！' : `✓ 儲存第 ${curNight} 晚日記並計算建議`}
        </button>

        <div>
          <div class="progress-meta" style="margin-bottom: 8px;">
            <span>14 晚療程累計進度 (${state.completedNights} / 14)</span>
            <button id="btn-demo-fastforward" class="icon-pill-btn" type="button">⚡ Demo 模擬完成 14 晚</button>
          </div>
          <div class="nights-grid">${cells}</div>
        </div>

        ${
          isFinished
            ? `
          <div class="voucher-unlocked">
            <div class="rx-title" style="color: var(--accent-amber);">
              ${isB2B ? `🏆 已解鎖 ${state.config.brandName} HK$${state.config.price} 現金券` : '🏆 恭喜完成 14 晚臨床睡眠重建！'}
            </div>
            <div class="rx-desc">
              ${
                isB2B
                  ? `優惠碼 <strong>SHIFT14-${state.config.price}</strong> 已生效！憑此畫面預約「${state.config.upsellTitle}（原價 HK$${state.config.upsellOriginalPrice}）」即全額抵扣 HK$${state.config.price}。`
                  : `你的睡眠效率與夜間節律已達標，可匯出紀錄作長期追蹤或預約合作專科診所面診。`
              }
            </div>
            <button id="btn-voucher-action" class="btn-primary" type="button">
              ${isB2B ? `WhatsApp 預約「${state.config.upsellTitle}」` : '匯出睡眠報告 / 預約合作專科'}
            </button>
          </div>
        `
            : ''
        }

        <button id="btn-reset-progress" class="btn-secondary" type="button">重設所有紀錄並返回首頁</button>
      `;
    }

    return `
      <section class="surface-card" aria-label="個人處方工作台">
        <div class="sub-tabs" role="tablist">
          <button class="sub-tab-btn ${state.practiceTab === 'tonight' ? 'is-active' : ''}" data-ptab="tonight" type="button">🌙 今晚處方＆實操</button>
          <button class="sub-tab-btn ${state.practiceTab === 'syllabus' ? 'is-active' : ''}" data-ptab="syllabus" type="button">📋 兩週課綱＆文獻</button>
          <button class="sub-tab-btn ${state.practiceTab === 'morning' ? 'is-active' : ''}" data-ptab="morning" type="button">☀️ 朝早睡眠日記</button>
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
        const mod = getModality();
        state.answers[`q${s}`] = i;
        if (s === 0 && mod.questions[0].options[i].subtypeId) {
          state.activeSubtypeId = mod.questions[0].options[i].subtypeId;
        }
        state.quizStep = s + 1;
        renderView();
      });
    });

    const updateCbtiLive = () => {
      state.cbti.tib = parseFloat(document.getElementById('inp-cbti-tib')?.value) || 8.5;
      state.cbti.tst = parseFloat(document.getElementById('inp-cbti-tst')?.value) || 5.5;
      state.cbti.wakeTime = document.getElementById('inp-cbti-wake')?.value || '07:30';
      const m = computeCbtiMath();
      const seEl = document.getElementById('live-se');
      const ptEl = document.getElementById('live-pttb');
      const cfEl = document.getElementById('live-caf');
      if (seEl) seEl.textContent = `${m.se}%`;
      if (ptEl) ptEl.textContent = m.pttb;
      if (cfEl) cfEl.textContent = m.caffeineCutoff;
    };
    ['inp-cbti-tib', 'inp-cbti-tst', 'inp-cbti-wake'].forEach((id) => {
      document.getElementById(id)?.addEventListener('input', updateCbtiLive);
    });

    document.getElementById('btn-cbti-next')?.addEventListener('click', () => {
      updateCbtiLive();
      saveProgress();
      state.quizStep = 2;
      renderView();
    });

    document.querySelectorAll('[data-rf]').forEach((chk) => {
      chk.addEventListener('change', (e) => {
        const idx = parseInt(chk.getAttribute('data-rf'), 10);
        if (e.target.checked) {
          if (!state.answers.redFlagsChecked.includes(idx)) state.answers.redFlagsChecked.push(idx);
        } else {
          state.answers.redFlagsChecked = state.answers.redFlagsChecked.filter((x) => x !== idx);
        }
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

    document.querySelectorAll('[data-switch-sub]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopSession(true);
        state.activeSubtypeId = btn.getAttribute('data-switch-sub');
        showToast(`已切換專屬處方：${getActiveSubtype().shortLabel}`);
        renderView();
      });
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
      showToast(`已進入「${getActiveSubtype().shortLabel}」實操處方`);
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

    document.getElementById('btn-save-worry')?.addEventListener('click', () => {
      state.cbti.worryNote = document.getElementById('inp-worry-note')?.value || '';
      state.cbti.worryNextStep = document.getElementById('inp-worry-step')?.value || '';
      saveProgress();
      showToast('已泊好明日雜念入抽屜，今晚唔准再帶上床！');
    });

    document.getElementById('btn-preview-sound')?.addEventListener('click', () => {
      AUDIO.setOptions({ muted: state.audioMuted, voiceEnabled: state.voiceEnabled });
      AUDIO.previewSound();
      showToast('正播放 5 秒粵語語音示範…');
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

    document.querySelectorAll('[data-vas]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.morningVas = parseInt(btn.getAttribute('data-vas'), 10);
        renderView();
      });
    });

    document.querySelectorAll('[data-tcmnote]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.morningNote = btn.getAttribute('data-tcmnote');
        renderView();
      });
    });

    document.getElementById('btn-checkin-morning')?.addEventListener('click', () => {
      const mod = getModality();
      if (mod.id === 'sleepshift') {
        const dtib = parseFloat(document.getElementById('inp-diary-tib')?.value) || 6.5;
        const dtst = Math.min(dtib, parseFloat(document.getElementById('inp-diary-tst')?.value) || 5.5);
        state.cbti.diaryTib = dtib;
        state.cbti.diaryTst = dtst;
        const se = Math.round((dtst / dtib) * 100);
        const curMath = computeCbtiMath();
        let nextPtib = curMath.ptib;
        if (se >= 90) {
          nextPtib = Math.min(9, curMath.ptib + 0.25);
          state.cbti.titrationMsg = `昨晚 SE% = ${se}%（≥ 90% 優秀）➔ 臨床調窗：睡眠窗擴闊 +15 分鐘至 ${MATH.formatHoursMin(nextPtib)}，今晚可提早至 ${MATH.calcClockMinusHours(curMath.wakeTime, nextPtib)} 上床！`;
        } else if (se >= 85) {
          state.cbti.titrationMsg = `昨晚 SE% = ${se}%（達標 85%–89%）➔ 臨床調窗：維持現有睡眠窗 ${MATH.formatHoursMin(nextPtib)} 鞏固深睡。`;
        } else {
          nextPtib = Math.max(5.5, curMath.ptib - 0.25);
          state.cbti.titrationMsg = `昨晚 SE% = ${se}%（< 85% 過多醒覺）➔ 臨床調窗：濃縮睡眠驅力至 ${MATH.formatHoursMin(nextPtib)}（下限 5.5h 保護），今晚延至 ${MATH.calcClockMinusHours(curMath.wakeTime, nextPtib)} 先上床。`;
        }
        state.cbti.tst = nextPtib;
      }

      if (state.completedNights < 14) {
        state.completedNights += 1;
      }
      saveProgress();
      showToast(`已紀錄第 ${state.completedNights} 晚日記！`);
      renderView();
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
          `你好！我已完成 ${state.config.brandName} 14 晚臨床處方（${getActiveSubtype().shortLabel}），憑優惠碼 SHIFT14-${state.config.price} 預約「${state.config.upsellTitle || '專業評估'}」。`
        );
        window.open(`https://wa.me/${LIVE_CHECKOUT_CONFIG.whatsappBusinessPhone}?text=${msg}`, '_blank');
        return;
      }
      showToast('Demo 提示：正式上線將跳轉 WhatsApp 自動帶入診所預約券');
    });

    document.getElementById('btn-reset-progress')?.addEventListener('click', () => {
      stopSession(true);
      state.completedNights = 0;
      state.unlocked = false;
      state.cbti.titrationMsg = '';
      saveProgress();
      state.view = 'landing';
      renderHeader();
      renderView();
    });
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
    state.answers = { q0: 0, q2: 0, redFlagsChecked: [], pdpoAccepted: false };
    state.activeSubtypeId = getSubtypeIds()[0];
    state.quizStep = 0;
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
    document.getElementById('btn-toggle-builder')?.classList.toggle('is-active', state.builderOpen);
    document.getElementById('builder-drawer')?.classList.toggle('is-open', state.builderOpen);
    const urlPreview = document.getElementById('url-preview');
    if (urlPreview) urlPreview.textContent = buildCustomDemoUrl();
  }

  function renderHeader() {
    const nameEl = document.getElementById('brand-name');
    const subEl = document.getElementById('brand-sub');
    if (nameEl) nameEl.textContent = state.config.brandName;
    if (subEl) subEl.textContent = state.config.subtitle;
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
        const nEl = document.getElementById('input-custom-name');
        const pEl = document.getElementById('input-custom-price');
        const uEl = document.getElementById('input-custom-upsell');
        if (m === 'tcm') {
          if (nEl) nEl.value = '和氣堂註冊中醫診所';
          if (pEl) pEl.value = '268';
          if (uEl) uEl.value = '註冊中醫初診把脈辨證療程';
        } else if (m === 'physio') {
          if (nEl) nEl.value = '康健物理治療中心';
          if (pEl) pEl.value = '280';
          if (uEl) uEl.value = '1 對 1 頸椎及深層筋膜物理評估';
        } else {
          if (nEl) nEl.value = '安心睡眠顧問中心';
          if (pEl) pEl.value = '238';
          if (uEl) uEl.value = '1 對 1 深度失眠認知行為諮詢';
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
      state.answers = { q0: 0, q2: 0, redFlagsChecked: [], pdpoAccepted: false };
      state.activeSubtypeId = getSubtypeIds()[0];
      state.quizStep = 0;
      state.view = 'landing';
      renderTopBar();
      renderHeader();
      renderView();
      showToast(`已切換「${MODALITIES[m].shortName}」白標：${n}`);
    });

    document.getElementById('btn-copy-custom-url')?.addEventListener('click', () => {
      const url = buildCustomDemoUrl();
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(url).then(() => showToast('已複製純淨白標 Link（含 &hidebar=1）！'));
      }
    });

    document.getElementById('btn-header-jump')?.addEventListener('click', () => {
      state.view = 'practice';
      state.practiceTab = 'tonight';
      renderView();
      showToast('已打開 4 種分型處方對照庫，請點擊上方標籤切換比對！');
    });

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
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    loadProgress();
    state.activeSubtypeId = getSubtypeIds()[0];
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
      showToast('付款成功！已解鎖你的臨床睡眠處方系統');
    }
  });
})();
