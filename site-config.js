/* ==========================================================================
 * HKTV 多店智控看板 · 香港官網單一設定檔（site-config.js）
 * --------------------------------------------------------------------------
 * 【點樣改？】只需修改下面 window.HKTV_SITE_CONFIG 入面嘅欄位，儲存後重新上載，
 * 全站 WhatsApp 按鈕、試用連結、Carousell 連結、SEO 網址即時生效。
 *
 * 1. whatsappNumber（必填）
 *    預設 "85200000000" 為佔位符（未設定）。填入真實號碼後，所有 WhatsApp 按鈕
 *    會直接開啟 https://wa.me/<號碼>?text=... 對話：
 *      - 香港號碼：8 位數字，或前面加上 852（例如 8529xxxxxxx）
 *      - 內地號碼：前面加上 86 的 11 位手機號碼
 *    只要唔係預設 "85200000000" 且位數正確，就會自動啟用真實 wa.me 跳轉；
 *    仍然係佔位符時，點擊 WhatsApp 按鈕會彈出優雅提示框，引導複製電郵／微信號。
 *
 * 2. whatsappPrefillText：點擊 WhatsApp 後自動填入嘅預設訊息（可按需要修改）。
 * 3. carousellUrl：Carousell 香港站商品頁連結（上架後貼返呢度）。
 * 4. trialDownloadUrl：領取試用按鈕連結。預設 "#whatsapp-trial" 會跳到頁內
 *    「3 日免費試用」步驟區；如日後有安裝包直連網址，直接改成 https://... 即可。
 *
 * ── 以下為選填項目 ──
 * 5. siteUrl：官網正式網址（上線後改為真實網域，用於 canonical / Open Graph）。
 * 6. contactEmail：WhatsApp 未設定時，提示框顯示嘅備用電郵。
 * 7. wechatId：WhatsApp 未設定時，提示框顯示嘅備用微信號。
 * 8. demoVideoUrl：示範影片路徑，預設 assets/demo-preview.mp4。
 * ========================================================================== */
window.HKTV_SITE_CONFIG = {
  whatsappNumber: "8619303027606",
  whatsappPrefillText: "你好，我想申請「HKTV 多店智控看板」3日免費實機試用，我目前營運約 ___ 間 HKTVmall 店舖。",
  carousellUrl: "https://www.carousell.com.hk",
  trialDownloadUrl: "#whatsapp-trial",

  // ── 以下為選填項目 ──
  siteUrl: "https://abletofight.github.io/hktv-dashboard/",
  contactEmail: "support@example.com",
  wechatId: "HKTV_Support",
  demoVideoUrl: "assets/demo-preview.mp4"
};
