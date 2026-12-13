# SleepShift HK（眠轉）× ExpertShift HK — 雙軌共用底座 PWA

一套零後端依賴、零 App Store 30% 抽成、可直接部署上網嘅廣東話「14 晚神經降頻睡眠伴跑」PWA 微應用。

## 上線 3 步走清單 (Go-Live Checklist)

### 1. 免費部署公開 HTTPS 網址（1 分鐘）
- **方法 A（零 CLI 拖拽最快）**：直接將 `sleepshift-hk-pwa-deploy.zip` 拖入 **Cloudflare Pages**（Workers & Pages ➔ Create ➔ Pages ➔ Upload assets）或 **Vercel**，即出免費 `https://*.pages.dev` 網址。
- **方法 B（GitHub Pages）**：Push 上 GitHub `main` branch，內置 `.github/workflows/deploy-pages.yml` 會自動部署成公開網址。

### 2. 放入首 3 晚＋3AM 廣東話 MP3（可選但強烈建議）
- 照 `workspace/ventures/2026-12-13_sleepshift-day1-to-3-cantonese-audio-scripts.md` 錄音，將 `day-01.mp3`、`day-02.mp3`、`day-03.mp3`、`sos-3am.mp3` 放入 `audio/` 資料夾，播放器會自動優先播真人聲（未放入前會自動用內置低頻療癒聲頻 ＋ 同步廣東話提詞字幕）。

### 3. 開啟真金流（零後端 server 收 HK$238）
1. 喺 Stripe Dashboard 開一條 **HK$238 Payment Link**（勾選 Apple Pay / 信用卡），將付款成功跳轉網址（Confirmation page ➔ Redirect）設為：`https://你的公開網址/?paid=1`。
2. 打開 `client-config.js` 最頂部嘅 `LIVE_CHECKOUT_CONFIG`，將 `stripePaymentLink` 貼上去並把 `enabled` 改為 `true`，同時填入你嘅 `whatsappBusinessPhone`。
3. 重新上載一次，收費牆就會正式導向 Stripe 實時收款並於付款後自動解鎖！

---

## 點樣一秒變身俾 Track A 客戶做專屬 Cold DM Demo？

只需要喺網址後面加參數，系統會自動套用對方診所名稱、定價及抵扣療程，並透過 `&hidebar=1` 自動隱藏頂部 BDM 切換欄，變為純淨客戶品牌版：

```text
https://你的公開網址/?brand=physio&mode=b2b&name=陳志明物理治療中心&price=280&upsell=1對1頸椎及自律神經評估&hidebar=1
```

你亦可以直接打開網頁頂部嘅 **「⚡ 15 秒生成專屬客 Link」** 輸入對方名一鍵複製上述連結。
