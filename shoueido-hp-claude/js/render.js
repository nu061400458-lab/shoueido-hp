/* =====================================================================
   お知らせ・お薦め商品の表示用スクリプト
   microCMS (js/data-news.js) と PRODUCTS_DATA (js/data-products.js) の
   中身を、各ページの決まった場所に自動で流し込みます。
   ===================================================================== */

(function () {
  "use strict";

  function formatDate(str) {
    // "2025-09-14" -> "2025.09.14" など、形式を統一
    return (str || "").replace(/-/g, ".");
  }

  function byDateDesc(a, b) {
    return new Date(b.date) - new Date(a.date);
  }

  function esc(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function qs(name) {
    return new URLSearchParams(window.location.search).get(name);
  }

  /* ---------------- お知らせ一覧 (microCMS対応) ---------------- */
  // asyncを追加し、データが取得できるまで待つように変更
  async function renderNewsList(elId, options) {
    var el = document.getElementById(elId);
    if (!el || typeof fetchNewsData === "undefined") return;
    
    options = options || {};
    
    // microCMSからデータを取得するのを待つ
    var items = await fetchNewsData(); 
    
    if (options.limit) items = items.slice(0, options.limit);

    if (items.length === 0) {
      el.innerHTML = '<p class="news-empty">現在お知らせはありません。</p>';
      return;
    }

    el.innerHTML = items.map(function (item) {
      return (
        '<li><a href="news-detail.html?id=' + encodeURIComponent(item.id) + '">' +
          '<span class="news-date">' + esc(formatDate(item.date)) + "</span>" +
          '<span class="news-title">' + esc(item.title) + "</span>" +
        "</a></li>"
      );
    }).join("");
  }

  /* ---------------- お知らせ詳細 (microCMS対応) ---------------- */
  async function renderNewsDetail() {
    var root = document.getElementById("newsDetail");
    if (!root || typeof fetchNewsData === "undefined") return;
    
    // microCMSからデータを取得するのを待つ
    var items = await fetchNewsData(); 
    
    var id = qs("id");
    var index = items.findIndex(function (n) { return n.id === id; });
    var item = index >= 0 ? items[index] : items[0];
    
    if (!item) {
      root.innerHTML = "<p>お知らせが見つかりませんでした。</p>";
      return;
    }

    document.title = item.title + " | 三重県多気郡大台町の処方せん受付 勝栄堂薬局";

    var dateEl = document.getElementById("newsDetailDate");
    var titleEl = document.getElementById("newsDetailTitle");
    var bodyEl = document.getElementById("newsDetailBody");
    var crumbEl = document.getElementById("newsDetailCrumb");
    
    if (dateEl) dateEl.textContent = formatDate(item.date);
    if (titleEl) titleEl.textContent = item.title;
    // content（リッチエディタのHTML）をそのまま流し込む
    if (bodyEl) bodyEl.innerHTML = item.content; 
    if (crumbEl) crumbEl.textContent = item.title;

    var navEl = document.getElementById("newsDetailNav");
    if (navEl) {
      var prev = items[index + 1]; // 一つ古い
      var next = items[index - 1]; // 一つ新しい
      navEl.innerHTML =
        (prev ? '<a href="news-detail.html?id=' + encodeURIComponent(prev.id) + '">&laquo; ' + esc(prev.title) + "</a>" : "<span></span>") +
        (next ? '<a href="news-detail.html?id=' + encodeURIComponent(next.id) + '">' + esc(next.title) + " &raquo;</a>" : "<span></span>");
    }
  }

  /* ---------------- お薦め商品グリッド ---------------- */
  function productCardHtml(item) {
    return (
      '<article class="product-card">' +
        '<a href="product-detail.html?id=' + encodeURIComponent(item.id) + '">' +
          '<img src="' + esc(item.image) + '" alt="' + esc(item.title) + '" loading="lazy">' +
          '<div class="product-card-body">' +
            '<div class="product-meta"><span class="tag">商品</span><span>' + esc(formatDate(item.date)) + "</span></div>" +
            "<h3>" + esc(item.title) + "</h3>" +
          "</div>" +
        "</a>" +
      "</article>"
    );
  }

  function renderProductGrid(elId, options) {
    var el = document.getElementById(elId);
    if (!el || typeof PRODUCTS_DATA === "undefined") return;
    options = options || {};
    var items = PRODUCTS_DATA.slice().sort(byDateDesc);
    if (options.limit) items = items.slice(0, options.limit);

    if (items.length === 0) {
      el.innerHTML = '<p class="news-empty">現在ご紹介できる商品はありません。</p>';
      return;
    }
    el.innerHTML = items.map(productCardHtml).join("");
  }

  /* ---------------- お薦め商品詳細 ---------------- */
  function renderProductDetail() {
    var root = document.getElementById("productDetail");
    if (!root || typeof PRODUCTS_DATA === "undefined") return;
    var items = PRODUCTS_DATA.slice().sort(byDateDesc);
    var id = qs("id");
    var item = items.find(function (p) { return p.id === id; }) || items[0];
    if (!item) {
      root.innerHTML = "<p>商品が見つかりませんでした。</p>";
      return;
    }

    document.title = item.title + " | 三重県多気郡大台町の処方せん受付 勝栄堂薬局";

    var dateEl = document.getElementById("productDetailDate");
    var titleEl = document.getElementById("productDetailTitle");
    var bodyEl = document.getElementById("productDetailBody");
    var imgEl = document.getElementById("productDetailImage");
    var crumbEl = document.getElementById("productDetailCrumb");
    if (dateEl) dateEl.textContent = formatDate(item.date);
    if (titleEl) titleEl.textContent = item.title;
    if (bodyEl) bodyEl.innerHTML = item.body;
    if (crumbEl) crumbEl.textContent = item.title;
    if (imgEl) {
      imgEl.src = item.imageFull || item.image;
      imgEl.alt = item.title;
    }

    var relatedEl = document.getElementById("productRelated");
    if (relatedEl) {
      var others = items.filter(function (p) { return p.id !== item.id; }).slice(0, 2);
      relatedEl.innerHTML = others.map(productCardHtml).join("");
    }
  }

  // 各ページ読み込み時に該当する描画関数だけを実行
  document.addEventListener("DOMContentLoaded", function () {
    // ニュースは非同期なのでそのまま呼び出す（内部でawaitしている）
    renderNewsList("homeNewsList", { limit: 4 });
    renderNewsList("newsFullList");
    renderNewsDetail();

    // 商品は今まで通り（手書きの配列から取得）
    renderProductGrid("homeProductGrid", { limit: 3 });
    renderProductGrid("blogProductGrid");
    renderProductDetail();
  });
})();