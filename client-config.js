/* Multi-tenant configuration, Live Checkout hooks, Wave 1 Audio Sessions & URL white-label resolver */

const LIVE_CHECKOUT_CONFIG = {
  // 上線真收款開關：填妥下方 Payment Link 後將 enabled 改為 true 即可啟用真金流
  // 重要：於 Stripe Payment Link 後台把「After payment -> Redirect customers」設為：
  // https://你的公開網址/?paid=1
  enabled: false,
  stripePaymentLink: '',
  paymeLink: '',
  whatsappBusinessPhone: '85200000000'
};

const AUDIO_SESSIONS = [
  {
    id: 'day1',
    shortLabel: 'Day 1 落閘',
    title: 'Day 1：落閘 — 雙吸長呼生理嘆息基礎',
    durationSec: 240,
    pacerMode: 'sigh',
    audioSrc: './audio/day-01.mp3',
    summary: '幫開咗成日機嘅交感神經拉落總閘，用雙吸長呼喺 3 分鐘內壓低心跳率。',
    scriptCues: [
      { atSec: 0, text: '「將電話畫面反轉蓋低，今晚唯一任務只係幫大腦拉落個總閘……」' },
      { atSec: 40, text: '「用鼻深吸氣到七分滿 ➔ 再短促補吸一口 ➔ 用口似吹熄蠟燭咁慢長呼氣……」' },
      { atSec: 85, text: '「呼氣最後兩秒，容許兩邊膊頭跌落床褥，鬆開緊握嘅手指……」' },
      { atSec: 135, text: '「我把聲會越嚟越輕……將今日未覆嘅訊息隨呢口氣呼出體外……」' },
      { atSec: 195, text: '「恢復自然微細呼吸，眼皮開始重就唔使起身打卡住，晚安。」' }
    ]
  },
  {
    id: 'day2',
    shortLabel: 'Day 2 鬆骹',
    title: 'Day 2：鬆骹 — 卸除下巴牙骹與肩頸暗力',
    durationSec: 240,
    pacerMode: 'sigh',
    audioSrc: './audio/day-02.mp3',
    summary: '鬆開唔自覺咬實嘅大牙同縮高咗嘅膊頭，解除港人隱形「軀體盔甲」。',
    scriptCues: [
      { atSec: 0, text: '「留意下自己嘅大牙係咪仲暗暗頂實？條脷有冇緊貼上顎？……」' },
      { atSec: 45, text: '「第一站肩頸：吸氣微縮膊頭 ➔ 補吸 ➔ 長呼氣一次過跌落床褥！」' },
      { atSec: 95, text: '「第二站牙骹與眼眶：上下排牙齒微開兩毫米，連眉心皺紋一齊攤開……」' },
      { atSec: 145, text: '「第三站胸口與橫膈膜：呼氣時由心口到胃部一齊軟落嚟……」' },
      { atSec: 195, text: '「牙骹鬆開咗，大腦收到安全訊號，就會自己接手帶你入睡。」' }
    ]
  },
  {
    id: 'day3',
    shortLabel: 'Day 3 熄機',
    title: 'Day 3：熄機 — 截斷睡前重播公事與 To-Do',
    durationSec: 240,
    pacerMode: 'sigh',
    audioSrc: './audio/day-03.mp3',
    summary: '用「思緒泊車抽屜 ＋ Cognitive Shuffling 隨機微畫面」打斷大腦深夜開 OT。',
    scriptCues: [
      { atSec: 0, text: '「越叫自己『唔好諗聽日公事』越清醒，今晚我哋改用思緒泊車……」' },
      { atSec: 45, text: '「將聽日待辦事項寫上紙仔，鎖入床邊聽朝 9 點先開嘅木抽屜……」' },
      { atSec: 135, text: '「畫面一：茶餐廳凍檸茶玻璃杯外面凝結住嘅水珠……」' },
      { atSec: 165, text: '「畫面二：四點半渡海小輪靠岸貼向黑膠防撞邊嘅水波聲……」' },
      { atSec: 195, text: '「畫面三：舊書店紙張與木架氣味……大腦會自然熄滅工作警報。」' }
    ]
  },
  {
    id: 'sos',
    shortLabel: '🚨 3AM 急救',
    title: '凌晨 3 點夜醒急救：不睇鐘 4-7-8 降心率',
    durationSec: 180,
    pacerMode: 'sos478',
    audioSrc: './audio/sos-3am.mp3',
    summary: '專治凌晨 2–4 點無故醒咗眼光光：不睇鐘、不焦慮，用 4-7-8 快速煞車。',
    scriptCues: [
      { atSec: 0, text: '「噓……醒咗唔緊要。第一件事：反轉電話千祈唔好睇鐘仲有幾耐天光。」' },
      { atSec: 30, text: '「鼻輕吸 4 秒 ➔ 靜止停頓 7 秒（感受心跳慢半拍）➔ 無聲慢吐 8 秒……」' },
      { atSec: 90, text: '「唔使逼自己即刻斷片，想像由眼皮到雙腳沉入床褥裡面……」' },
      { atSec: 150, text: '「只要合埋眼平靜攤住，大腦一樣完成緊八成修復，交俾張床……」' }
    ]
  }
];

