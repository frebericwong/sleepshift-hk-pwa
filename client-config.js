/* Multi-tenant Brand Config, Live Checkout Switch & Modality URL Resolver (v4) */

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
    subtitle: 'AASM 標準多組分 CBT-I 處方系統',
    expertTitle: '香港睡眠行為與神經調節團隊',
    price: 238,
    renewalPrice: 98,
    upsellTitle: '',
    upsellOriginalPrice: 0,
    landingHook: '成晚瞓唔著、半夜醒或瞓夠依然攰？按你實睡時數計出專屬 CBT-I 處方',
    landingSub: '拒絕無效「早啲上床」同純呼吸套路：即時運算睡眠效率 SE% 與處方落床窗，並依 4 大分型派發認知洗牌／20 分鐘刺激控制／PMR 肌力鬆弛。'
  },
  tcm: {
    key: 'tcm',
    modality: 'tcm',
    mode: 'b2b',
    brandName: '和氣堂中醫・《不寐》辨證專科',
    subtitle: '《中醫內科學》四證異治 × 外治穴位 × 食療禁忌',
    expertTitle: '香港註冊中醫師團隊聯合設計',
    price: 268,
    renewalPrice: 0,
    upsellTitle: '註冊中醫初診把脈辨證＋個人化調理',
    upsellOriginalPrice: 980,
    landingHook: '肝火擾心、胃不和臥不安、心脾兩虛定心腎不交？中醫四證異治唔會一式一樣',
    landingSub: '肝火旺要推太衝瀉火兼禁桂圓紅棗；心脾虛正相反要溫補兼禁廿四味涼茶；上熱下寒則做勞宮擦湧泉 100 下！'
  },
  physio: {
    key: 'physio',
    modality: 'physio',
    mode: 'b2b',
    brandName: '康健物理治療・痛症睡眠工學中心',
    subtitle: '枕高 cm 處方 × 膝枕/抱枕擺位 × 床邊減壓',
    expertTitle: '香港註冊物理治療師團隊主理',
    price: 280,
    renewalPrice: 0,
    upsellTitle: '1 對 1 頸椎及深層筋膜物理評估',
    upsellOriginalPrice: 1200,
    landingHook: '瞓捩頸、側睡肩痺、腰椎懸空定磨牙頭痛？按部位計出枕高與夾枕工學處方',
    landingSub: '仰睡頸窩 8–10cm 毛巾捲 DIY、側睡 11–14cm 加胸前抱枕、腰痛雙膝夾枕配 Log-Roll 起床法，唔靠呼吸充數。'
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
      base.subtitle = '《不寐》四證辨證 × 外治穴位 × 食療禁忌';
    } else if (base.modality === 'physio') {
      base.expertTitle = `${base.brandName}・註冊物理治療師主理`;
      base.subtitle = '睡眠工學枕高夾枕 × 床邊減壓微動作';
    } else {
      base.expertTitle = `${base.brandName} 專業團隊主理`;
      base.subtitle = 'AASM 標準多組分 CBT-I 處方系統';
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
