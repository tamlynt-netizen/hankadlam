(function () {
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) { if (e.target.tagName === "A") nav.classList.remove("is-open"); });
  }

  /* Gallery filter pills */
  var pills = Array.prototype.slice.call(document.querySelectorAll("[data-filter]"));
  var cards = Array.prototype.slice.call(document.querySelectorAll(".paint-card"));
  pills.forEach(function (pill) {
    pill.addEventListener("click", function () {
      var f = pill.getAttribute("data-filter");
      pills.forEach(function (p) { p.setAttribute("aria-pressed", p === pill ? "true" : "false"); });
      cards.forEach(function (c) {
        var show = f === "all" || c.getAttribute("data-cat") === f;
        if (show) c.removeAttribute("hidden"); else c.setAttribute("hidden", "");
      });
    });
  });

  /* Lightbox */
  var all = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (!all.length) return;
  var box = document.createElement("div");
  box.className = "lightbox";
  box.setAttribute("hidden", "");
  box.setAttribute("role", "dialog");
  box.setAttribute("aria-modal", "true");
  box.setAttribute("aria-label", "Image viewer");
  box.innerHTML =
    '<div class="lightbox-stage"><img alt="" /><p class="lightbox-caption"></p>' +
    '<div class="lightbox-bar"><button type="button" class="lb-prev" aria-label="Previous picture">Previous</button>' +
    '<span class="count" aria-live="polite"></span>' +
    '<button type="button" class="lb-next" aria-label="Next picture">Next</button>' +
    '<button type="button" class="lb-close">Close</button></div></div>';
  document.body.appendChild(box);
  var img = box.querySelector("img");
  var caption = box.querySelector(".lightbox-caption");
  var count = box.querySelector(".count");
  var btnPrev = box.querySelector(".lb-prev");
  var btnNext = box.querySelector(".lb-next");
  var btnClose = box.querySelector(".lb-close");
  var list = [], index = 0, lastFocus = null;

  function visibleGroup(a) {
    var g = a.getAttribute("data-lightbox") || "all";
    return all.filter(function (x) {
      return (x.getAttribute("data-lightbox") || "all") === g && !x.closest("[hidden]");
    });
  }
  function show(i) {
    index = (i + list.length) % list.length;
    var a = list[index];
    img.classList.remove("lb-small");
    img.src = a.getAttribute("href");
    fitSmall();
    var title = a.getAttribute("data-title") || a.getAttribute("data-caption") || a.getAttribute("title") || "";
    var meta = a.getAttribute("data-meta") || "";
    img.alt = title || "Enlarged picture";
    caption.innerHTML = "";
    var t = document.createElement("span"); t.className = "lt"; t.textContent = title; caption.appendChild(t);
    if (meta) { var m = document.createElement("span"); m.className = "lm"; m.textContent = meta; caption.appendChild(m); }
    count.textContent = (index + 1) + " of " + list.length;
    btnPrev.hidden = btnNext.hidden = list.length < 2;
  }
  /* Small archive photographs (for example 120 x 90 thumbnails) are enlarged to a comfortable viewing size. */
  function fitSmall() {
    var done = function () {
      var w = img.naturalWidth, h = img.naturalHeight;
      img.classList.toggle("lb-small", !!w && Math.max(w, h) < 480);
    };
    if (img.complete && img.naturalWidth) done(); else img.onload = done;
  }
  function open(a) {
    lastFocus = document.activeElement;
    list = visibleGroup(a);
    show(list.indexOf(a));
    box.removeAttribute("hidden");
    btnClose.focus();
    document.body.style.overflow = "hidden";
  }
  function close() {
    box.setAttribute("hidden", "");
    img.removeAttribute("src");
    document.body.style.overflow = "";
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  all.forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); open(a); }); });
  btnClose.addEventListener("click", close);
  btnPrev.addEventListener("click", function () { show(index - 1); });
  btnNext.addEventListener("click", function () { show(index + 1); });
  box.addEventListener("click", function (e) { if (e.target === box || e.target.classList.contains("lightbox-stage")) close(); });
  document.addEventListener("keydown", function (e) {
    if (box.hasAttribute("hidden")) return;
    if (e.key === "Escape") close();
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });
})();