const BRAND_PRESETS = {
  sleepshift: {
    key: 'sleepshift',
    mode: 'b2c',
    brandName: 'SleepShift HK 眠轉',
    subtitle: '香港都市人睡前 4 分鐘神經降頻系統',
    expertTitle: '香港睡眠呼吸節律團隊主理',
    price: 238,
    renewalPrice: 98,
    upsellTitle: '',
    upsellOriginalPrice: 0,
    landingHook: '成晚瞓唔著、凌晨 3 點醒咗眼光光？60 秒測出你嘅「夜間神經亢奮指數」',
    landingSub: '免食藥・每日睡前 4 分鐘廣東話生理嘆息實戰調節，直擊香港上班族深層疲憊。'
  },
  physio: {
    key: 'physio',
    mode: 'b2b',
    brandName: '康健物理治療・痛症睡眠中心',
    subtitle: '自律神經與肩頸深層放鬆 14 晚伴跑',
    expertTitle: '香港註冊物理治療師團隊主理',
    price: 280,
    renewalPrice: 0,
    upsellTitle: '1 對 1 頸椎及自律神經線下深層評估',
    upsellOriginalPrice: 1200,
    landingHook: '膊頭縮起成晚、凌晨痛醒又瞓唔返？60 秒測出你嘅「肌肉與神經緊繃指數」',
    landingSub: '免食止痛藥・每日睡前 4 分鐘物理呼吸鬆筋引導，完成 14 晚全額抵扣線下評估費。'
  },
  tcm: {
    key: 'tcm',
    mode: 'b2b',
    brandName: '和氣堂中醫・睡眠身心調理',
    subtitle: '免煎藥・14 晚睡前穴位呼吸安神伴跑',
    expertTitle: '香港註冊中醫師團隊主理',
    price: 268,
    renewalPrice: 0,
    upsellTitle: '初診把脈辨證＋耳穴安神調理療程',
    upsellOriginalPrice: 980,
    landingHook: '虛煩難眠、凌晨 2–4 點易醒心悸？60 秒測出你嘅「睡前心神亢奮指數」',
    landingSub: '每日睡前 4 分鐘廣東話導引配穴位按壓節奏，完成打卡即送線下調理現金券。'
  }
};

