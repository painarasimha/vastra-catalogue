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
    var c = $(".saved");
    c.hidden = !saved.length;
    $("span", c).textContent = saved.length + " saved";
    if (bump) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    $$("[data-save]").forEach(function (b) {
      var on = isSaved(b.dataset.save);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("btn")) b.textContent = on ? "Saved" : "Save for later";
    });
    drawList();
  }

  /* ---- markup ---- */
  function pose(p) { return p.pose === "top" ? "pose-top" : p.pose; }
  function pic(p, big, eager) {
    return '<img src="img/' + p.id + (big ? "" : "-s") + '.webp?v=2"' + (big ? "" : ' srcset="img/' + p.id + '-s.webp?v=2 1x, img/' + p.id + '.webp?v=2 2x"') +
      ' alt="' + p.name + " in " + p.colour.toLowerCase() + '"' + (eager ? "" : ' loading="lazy"') + ">";
  }
  function text(p) { return "<b>" + p.name + "</b><i>" + p.colour + (p.price ? ", " + p.price : "") + "</i>"; }
  function tile(p, i, big, paper) {
    return '<li class="tile ' + (paper || p.paper) + " " + pose(p) + (big ? " big" : "") + '" data-id="' + p.id + '"><a href="' + href(p) + '"><span class="stage">' + pic(p, big, i < 4) +
      '</span><span class="say">' + text(p) + '</span></a><button class="keep" data-save="' + p.id + '" aria-pressed="' + isSaved(p.id) +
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
  document.body.insertAdjacentHTML("beforeend", '<button class="btn saved" data-open aria-haspopup="dialog" hidden>' + MARK + "<span></span></button>" +
    '<dialog class="drawer" aria-labelledby="dt"><header><h2 id="dt">Your picks</h2><button data-close>Close</button></header>' +
    '<p class="none">Nothing here yet. Tap the ribbon on any piece to keep it.</p><ul></ul>' +
    '<footer><button class="btn btn-main" data-send>Send this list to the shop</button></footer></dialog><p class="toast" role="status" hidden></p>');
  var drawer = $(".drawer");
  function drawList() {
    $("ul", drawer).innerHTML = saved.map(function (id) {
      var p = find(id);
      return '<li><a class="stage ' + p.paper + '" href="' + href(p) + '" tabindex="-1" aria-hidden="true">' + pic(p) + '</a><a href="' + href(p) + '">' + text(p) +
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
    if (link) { var a = document.createElement("a"); a.href = link; a.className = "line"; a.textContent = v; el.replaceChildren(a); }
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
    var a = e.target.closest(".tile a, .outfit a");
    if (a && !calm && !e.metaKey && !e.ctrlKey) {
      $$(".tile img, .outfit img, .piece .stage img").forEach(function (x) { x.style.viewTransitionName = ""; });
      $("img", a).style.viewTransitionName = "piece";
    }
  });
  addEventListener("pageshow", function (e) { if (e.persisted) $$(".tile img, .outfit img").forEach(function (x) { x.style.viewTransitionName = ""; }); });

  /* ---- home ---- */
  if ($(".rolls")) {
    /* any shop name fills the width of the paper */
    var fit = function () {
      var h = $(".rolls h1"); h.style.fontSize = "";
      if (S.name === "Vastra") return;
      var g = document.createRange(); g.selectNodeContents(h);
      var size = parseFloat(getComputedStyle(h).fontSize), w = g.getBoundingClientRect().width;
      h.style.fontSize = Math.min(size * innerWidth * .97 / w, innerWidth * .34, innerHeight * .58) + "px";
    };
    fit(); document.fonts.ready.then(fit); addEventListener("resize", fit);
    $("#all").textContent = "See all " + window.PIECES.length + " pieces";
    $("#wall").innerHTML = pick(window.WALL).map(function (p, i) { return tile(p, 9, i === 0 || i === 5); }).join("");
    var occ = $(".occ"), out = $(".outfit"), band = $(".wear"), looks = window.OCCASIONS.filter(function (o) { return pick(o.pieces).length; });
    band.hidden = !looks.length;
    occ.innerHTML = looks.map(function (o, i) { return '<li><button data-i="' + i + '">' + o.name + "</button></li>"; }).join("");
    var wear = function (i) {
      var o = looks[i];
      $$("button", occ).forEach(function (b, n) { b.setAttribute("aria-pressed", n === i); });
      band.className = "wear " + o.paper;
      $(".occ-line").textContent = o.line;
      out.innerHTML = pick(o.pieces).map(function (p) { return '<li class="' + pose(p) + '"><a href="' + href(p) + '" aria-label="' + p.name + ", " + p.colour + '">' + pic(p, true) + "</a></li>"; }).join("");
    };
    occ.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) wear(+b.dataset.i); });
    if (looks.length) wear(0);
  }

  /* ---- catalogue ---- */
  var grid = $("#racks");
  if (grid) {
    var q = new URLSearchParams(location.search);
    var st = { cat: C[q.get("cat")] ? q.get("cat") : "", shade: SH[q.get("colour")] ? q.get("colour") : "" };
    var STAR = { "": "j-indigo", jeans: "j-mid", shirts: "s-navy", polos: "p-black", linen: "l-sand", formals: "f-navy" };
    var inCat = function (c) { return P.filter(function (p) { return !c || p.cat === c; }); };
    $(".tabs").innerHTML = [""].concat(Object.keys(C)).map(function (c) {
      return '<button class="' + (c ? C[c].paper : "") + '" data-cat="' + c + '">' + (c ? C[c].name : "Everything") + "<span>" + inCat(c).length + "</span></button>";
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
      var top = $(".crown"), star = pool[0] && pool.find(function (p) { return p.id === STAR[st.cat]; }) || pool[0], word = st.cat ? C[st.cat].name.replace(" pants", "") : "All of it";
      top.className = "crown " + (st.cat ? C[st.cat].paper : "tomato") + (word.length > 6 ? " long" : "");
      $("h1").textContent = word;
      $("img", top).src = "img/" + star.id + ".webp?v=2";
      $("img", top).className = star.pose === "foot" ? "foot-pose" : "";
      grid.className = "wall " + (st.cat ? C[st.cat].paper : "") + (list.length % 4 && (list.length % 3 === 0 || list.length === 5) ? " three" : "");
      $(".sift p").textContent = st.cat ? C[st.cat].line : "Every piece in the shop. Save what you like and ask us about it.";
      document.title = (st.cat ? C[st.cat].name : "Catalogue") + " | " + S.name;
      grid.innerHTML = list.map(function (p, i) { return tile(p, i, false, st.cat && C[st.cat].paper); }).join("");
      $(".result").textContent = list.length + (list.length === 1 ? " piece" : " pieces") + (st.shade ? " in " + st.shade.toLowerCase() : "");
      $(".empty").hidden = list.length > 0;
      grid.hidden = !list.length;
    };
    var go = function () {
      var u = new URLSearchParams();
      if (st.cat) u.set("cat", st.cat);
      if (st.shade) u.set("colour", st.shade);
      try { history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); } catch (e) {}
      var top = scrollY, start = $(".crown").offsetHeight;
      var jump = function () { draw(); if (top > start) scrollTo({ top: start, behavior: "instant" }); };
      if (document.startViewTransition && !calm) document.startViewTransition(jump); else jump();
    };
    $(".cat").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat], [data-shade]"); if (!b) return;
      if ("cat" in b.dataset) { st.cat = b.dataset.cat; if (st.shade && !inCat(st.cat).some(function (p) { return p.shade === st.shade; })) st.shade = ""; b.scrollIntoView({ block: "nearest", inline: "center" }); }
      else st.shade = st.shade === b.dataset.shade ? "" : b.dataset.shade;
      go();
    });
    $(".empty .btn").addEventListener("click", function () { st.shade = ""; go(); });
    draw();
    var act = $('.tabs [aria-pressed=true]'), tabs = $(".tabs");
    tabs.scrollLeft = act.offsetLeft - tabs.clientWidth / 2 + act.offsetWidth / 2;
  }

  /* ---- one piece ---- */
  var box = $("#piece");
  if (box) {
    var p = find(new URLSearchParams(location.search).get("id"));
    if (!p) {
      box.className = "gone marigold";
      box.innerHTML = '<h1>That piece has left the shop</h1><p>It may have sold out. There is plenty more to look at.</p><a class="btn" href="catalogue.html">See everything</a>';
      $(".goes").hidden = true;
    } else {
      document.title = p.name + ", " + p.colour + " | " + S.name;
      box.className = "piece " + p.paper; box.dataset.id = p.id;
      box.innerHTML = '<div class="stage ' + pose(p) + '">' + pic(p, true, true).replace("<img", '<img style="view-transition-name:piece"') + '</div><div class="info"><h1>' + p.name + "</h1>" +
        (p.price ? '<p class="price">' + p.price + "</p>" : "") + '<p class="words">' + p.note + '</p><p class="spec">' + p.colour + ". " + p.fabric + ". " + p.fit + ' fit.</p><fieldset class="sizes"><legend>Your size, if you know it</legend><div>' +
        p.sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + s + '"><span>' + s + "</span></label>"; }).join("") +
        '</div></fieldset><div class="acts"><button class="btn" id="ask">Ask on WhatsApp</button><button class="btn btn-line" data-save="' + p.id + '">Save for later</button></div>' +
        '<p class="hint">We do not sell online. Ask if your size is in, then come and try it on.</p></div>';
      $("#ask").addEventListener("click", function () {
        var s = $("input[name=size]:checked");
        enquire("Hello " + S.name + ", is the " + line(p) + " available" + (s ? " in size " + s.value : "") + "?" + (location.protocol === "file:" ? "" : "\n" + location.href));
      });
      var mates = pick(p.with);
      $(".goes").hidden = !mates.length;
      var last = p.paper;
      $(".goes .wall").innerHTML = mates.map(function (m) { 
        /* no two neighbours share a colour */
        var c = m.paper === last ? ["marigold", "sky", "pink"].find(function (x) { return x !== last && x !== p.paper; }) : m.paper;
        last = c;
        return tile(m, 9, false, c); }).join("");
    }
  }
  paintSaved();
})();
