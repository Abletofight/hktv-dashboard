/* ==========================================================================
   HKTV 多店智控看板 · 香港官方落地頁互動腳本
   零依賴原生 JS：讀取 site-config.js → 驅動 WhatsApp 跳轉／提示框、官方 Threads／YouTube
   連結、試用按鈕、功能分頁、FAQ、捲動進場與示範動畫。
   ========================================================================== */
(function () {
  'use strict';

  var docEl = document.documentElement;
  docEl.classList.add('js');

  var DEFAULTS = {
    whatsappNumber: '85200000000',
    whatsappPrefillText: '你好，我想申請「HKTV 多店智控看板」3日免費實機試用，我目前營運約 ___ 間 HKTVmall 店舖。',
    threadsUrl: 'https://www.threads.com/@able_to_fight',
    youtubeUrl: 'https://youtu.be/m-J7GtITvAU',
    trialDownloadUrl: '#whatsapp-trial',
    siteUrl: 'https://abletofight.github.io/hktv-dashboard/',
    contactEmail: 'support@example.com',
    wechatId: 'HKTV_Support',
    demoVideoUrl: 'assets/demo-preview.mp4'
  };

  var userConfig = (window.HKTV_SITE_CONFIG && typeof window.HKTV_SITE_CONFIG === 'object') ? window.HKTV_SITE_CONFIG : {};
  var cfg = {};
  Object.keys(DEFAULTS).forEach(function (key) {
    cfg[key] = (userConfig[key] !== undefined && userConfig[key] !== null && String(userConfig[key]).trim() !== '')
      ? String(userConfig[key]).trim()
      : DEFAULTS[key];
  });

  var PLACEHOLDER_NUMBER = '85200000000';
  var DEFAULT_SITE_URL = 'https://abletofight.github.io/hktv-dashboard';
  var prefersReduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function smoothBehavior() { return prefersReduced ? 'auto' : 'smooth'; }

  /* ---------- 1. WhatsApp 號碼標準化 ---------- */
  function normalizeWaNumber(raw) {
    var original = String(raw == null ? '' : raw).trim();
    var digits = original.replace(/\D+/g, '');
    if (!original || original === PLACEHOLDER_NUMBER || digits === PLACEHOLDER_NUMBER) return '';
    if (digits.length === 8) digits = '852' + digits; // 香港本地 8 位號碼自動補 852
    if (digits.length < 8 || digits.length > 15) return '';
    return digits;
  }

  var waDigits = normalizeWaNumber(cfg.whatsappNumber);
  var waPlaceholderMode = !waDigits;

  function buildWaUrl(text) {
    if (!waDigits) return '';
    var msg = (text && String(text).trim()) || cfg.whatsappPrefillText || '';
    return 'https://wa.me/' + waDigits + (msg ? '?text=' + encodeURIComponent(msg) : '');
  }

  /* ---------- 2. Toast 提示 ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2600);
  }

  /* ---------- 3. WhatsApp 提示框（未設定號碼時） ---------- */
  var dialog = document.getElementById('contact-dialog');
  function openDialog() {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }
  function closeDialog() {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  if (dialog) {
    var emailEl = document.getElementById('dialog-email');
    var wechatEl = document.getElementById('dialog-wechat');
    if (emailEl) emailEl.textContent = cfg.contactEmail;
    if (wechatEl) wechatEl.textContent = cfg.wechatId;

    var closeBtn = document.getElementById('dialog-close');
    var dismissBtn = document.getElementById('dialog-dismiss');
    if (closeBtn) closeBtn.addEventListener('click', closeDialog);
    if (dismissBtn) dismissBtn.addEventListener('click', closeDialog);
    dialog.addEventListener('click', function (event) {
      if (event.target === dialog) closeDialog();
    });

    function copyText(text) {
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text);
      }
      return new Promise(function (resolve, reject) {
        try {
          var ta = document.createElement('textarea');
          ta.value = text;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.top = '-9999px';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          if (ok) resolve(); else reject(new Error('copy failed'));
        } catch (err) {
          reject(err);
        }
      });
    }

    var copyRows = dialog.querySelectorAll('[data-copy-field]');
    Array.prototype.forEach.call(copyRows, function (btn) {
      btn.addEventListener('click', function () {
        var field = btn.getAttribute('data-copy-field');
        var value = field === 'email' ? cfg.contactEmail : cfg.wechatId;
        if (!value) {
          showToast('未設定備用聯絡方式');
          return;
        }
        copyText(value).then(function () {
          showToast('已複製到剪貼簿：' + value);
        }).catch(function () {
          showToast('請手動選取複製：' + value);
        });
      });
    });
  }

  /* ---------- 4. 全站 WhatsApp 按鈕 ---------- */
  var waLinks = document.querySelectorAll('[data-whatsapp]');
  Array.prototype.forEach.call(waLinks, function (link) {
    if (!waPlaceholderMode) {
      link.setAttribute('href', buildWaUrl(link.getAttribute('data-wa-text')));
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    }
    link.addEventListener('click', function (event) {
      if (waPlaceholderMode) {
        event.preventDefault();
        openDialog();
        return;
      }
      link.setAttribute('href', buildWaUrl(link.getAttribute('data-wa-text')));
    });
  });

  /* ---------- 5. 官方 Threads 與 YouTube 連結 ---------- */
  var threadsLinks = document.querySelectorAll('[data-threads]');
  if (/^https?:\/\//i.test(cfg.threadsUrl)) {
    Array.prototype.forEach.call(threadsLinks, function (link) {
      link.setAttribute('href', cfg.threadsUrl);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  }
  var youtubeLinks = document.querySelectorAll('[data-youtube]');
  if (/^https?:\/\//i.test(cfg.youtubeUrl)) {
    Array.prototype.forEach.call(youtubeLinks, function (link) {
      link.setAttribute('href', cfg.youtubeUrl);
      link.setAttribute('target', '_blank');
      link.setAttribute('rel', 'noopener noreferrer');
    });
  } else if (cfg.youtubeUrl.charAt(0) === '#') {
    Array.prototype.forEach.call(youtubeLinks, function (link) {
      link.setAttribute('href', cfg.youtubeUrl);
    });
  }

  /* ---------- 6. 試用下載／領取連結 ---------- */
  var trialLinks = document.querySelectorAll('[data-trial-url]');
  Array.prototype.forEach.call(trialLinks, function (link) {
    var url = cfg.trialDownloadUrl || '#whatsapp-trial';
    if (url.charAt(0) === '#') {
      link.addEventListener('click', function (event) {
        event.preventDefault();
        var target = document.getElementById('whatsapp-trial') || document.querySelector(url);
        if (target) target.scrollIntoView({ behavior: smoothBehavior(), block: 'start' });
        var waBtn = target ? target.querySelector('[data-whatsapp]') : null;
        if (waBtn) {
          waBtn.classList.remove('is-attention');
          // 觸發重排以重播提示動畫
          void waBtn.offsetWidth;
          waBtn.classList.add('is-attention');
          setTimeout(function () { waBtn.classList.remove('is-attention'); }, 1500);
        }
        showToast('試用安裝包由 WhatsApp 專人即時發送，請撳「WhatsApp 免費領取 3 日試用」');
      });
    } else if (/^https?:\/\//i.test(url)) {
      link.setAttribute('href', url);
    }
  });

  /* ---------- 7. 官網網址同步（canonical / Open Graph / JSON-LD） ---------- */
  if (/^https?:\/\//i.test(cfg.siteUrl)) {
    var baseUrl = cfg.siteUrl.replace(/\/+$/, '') + '/';
    var ogImage = baseUrl + 'assets/og-cover.png';
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', baseUrl);
    var metaMap = {
      'meta[property="og:url"]': baseUrl,
      'meta[property="og:image"]': ogImage,
      'meta[name="twitter:image"]': ogImage
    };
    Object.keys(metaMap).forEach(function (selector) {
      var el = document.querySelector(selector);
      if (el) el.setAttribute('content', metaMap[selector]);
    });
    if (baseUrl !== DEFAULT_SITE_URL.replace(/\/+$/, '') + '/') {
      var ldScripts = document.querySelectorAll('script[type="application/ld+json"]');
      Array.prototype.forEach.call(ldScripts, function (script) {
        try {
          script.textContent = script.textContent.split(DEFAULT_SITE_URL).join(baseUrl.replace(/\/+$/, ''));
        } catch (err) { /* 忽略：保留原結構化資料 */ }
      });
    }
  }

  /* ---------- 8. 示範影片路徑同步 ---------- */
  var video = document.getElementById('demo-video');
  if (video) {
    var source = video.querySelector('source');
    if (source && cfg.demoVideoUrl && source.getAttribute('src') !== cfg.demoVideoUrl) {
      source.setAttribute('src', cfg.demoVideoUrl);
      if (typeof video.load === 'function') video.load();
    }
  }

  /* ---------- 9. 頁首捲動陰影 ---------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- 10. 核心功能分頁 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.ftab'));
  var panels = tabs.map(function (tab) { return document.getElementById(tab.getAttribute('aria-controls')); });

  function activateTab(index, moveFocus) {
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      var panel = panels[i];
      if (!panel) return;
      if (on) {
        panel.hidden = false;
        panel.classList.add('is-active', 'is-visible');
      } else {
        panel.hidden = true;
        panel.classList.remove('is-active');
      }
    });
    if (moveFocus && tabs[index]) tabs[index].focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () { activateTab(index, false); });
    tab.addEventListener('keydown', function (event) {
      var next = null;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === 'Home') next = 0;
      else if (event.key === 'End') next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- 11. 捲動進場 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if ('IntersectionObserver' in window && !prefersReduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -4% 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------- 12. Hero 看板「共用現貨同步」循環示範 ---------- */
  (function initDemoLoop() {
    var list = document.getElementById('demo-stock-list');
    if (!list || prefersReduced) return;
    var rows = Array.prototype.slice.call(list.querySelectorAll('[data-stock-row]'));
    var nums = rows.map(function (row) { return row.querySelector('[data-stock-num]'); });
    var deltas = rows.map(function (row) { return row.querySelector('[data-stock-delta]'); });
    var statusEl = document.getElementById('demo-sync-status');
    var pillEl = document.getElementById('demo-order-pill');
    if (!rows.length || !statusEl || !pillEl) return;

    var running = false;
    var token = 0;

    function wait(ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); }

    function restoreStaticState() {
      nums.forEach(function (n) { if (n) n.textContent = '8'; });
      deltas.forEach(function (d, i) { if (d) d.hidden = i !== 0; });
      rows.forEach(function (r) { r.classList.remove('is-flash'); });
      pillEl.classList.remove('is-live');
      statusEl.textContent = '已同步 0.6 秒';
    }

    async function runLoop(myToken) {
      await wait(2000);
      while (running && myToken === token) {
        // 重設：回到扣減前狀態
        nums.forEach(function (n) { if (n) n.textContent = '10'; });
        deltas.forEach(function (d) { if (d) d.hidden = true; });
        rows.forEach(function (r) { r.classList.remove('is-flash'); });
        pillEl.classList.remove('is-live');
        statusEl.textContent = '等待新單…';
        await wait(1100);
        if (!running || myToken !== token) break;

        // 1 店出單
        pillEl.classList.add('is-live');
        rows[0].classList.add('is-flash');
        statusEl.textContent = '同步中…';
        await wait(330);
        if (!running || myToken !== token) break;

        // 逐間分舖按最小可用庫存對齊
        for (var i = 0; i < rows.length; i++) {
          if (nums[i]) nums[i].textContent = '8';
          if (deltas[i]) deltas[i].hidden = false;
          rows[i].classList.add('is-flash');
          if (i > 0) rows[i - 1].classList.remove('is-flash');
          await wait(115);
          if (!running || myToken !== token) break;
        }
        if (!running || myToken !== token) break;
        rows.forEach(function (r) { r.classList.remove('is-flash'); });
        statusEl.textContent = '已同步 0.6 秒';
        await wait(4200);
      }
    }

    function startLoop() {
      if (running) return;
      running = true;
      token += 1;
      runLoop(token);
    }
    function stopLoop() {
      if (!running) return;
      running = false;
      token += 1;
      restoreStaticState();
    }

    if ('IntersectionObserver' in window) {
      var demoObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !document.hidden) startLoop();
          else stopLoop();
        });
      }, { threshold: 0.25 });
      demoObserver.observe(list);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stopLoop();
      });
    }
  })();
})();