const QUIZ_CONTENT = {
  painOptions: [
    {
      id: 'sleep_onset',
      label: '攤落床個腦仲轉緊，超過 45 分鐘都入唔到睡',
      mirrorTag: '入睡超過 45 分鐘、個腦停唔到',
      baseScore: 26
    },
    {
      id: 'wake_3am',
      label: '凌晨 2–4 點無故醒咗，心口翳住眼光光到天光',
      mirrorTag: '凌晨 2–4 點無故驚醒難再入睡',
      baseScore: 28
    },
    {
      id: 'unrefreshing',
      label: '明明瞓夠 7 個鐘，起身依然肩頸硬、頭重兼腦霧',
      mirrorTag: '淺睡多夢、起身肩頸繃硬兼腦霧',
      baseScore: 24
    },
    {
      id: 'shift_ot',
      label: '輪班／經常 OT 夜收工，生理時鐘完全錯亂',
      mirrorTag: 'OT 輪班導致生理時鐘失調',
      baseScore: 27
    }
  ],
  triggerOptions: [
    {
      id: 'phone_threads',
      label: '睡前忍唔住碌手機／睇 Threads 報復性熬夜',
      mirrorTag: '睡前碌手機過度刺激',
      baseScore: 14
    },
    {
      id: 'work_rumination',
      label: '一攤平就自動重播聽日啲公事同未覆嘅 Message',
      mirrorTag: '躺平後大腦重播公事壓力',
      baseScore: 16
    },
    {
      id: 'caffeine_crash',
      label: '日頭靠齋啡頂住，夜晚神經落唔到閘',
      mirrorTag: '日間咖啡因透支、夜晚神經難落閘',
      baseScore: 15
    },
    {
      id: 'somatic_heart',
      label: '周圍一靜落嚟就覺察到心跳加速或呼吸好淺',
      mirrorTag: '靜止時出現心跳及呼吸偏淺訊號',
      baseScore: 17
    }
  ],
  failedOptions: [
    {
      id: 'melatonin',
      label: '食過褪黑激素／助眠保健品，越食越無感或第二日暈眩',
      mirrorText: '好多港人食褪黑激素無效，係因為你唔缺睡眠荷爾蒙，而係交感神經仲處於「緊急警戒」狀態。',
      baseScore: 12
    },
    {
      id: 'white_noise',
      label: '聽過歐美冥想 App／白噪音，結果英文聽唔明兼越聽越清醒',
      mirrorText: '當大腦處於高頻焦慮，被動聽 20 分鐘外語故事反而令前額葉更活躍；你需要係 4 分鐘主動式呼吸生理落閘。',
      baseScore: 11
    },
    {
      id: 'force_sleep',
      label: '逼自己合埋眼數綿羊，越睇鐘就越心急驚聽日無精神',
      mirrorText: '「逼自己快啲瞓」會直接觸發壓力荷爾蒙反彈，我哋今次用軀體先放鬆嘅方法繞過大腦抗拒。',
      baseScore: 13
    }
  ],
  somaticQuestions: [
    '攤平喺床時，有冇發現自己無意識縮起膊頭或咬緊牙關？',
    '明明極度眼瞓，但個胸口或胃部好似有嚿嘢頂住唔識完全鬆開？',
    '臨瞓前一望見電話鐘顯示已經凌晨 1 點幾，心跳就會即刻快咗少少？'
  ],
  practiceStates: ['個腦好亂', '心口翳緊', '肩頸繃硬', '驚瞓唔著']
};

function resolveBrandConfig() {
  const params = new URLSearchParams(window.location.search);
  const presetKey = params.get('brand') && BRAND_PRESETS[params.get('brand')] ? params.get('brand') : 'sleepshift';
  const base = Object.assign({}, BRAND_PRESETS[presetKey]);

  const customName = params.get('name');
  const customPrice = parseInt(params.get('price'), 10);
  const customUpsell = params.get('upsell');
  const customMode = params.get('mode');
  const hideBar = params.get('hidebar') === '1';
  const paidReturn = params.get('paid') === '1';

  if (customMode === 'b2b' || customMode === 'b2c') {
    base.mode = customMode;
  }
  if (customName && customName.trim()) {
    base.brandName = customName.trim();
    if (!customMode) base.mode = 'b2b';
    base.expertTitle = `${base.brandName} 專業團隊主理`;
    base.subtitle = '專屬睡眠與神經調節 14 晚伴跑計劃';
  }
  if (!Number.isNaN(customPrice) && customPrice > 0) {
    base.price = customPrice;
  }
  if (customUpsell && customUpsell.trim()) {
    base.upsellTitle = customUpsell.trim();
    if (!base.upsellOriginalPrice) base.upsellOriginalPrice = 1200;
  } else if (base.mode === 'b2b' && !base.upsellTitle) {
    base.upsellTitle = '1 對 1 線下深層專業評估';
    base.upsellOriginalPrice = 1200;
  }

  return { config: base, hideBar, paidReturn };
}

window.SleepShiftConfig = {
  LIVE_CHECKOUT_CONFIG,
  AUDIO_SESSIONS,
  BRAND_PRESETS,
  QUIZ_CONTENT,
  resolveBrandConfig
};
