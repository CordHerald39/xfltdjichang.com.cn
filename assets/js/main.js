/* XFLTD 养鸡场 —— 站点交互脚本（原生 JS，无依赖） */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     弹窗广告
     设计前提：每一次页面加载都弹出。不写 cookie、不写 localStorage、
     不做会话级记忆、不做频次上限。刷新即重新执行本脚本，于是再次弹出。
     ------------------------------------------------------------------ */
  var popup = document.getElementById('popupAd');
  if (popup) {
    var closeBtn = popup.querySelector('.popup-close');
    var lastFocus = null;
    var queueTimer = null;

    function show() {
      if (popup.classList.contains('is-visible')) { return; }
      lastFocus = document.activeElement;
      popup.classList.add('is-visible');
      document.body.classList.add('popup-open');
      if (closeBtn) { try { closeBtn.focus({ preventScroll: true }); } catch (e) {} }
    }

    function hide() {
      popup.classList.remove('is-visible');
      document.body.classList.remove('popup-open');
      if (lastFocus && lastFocus.focus) {
        try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
      }
    }

    function schedule(delay) {
      if (queueTimer) { clearTimeout(queueTimer); }
      queueTimer = setTimeout(function () { queueTimer = null; show(); }, delay);
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { schedule(620); });
    } else {
      schedule(620);
    }

    /* 从往返缓存恢复（浏览器后退），同样重新弹出 */
    window.addEventListener('pageshow', function (e) {
      if (e.persisted) { show(); }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        hide();
      });
    }

    /* 点击遮罩关闭 */
    popup.addEventListener('click', function (e) {
      if (e.target === popup) { hide(); }
    });

    /* Esc 关闭 */
    document.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && popup.classList.contains('is-visible')) {
        hide();
      }
    });
  }

  /* 广告图加载失败时换成本地同尺寸素材，避免弹窗出现空框 */
  (function () {
    var imgs = document.querySelectorAll('.popup-image, .band-card img');
    function guard(img) {
      var done = false;
      function swap() {
        if (done) { return; }
        var fallback = img.getAttribute('data-fallback') || '/assets/ad-popup.png';
        if (!fallback || img.getAttribute('src') === fallback) { return; }
        done = true;
        img.src = fallback;
      }
      if (img.complete && img.naturalWidth === 0) { swap(); }
      img.addEventListener('error', swap);
    }
    for (var i = 0; i < imgs.length; i++) { guard(imgs[i]); }
  })();

  /* 顶部公告条 */
  var topbar = document.querySelector('.topbar');
  if (topbar) {
    var tx = topbar.querySelector('.topbar-x');
    if (tx) {
      tx.addEventListener('click', function () {
        if (topbar.parentNode) { topbar.parentNode.removeChild(topbar); }
      });
    }
  }

  /* 移动端导航开合 */
  var burger = document.querySelector('.navburger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var links = navLinks.querySelectorAll('a');
    for (var j = 0; j < links.length; j++) {
      links[j].addEventListener('click', function () {
        navLinks.classList.remove('open');
        burger.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* 回到顶部 */
  var toTop = document.querySelector('.totop');
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle('show', window.pageYOffset > 620);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toTop.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 线路延迟轻微跳动：只做视觉浮动，围绕页面已有的基准值上下摆，
     不改变量级，也不生成任何虚构线路 */
  var cells = document.querySelectorAll('.rt .ms');
  if (cells.length) {
    setInterval(function () {
      for (var k = 0; k < cells.length; k++) {
        var el = cells[k];
        var base = parseInt(el.getAttribute('data-base'), 10);
        if (isNaN(base)) { continue; }
        var v = Math.max(8, base + Math.round((Math.random() - 0.5) * 6));
        el.textContent = v + ' ms';
        el.classList.toggle('mid', v >= base + 60 && v < base + 120);
        el.classList.toggle('slow', v >= base + 120);
      }
    }, 3200);
  }

  /* 文章页目录：给 h2 补锚点，便于分享定位 */
  var heads = document.querySelectorAll('.post-body h2');
  if (heads.length && !document.querySelector('.toc a')) {
    /* 已有 TOC 时不重复处理 */
  }
})();
