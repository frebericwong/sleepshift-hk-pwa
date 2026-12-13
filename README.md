# SleepShift HK（眠轉）× ExpertShift HK — 專科級雙軌共用底座 PWA (v3)

一套分設 **三大獨立臨床專科體系**、專為真實睡前體驗設計（**蓋機純黑盲聽 ＋ 8 秒淡出靜音 ＋ 朝早補打卡**）嘅零後端 PWA 微應用。

## 三大獨立臨床底層體系（透過 `?modality=` 切換）
1. **`sleepshift`（睡眠神經科學 × CBT-I）**：交感亢奮／前額葉反芻／晝夜節律 3 軸評估 ＋ 生理嘆息煞車 ＋ 認知洗牌。
2. **`tcm`（香港註冊中醫專科）**：子午流注時辰（亥子/丑時/寅時）四診 ＋ 心神／肝氣／上熱下寒 3 軸評估 ＋ 神門・內關・安眠穴定位圖 ＋ **引火歸元丹田吐納**。
3. **`physio`（香港註冊物理治療專科）**：睡姿痛症與上交叉代償評估 ＋ 枕下肌／胸式代償／神經警戒 3 軸評估 ＋ 枕窩擺位圖 ＋ **15% 微壓 PIR × 360° 下肋橫膈膜力學**。

---

## 發送 Track A 客戶白標專屬 Link 公式

```text
# 中醫診所白標範例：
https://你的公開網址/?brand=tcm&modality=tcm&mode=b2b&name=和氣堂中醫&price=268&upsell=初診把脈辨證療程&hidebar=1

# 物理治療診所白標範例：
https://你的公開網址/?brand=physio&modality=physio&mode=b2b&name=康健物理治療&price=280&upsell=1對1頸椎及筋膜評估&hidebar=1
```

## 上線收款設置
1. 將本資料夾（或 `sleepshift-hk-pwa-deploy.zip`）部署至 GitHub Pages / Cloudflare Pages。
2. 喺 Stripe 開設 Payment Link，將付款完成跳轉頁設為 `https://你的公開網址/?paid=1`。
3. 喺 `client-config.js` 填入 `stripePaymentLink` 並把 `enabled` 改為 `true` 即可實時收款自動解鎖。
