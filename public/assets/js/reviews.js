/* =====================================================================
   ORGO reviews + expert quotes
   Everything here stays hidden until there is real content in config.js:
     • reviews.judgeme.publicToken  → Judge.me star ratings + reviews (home carousel, product pages)
     • reviews.featured             → one approved athlete quote on the home page
     • experts                      → "What the experts say" on the Science page
   Judge.me is a Shopify review app. It emails customers after their order arrives, they leave a
   rating there, and Judge.me's widgets show the published reviews on this site.
   ===================================================================== */
(function () {
  'use strict';
  const C = window.ORGO_CONFIG || {};
  const R = C.reviews || {};
  const J = R.judgeme || {};
  const $ = (s, el = document) => el.querySelector(s);
  const esc = t => String(t == null ? '' : t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const judgeOn = !!(J.publicToken && J.shopDomain);

  /* ---------- Judge.me ---------- */
  // Re-adding the preloader makes Judge.me scan the page again, so widgets added later (product pages) render too.
  let jdgmTimer = 0;
  function loadJudgeme() {
    if (!judgeOn) return;
    clearTimeout(jdgmTimer);
    jdgmTimer = setTimeout(() => {
      window.jdgm = window.jdgm || {};
      window.jdgm.SHOP_DOMAIN = J.shopDomain;
      window.jdgm.PLATFORM = 'shopify';
      window.jdgm.PUBLIC_TOKEN = J.publicToken;
      const old = document.getElementById('jdgmPreloader'); if (old) old.remove();
      const s = document.createElement('script');
      s.id = 'jdgmPreloader'; s.src = 'https://cdn.judge.me/widget_preloader.js'; s.defer = true;
      document.head.appendChild(s);
    }, 60);
  }

  /* ---------- Home: Reviews section ---------- */
  const home = $('#homeReviews');
  const F = R.featured;
  if (home && F && F.quote) {
    $('#fqQuote').textContent = F.quote;
    $('#fqPara').textContent = F.text || '';
    $('#fqName').textContent = F.name || '';
    $('#fqRole').textContent = F.role || '';
    if (F.photo) $('#fqPhoto').innerHTML = `<img src="${esc(F.photo)}" alt="${esc(F.name || 'ORGO athlete')}" loading="lazy">`;
    $('#fqBlock').hidden = false;
  }
  if (home && judgeOn) $('#rvJudgeme').hidden = false;
  if (home) home.hidden = !((F && F.quote) || judgeOn);

  /* ---------- Science: What the experts say ---------- */
  const XP = (C.experts || []).filter(x => x && x.quote && x.name);
  const xpSec = $('#xpSec');
  if (xpSec && XP.length) {
    const person = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.4 4.2-7 8-7s7 2.6 8 7"/></svg>';
    $('#xpGrid').innerHTML = XP.slice(0, 3).map((x, i) => `<figure class="xq${i === 0 ? ' feat' : ''}" style="margin:0">
        <div class="xq-top"><span class="mark">&ldquo;</span><span class="xq-tag">${esc(x.tag || '')}</span></div>
        <blockquote><span>${esc(x.quote)}</span></blockquote>
        <figcaption class="xq-who"><span class="xq-av">${x.photo ? `<img src="${esc(x.photo)}" alt="" loading="lazy">` : person}</span><span><b>${esc(x.name)}</b><small>${esc(x.credential || '')}</small></span></figcaption>
      </figure>`).join('');
    xpSec.hidden = false;
  }

  /* ---------- Product pages: star badge under the name + full reviews at the bottom ---------- */
  const pdp = $('#pdp');
  if (pdp && judgeOn) {
    const numId = gid => String(gid || '').split('/').pop();
    const addWidgets = () => {
      const pid = (location.hash.match(/^#flavor-(.+)$/) || [])[1];
      if (!pid || pdp.dataset.jdgm === pid) return;
      const shop = window.OrgoShopify, cat = shop && shop.catalog && shop.catalog[pid];
      if (!cat) { if (shop && shop.load) shop.load().then(() => setTimeout(addWidgets, 0)); return; }
      const h1 = $('.pdp-info h1', pdp); if (!h1) return;
      pdp.dataset.jdgm = pid;
      const id = numId(cat.id), title = esc(cat.title || h1.textContent);
      if (!$('.jdgm-preview-badge', pdp)) h1.insertAdjacentHTML('afterend', `<div class="jdgm-widget jdgm-preview-badge pdp-stars" data-id="${id}"></div>`);
      pdp.insertAdjacentHTML('beforeend', `<div class="pdp-reviews" id="reviews"><div class="jdgm-widget jdgm-review-widget jdgm-outside-widget" data-id="${id}" data-product-title="${title}"></div></div>`);
      loadJudgeme();
    };
    // the product page is redrawn when the flavor/size changes; put the widgets back each time
    new MutationObserver(() => { if (!$('.jdgm-review-widget', pdp)) { delete pdp.dataset.jdgm; addWidgets(); } }).observe(pdp, { childList: true });
    addEventListener('hashchange', () => { delete pdp.dataset.jdgm; setTimeout(addWidgets, 0); });
    setTimeout(addWidgets, 0);
  }
  // home carousel / counters are already in the page
  loadJudgeme();
})();
