/* Multi-tenant Brand Config, Live Checkout Switch & Modality URL Resolver */

const LIVE_CHECKOUT_CONFIG = {
  // 上線真收款開關：填妥下方 Payment Link 後將 enabled 改為 true 即可啟用真金流
  // 於 Stripe Payment Link 後台將「After payment -> Redirect」設為：https://你的公開網址/?paid=1
  enabled: false,
  stripePaymentLink: '',
  paymeLink: '',
  whatsappBusinessPhone: '85200000000'
};

const BRAND_PRESETS = {
  sleepshift: {
    key: 'sleepshift',
    modality: 'sleepshift',
    mode: 'b2c',
    brandName: 'SleepShift HK 眠轉',
    subtitle: '香港都市人睡前 4 分鐘神經降頻系統',
    expertTitle: '香港睡眠神經科學與 CBT-I 團隊',
    price: 238,
    renewalPrice: 98,
    upsellTitle: '',
    upsellOriginalPrice: 0,
    landingHook: '成晚瞓唔著、凌晨 3 點醒咗眼光光？60 秒測出你嘅睡眠神經斷層型態',
    landingSub: '免食藥・開練即轉純黑蓋機盲聽 4 分鐘廣東話生理嘆息，播完 8 秒漸弱靜音唔吵醒你。'
  },
  tcm: {
    key: 'tcm',
    modality: 'tcm',
    mode: 'b2b',
    brandName: '和氣堂中醫・子午安神專科',
    subtitle: '子午流注辨證 × 穴位按揉 × 引火歸元',
    expertTitle: '香港註冊中醫師團隊聯合研發',
    price: 268,
    renewalPrice: 0,
    upsellTitle: '註冊中醫初診把脈辨證＋個人化調理',
    upsellOriginalPrice: 980,
    landingHook: '亥子時難入睡、凌晨 1–3 點丑時肝經驚醒？60 秒中醫四診測出「陽未入陰」卡點',
    landingSub: '拒絕照抄西式急促呼吸：睡前 10 秒摸準神門與安眠穴，反轉蓋機閉眼引火歸元入湧泉。'
  },
  physio: {
    key: 'physio',
    modality: 'physio',
    mode: 'b2b',
    brandName: '康健物理治療・頸源睡眠中心',
    subtitle: '枕下肌微鬆解 × 360° 下肋橫膈膜力學',
    expertTitle: '香港註冊物理治療師團隊主理',
    price: 280,
    renewalPrice: 0,
    upsellTitle: '1 對 1 頸椎及深層筋膜物理評估',
    upsellOriginalPrice: 1200,
    landingHook: '仰睡頸酸痛、側睡壓痺膊頭成晚痛醒？60 秒測出「頸肩與呼吸代償張力」',
    landingSub: '唔使落床拉筋！反轉電話免低頭望螢幕，靠 15% 微壓 PIR 鬆開深層枕下肌群。'
  }
};

function resolveBrandConfig() {
  const params = new URLSearchParams(window.location.search);
  const presetKey = params.get('brand') && BRAND_PRESETS[params.get('brand')] ? params.get('brand') : 'sleepshift';
  const base = Object.assign({}, BRAND_PRESETS[presetKey]);

  const customModality = params.get('modality');
  if (customModality && ['sleepshift', 'tcm', 'physio'].includes(customModality)) {
    base.modality = customModality;
    if (!params.get('brand')) {
      Object.assign(base, BRAND_PRESETS[customModality]);
    }
  }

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
    if (base.modality === 'tcm') {
      base.expertTitle = `${base.brandName}・註冊中醫團隊主理`;
      base.subtitle = '子午流注辨證 × 神門/安眠穴引火歸元伴跑';
    } else if (base.modality === 'physio') {
      base.expertTitle = `${base.brandName}・註冊物理治療師主理`;
      base.subtitle = '枕下肌鬆解 × 360° 下肋橫膈膜睡眠減壓';
    } else {
      base.expertTitle = `${base.brandName} 專業團隊主理`;
      base.subtitle = '睡眠神經調節 14 晚閉眼伴跑系統';
    }
  }
  if (!Number.isNaN(customPrice) && customPrice > 0) {
    base.price = customPrice;
  }
  if (customUpsell && customUpsell.trim()) {
    base.upsellTitle = customUpsell.trim();
    if (!base.upsellOriginalPrice) base.upsellOriginalPrice = 1100;
  } else if (base.mode === 'b2b' && !base.upsellTitle) {
    base.upsellTitle = base.modality === 'tcm' ? '註冊中醫初診把脈調理' : '1 對 1 線下深層專業評估';
    base.upsellOriginalPrice = 1080;
  }

  return { config: base, hideBar, paidReturn };
}

window.SleepShiftConfig = {
  LIVE_CHECKOUT_CONFIG,
  BRAND_PRESETS,
  resolveBrandConfig
};
