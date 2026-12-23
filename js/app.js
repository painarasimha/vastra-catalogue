(function () {
  "use strict";
  var S = window.STORE, P = window.PIECES, C = window.CATEGORIES, SH = window.SHADES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var find = function (id) { return P.find(function (p) { return p.id === id; }); };
  var pick = function (ids) { return (ids || []).map(find).filter(Boolean); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-4-5 4z"/></svg>';
  var href = function (p) { return "piece.html?id=" + p.id; };

  /* ---- saved pieces, kept on this device ---- */
  var KEY = "vastra-saved", saved = [];
  try { saved = (JSON.parse(localStorage.getItem(KEY)) || []).filter(find); } catch (e) { saved = []; }
  function isSaved(id) { return saved.indexOf(id) > -1; }
  function toggle(id) {
    saved = isSaved(id) ? saved.filter(function (x) { return x !== id; }) : saved.concat(id);
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    paintSaved(true);
  }
  function paintSaved(bump) {
    var c = $(".count");
    c.textContent = saved.length;
    if (bump) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    $$("[data-save]").forEach(function (b) {
      var on = isSaved(b.dataset.save);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("btn")) b.textContent = on ? "Saved" : "Save for later";
    });
    drawList();
  }

  /* ---- markup ---- */
  function pic(p, sizes, eager) {
    return '<img src="img/' + p.id + '-s.webp" srcset="img/' + p.id + '-s.webp 560w, img/' + p.id + '.webp 1100w" sizes="' + sizes +
      '" width="560" height="700" alt="' + p.name + " in " + p.colour.toLowerCase() + '"' + (eager ? "" : ' loading="lazy"') + ">";
  }
  function text(p) {
    return '<span class="card-text"><span class="card-name sew">' + p.name + '</span><span class="card-meta">' + p.colour + ", " +
      p.fabric.toLowerCase() + "</span>" + (p.price ? '<span class="card-meta">' + p.price + "</span>" : "") + "</span>";
  }
  function card(p, i, sizes) {
    return '<li class="card" data-id="' + p.id + '"><a href="' + href(p) + '"><span class="card-img">' + pic(p, sizes || "(max-width:820px) 50vw, 25vw", i < 4) +
      "</span>" + text(p) + '</a><button class="save" data-save="' + p.id + '" aria-pressed="' + isSaved(p.id) +
      '" aria-label="Save ' + p.name + ", " + p.colour + '">' + MARK + "</button></li>";
  }

  /* ---- enquiries ---- */
  function enquire(msg) {
    if (S.whatsapp) { window.open("https://wa.me/" + S.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(msg), "_blank", "noopener"); return; }
    var done = function () { toast("Message copied. WhatsApp will open here once the shop adds its number."); };
    var fail = function () { toast("The shop has not added its WhatsApp number yet."); };
    if (navigator.clipboard) navigator.clipboard.writeText(msg).then(done, fail); else fail();
  }
  function line(p) { return p.name + " (" + p.colour + ")"; }
  var timer;
  function toast(m) {
    var t = $(".toast"), host = $(".drawer").open ? $(".drawer") : document.body;
    host.appendChild(t); t.hidden = false; t.textContent = m;
    clearTimeout(timer); timer = setTimeout(function () { t.hidden = true; }, 5000);
  }

  /* ---- shared chrome ---- */
  document.body.insertAdjacentHTML("beforeend",
    '<dialog class="drawer" aria-labelledby="dt"><header><h2 id="dt">Your saved pieces</h2><button data-close>Close</button></header>' +
    '<p class="none">Nothing here yet. Tap the ribbon on any piece to keep it for later.</p><ul></ul>' +
    '<footer><button class="btn btn-main" data-send>Send this list to the shop</button></footer></dialog><p class="toast" role="status" hidden></p>');
  var drawer = $(".drawer");
  function drawList() {
    $("ul", drawer).innerHTML = saved.map(function (id) {
      var p = find(id);
      return '<li><a href="' + href(p) + '" tabindex="-1" aria-hidden="true">' + pic(p, "76px") + '</a><a href="' + href(p) + '">' + text(p) +
        '</a><button data-drop="' + id + '" aria-label="Remove ' + line(p) + '">Remove</button></li>';
    }).join("");
    $(".none", drawer).hidden = saved.length > 0;
    $("ul", drawer).hidden = $("footer", drawer).hidden = !saved.length;
  }
  $$("[data-fact]").forEach(function (el) {
    var v = S[el.dataset.fact];
    if (!v) { el.className = "todo"; el.textContent = "To be added"; return; }
    el.textContent = v;
    var link = el.dataset.fact === "phone" ? "tel:" + v.replace(/[^\d+]/g, "") : el.dataset.fact === "address" ? S.mapLink : "";
    if (link) { var a = document.createElement("a"); a.href = link; a.className = "sew"; a.textContent = v; el.replaceChildren(a); }
  });
  $$("[data-name]").forEach(function (el) { el.textContent = S.name; });
  $$("[data-sample]").forEach(function (el) { el.hidden = !S.sampleNotice; });
  document.title = document.title.replace("Vastra", S.name);

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-save],[data-drop],[data-open],[data-close],[data-send],[data-ask]");
    if (e.target === drawer) return drawer.close();
    if (t) {
      if (t.dataset.save) toggle(t.dataset.save);
      else if (t.dataset.drop) { toggle(t.dataset.drop); $("[data-close]").focus(); }
      else if ("open" in t.dataset) drawer.showModal();
      else if ("close" in t.dataset) drawer.close();
      else if ("send" in t.dataset) enquire("Hello " + S.name + ", are these available?\n" + saved.map(function (id) { return "- " + line(find(id)); }).join("\n"));
      else enquire("Hello " + S.name + ", I have a question about your clothes.");
      return;
    }
    /* carry the photo across to the product page */
    var a = e.target.closest(".card a, .outfit a");
    if (a && !calm && !e.metaKey && !e.ctrlKey) {
      $$(".card-img, .piece-img").forEach(function (x) { x.style.viewTransitionName = ""; });
      var im = $(".card-img", a); if (im) im.style.viewTransitionName = "piece";
    }
  });
  addEventListener("pageshow", function (e) { if (e.persisted) $$(".card-img").forEach(function (x) { x.style.viewTransitionName = ""; }); });

  /* ---- home ---- */
  if ($(".rail")) {
    $(".rail").innerHTML = pick(window.RAIL).map(function (p) { return card(p, 9, "(max-width:820px) 62vw, 22vw"); }).join("");
    var occ = $(".occ"), out = $(".outfit"), looks = window.OCCASIONS.filter(function (o) { return pick(o.pieces).length; });
    $(".wear").hidden = !looks.length;
    occ.innerHTML = looks.map(function (o, i) { return '<li><button class="sew" data-i="' + i + '" aria-pressed="' + !i + '">' + o.name + "</button></li>"; }).join("");
    var wear = function (i) {
      var o = looks[i];
      $$("button", occ).forEach(function (b, n) { b.setAttribute("aria-pressed", n === i); });
      $(".occ-line").textContent = o.line;
      out.innerHTML = pick(o.pieces).map(function (p) { return '<li><a href="' + href(p) + '"><span class="card-img">' + pic(p, "(max-width:1100px) 33vw, 22vw") + "</span>" + text(p) + "</a></li>"; }).join("");
    };
    occ.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) wear(+b.dataset.i); });
    if (looks.length) wear(0);
  }

  /* ---- catalogue ---- */
  var grid = $(".grid");
  if (grid) {
    var q = new URLSearchParams(location.search);
    var st = { cat: C[q.get("cat")] ? q.get("cat") : "", shade: SH[q.get("colour")] ? q.get("colour") : "" };
    var inCat = function (c) { return P.filter(function (p) { return !c || p.cat === c; }); };
    $(".tabs").innerHTML = [""].concat(Object.keys(C)).map(function (c) {
      return '<button class="sew" data-cat="' + c + '">' + (c ? C[c].name : "Everything") + "<span>" + inCat(c).length + "</span></button>";
    }).join("");
    $(".shades").innerHTML = "<span>Colour</span>" + Object.keys(SH).map(function (s) {
      return '<button class="shade" data-shade="' + s + '" title="' + s + '" aria-label="' + s + '" style="--c:' + SH[s] + '"><i></i></button>';
    }).join("");
    var draw = function () {
      var pool = inCat(st.cat), list = pool.filter(function (p) { return !st.shade || p.shade === st.shade; });
      $$(".tabs button").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.cat === st.cat); });
      $$(".shade").forEach(function (b) {
        var on = b.dataset.shade === st.shade;
        b.setAttribute("aria-pressed", on);
        b.disabled = !on && !pool.some(function (p) { return p.shade === b.dataset.shade; });
      });
      $("h1").textContent = st.cat ? C[st.cat].name : "Everything on the racks";
      $(".cat-top p").textContent = st.cat ? C[st.cat].line : "Pick a rack or a colour. Save what you like and ask us about it.";
      document.title = (st.cat ? C[st.cat].name : "Catalogue") + " | " + S.name;
      grid.innerHTML = list.map(function (p, i) { return card(p, i); }).join("");
      $(".result span").textContent = list.length + (list.length === 1 ? " piece" : " pieces") + (st.shade ? " in " + st.shade.toLowerCase() : "");
      $(".clear").hidden = !st.shade;
      $(".empty").hidden = list.length > 0;
      grid.hidden = !list.length;
    };
    var go = function () {
      var u = new URLSearchParams();
      if (st.cat) u.set("cat", st.cat);
      if (st.shade) u.set("colour", st.shade);
      try { history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); } catch (e) {}
      var top = $(".bar").offsetTop - $(".head").offsetHeight, start = $(".cat-top").offsetTop + $(".cat-top").offsetHeight - $(".head").offsetHeight;
      var jump = function () { draw(); if (top > start) scrollTo({ top: start, behavior: "instant" }); };
      if (document.startViewTransition && !calm) document.startViewTransition(jump); else jump();
    };
    $(".bar").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if ("cat" in b.dataset) { st.cat = b.dataset.cat; if (st.shade && !inCat(st.cat).some(function (p) { return p.shade === st.shade; })) st.shade = ""; b.scrollIntoView({ block: "nearest", inline: "center" }); }
      else st.shade = st.shade === b.dataset.shade ? "" : b.dataset.shade;
      go();
    });
    $$(".clear, .empty .btn").forEach(function (b) { b.addEventListener("click", function () { st.shade = ""; go(); }); });
    draw();
    var act = $('.tabs [aria-pressed=true]'), tabs = $(".tabs");
    tabs.scrollLeft = act.offsetLeft - tabs.clientWidth / 2 + act.offsetWidth / 2;
  }

  /* ---- one piece ---- */
  var box = $("#piece");
  if (box) {
    var p = find(new URLSearchParams(location.search).get("id"));
    if (!p) {
      box.innerHTML = '<div class="empty"><h1>That piece has left the shop</h1><p class="piece-note">It may have sold out. There is plenty more to look at.</p><a class="btn btn-main" href="catalogue.html">See the catalogue</a></div>';
      $(".goes").hidden = true;
    } else {
      document.title = p.name + ", " + p.colour + " | " + S.name;
      var facts = [["Colour", p.colour], ["Fabric", p.fabric], ["Fit", p.fit]].map(function (f) { return "<div><dt>" + f[0] + "</dt><dd>" + f[1] + "</dd></div>"; }).join("");
      box.innerHTML = '<a class="back" href="catalogue.html?cat=' + p.cat + '"><span class="sew">All ' + C[p.cat].name.toLowerCase() + '</span></a><div class="piece"><figure class="piece-img" style="view-transition-name:piece">' +
        pic(p, "(max-width:820px) 100vw, 50vw", true) + "</figure><div><h1>" + p.name + "</h1>" + (p.price ? '<p class="piece-price">' + p.price + "</p>" : "") +
        '<p class="piece-note">' + p.note + '</p><dl class="facts">' + facts + '</dl><fieldset class="sizes"><legend>Your size, if you know it</legend><div>' +
        p.sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + s + '"><span>' + s + "</span></label>"; }).join("") +
        '</div></fieldset><div class="acts"><button class="btn btn-main" id="ask">Ask about this on WhatsApp</button><button class="btn btn-line" data-save="' + p.id + '">Save for later</button></div>' +
        '<p class="hint">We do not sell online. Ask us if your size is in, then come and try it on.</p></div></div>';
      $("#ask").addEventListener("click", function () {
        var s = $("input[name=size]:checked");
        enquire("Hello " + S.name + ", is the " + line(p) + " available" + (s ? " in size " + s.value : "") + "?" + (location.protocol === "file:" ? "" : "\n" + location.href));
      });
      var mates = pick(p.with);
      $(".goes").hidden = !mates.length;
      $(".trio").innerHTML = mates.map(function (m) { return card(m, 9, "(max-width:820px) 58vw, 30vw"); }).join("");
    }
  }
  paintSaved();
})();
