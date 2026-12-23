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
  var V = "?v=3", SC = window.SCENES || {};   /* raise v after changing a photo */
  function pose(p) { return p.pose === "top" ? "pose-top" : p.pose; }
  function alt(p) { return ' alt="' + p.name + " in " + p.colour.toLowerCase() + '"'; }
  function pic(p, big, eager) {
    return '<img src="img/' + p.id + (big ? "" : "-s") + ".webp" + V + '"' + (big ? "" : ' srcset="img/' + p.id + "-s.webp" + V + " 1x, img/" + p.id + ".webp" + V + ' 2x"') + alt(p) + (eager ? "" : ' loading="lazy"') + ">";
  }
  function scene(p, eager) { return '<img class="scene" src="img/ph-' + p.id + ".webp" + V + '" style="--at:' + SC[p.id] + '"' + alt(p) + (eager ? "" : ' loading="lazy"') + ">"; }
  function text(p) { return "<b>" + p.name + "</b><i>" + p.colour + (p.price ? ", " + p.price : "") + "</i>"; }
  function tile(p, i, big) {
    var full = SC[p.id] && (big || p.pose === "foot");
    return '<li class="tile ' + pose(p) + (big ? " big " + big : "") + (full ? " has-scene" : "") + '" data-id="' + p.id + '"><a href="' + href(p) + '"><span class="stage">' + (full ? scene(p, i < 5) : pic(p, big, i < 5)) +
      '</span><span class="say">' + text(p) + '</span></a><button class="keep" data-save="' + p.id + '" aria-pressed="' + isSaved(p.id) +
      '" aria-label="Save ' + p.name + ", " + p.colour + '">' + MARK + "</button></li>";
  }
  /* lay the rack out like magazine pages: large pieces beside groups of four, with no gaps left over */
  function pages(list) {
    var n = list.length, want = n === 3 ? 0 : n % 4 || (n >= 12 ? 4 : 0);
    var order = Object.keys(SC), bigs = list.slice().sort(function (a, b) { var x = order.indexOf(a.id), y = order.indexOf(b.id); return (x < 0 ? 99 : x) - (y < 0 ? 99 : y); }).slice(0, want);
    var small = list.filter(function (p) { return bigs.indexOf(p) < 0; });
    var beside = Math.min(bigs.length, Math.floor(small.length / 4)); if ((bigs.length - beside) % 2 && beside) beside--;
    var out = [], four = function () { small.splice(0, 4).forEach(function (p) { out.push([p, ""]); }); };
    for (var k = 0; k < beside; k++) {
      var b = bigs.shift();
      if (k % 2) { var two = small.splice(0, 2); two.forEach(function (p) { out.push([p, ""]); }); out.push([b, "right"]); small.splice(0, 2).forEach(function (p) { out.push([p, ""]); }); }
      else { out.push([b, "left"]); four(); }
      if (k === 1 && small.length > (bigs.length) * 4) four();
    }
    bigs.forEach(function (p) { out.push([p, "pair"]); }); while (small.length) four();
    return out.map(function (x, i) { return tile(x[0], i, x[1]); }).join("");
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
      return '<li><a class="stage" href="' + href(p) + '" tabindex="-1" aria-hidden="true">' + pic(p) + '</a><a href="' + href(p) + '">' + text(p) +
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
      $$(".tile img, .outfit img, .shots img").forEach(function (x) { x.style.viewTransitionName = ""; });
      $("img", a).style.viewTransitionName = "piece";
    }
  });
  addEventListener("pageshow", function (e) { if (e.persisted) $$(".tile img, .outfit img").forEach(function (x) { x.style.viewTransitionName = ""; }); });

  /* ---- home ---- */
  if ($(".name")) {
    /* any shop name fills the width of the page */
    var h = $(".name"), fit = function () {
      h.style.fontSize = "";
      if (S.name === "Vastra") return;
      var g = document.createRange(); g.selectNodeContents(h);
      h.style.fontSize = Math.min(parseFloat(getComputedStyle(h).fontSize) * innerWidth * .94 / g.getBoundingClientRect().width, innerWidth * .4) + "px";
      $(".cov").style.marginTop = parseFloat(h.style.fontSize) * -.077 + "px";   /* the photo overlaps short and long names by the same share */
    };
    fit(); document.fonts.ready.then(fit); addEventListener("resize", fit);
    $$("[data-count]").forEach(function (e) { var c = e.dataset.count; e.textContent = c ? P.filter(function (p) { return p.cat === c; }).length : P.length; });
    var occ = $(".occ"), out = $(".outfit"), band = $(".wear"), looks = window.OCCASIONS.filter(function (o) { return pick(o.pieces).length; });
    band.hidden = !looks.length;
    occ.innerHTML = looks.map(function (o, i) { return '<li><button data-i="' + i + '">' + o.name + "</button></li>"; }).join("");
    var wear = function (i) {
      var o = looks[i];
      $$("button", occ).forEach(function (b, n) { b.setAttribute("aria-pressed", n === i); });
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
    var inCat = function (c) { return P.filter(function (p) { return !c || p.cat === c; }); };
    var tabs = $$(".top nav a");
    $(".shades").innerHTML = Object.keys(SH).map(function (s) {
      return '<button class="shade" data-shade="' + s + '" title="' + s + '" aria-label="' + s + '" style="--c:' + SH[s] + '"><i></i></button>';
    }).join("");
    var draw = function () {
      var pool = inCat(st.cat), list = pool.filter(function (p) { return !st.shade || p.shade === st.shade; });
      tabs.forEach(function (b) { if (b.dataset.cat === st.cat) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
      $$(".shade").forEach(function (b) {
        var on = b.dataset.shade === st.shade;
        b.setAttribute("aria-pressed", on);
        b.disabled = !on && !pool.some(function (p) { return p.shade === b.dataset.shade; });
      });
      $("h1").textContent = st.cat ? C[st.cat].name.replace(" pants", "") : "All of it";
      $(".words").textContent = st.cat ? C[st.cat].line : "Every piece in the shop. Save what you like and ask us about it.";
      grid.className = "wall" + (list.length === 3 ? " three" : "");
      document.title = (st.cat ? C[st.cat].name : "Catalogue") + " | " + S.name;
      grid.innerHTML = pages(list);
      $(".result").textContent = list.length + (list.length === 1 ? " piece" : " pieces") + (st.shade ? " in " + st.shade.toLowerCase() : "");
      $(".empty").hidden = list.length > 0;
      grid.hidden = !list.length;
    };
    var go = function () {
      var u = new URLSearchParams();
      if (st.cat) u.set("cat", st.cat);
      if (st.shade) u.set("colour", st.shade);
      try { history.replaceState(null, "", location.pathname + (u.toString() ? "?" + u : "")); } catch (e) {}
      var jump = function () { draw(); if (scrollY > $(".crown").offsetHeight) scrollTo({ top: 0, behavior: "instant" }); };
      if (document.startViewTransition && !calm) document.startViewTransition(jump); else jump();
    };
    /* the racks in the page head switch in place here */
    $(".top nav").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); st.cat = b.dataset.cat;
      if (st.shade && !inCat(st.cat).some(function (p) { return p.shade === st.shade; })) st.shade = "";
      go();
    });
    $(".shades").addEventListener("click", function (e) {
      var b = e.target.closest("[data-shade]"); if (!b) return;
      st.shade = st.shade === b.dataset.shade ? "" : b.dataset.shade; go();
    });
    $(".empty .btn").addEventListener("click", function () { st.shade = ""; go(); });
    draw();
  }

  /* ---- one piece ---- */
  var box = $("#piece");
  if (box) {
    var p = find(new URLSearchParams(location.search).get("id"));
    if (!p) {
      box.className = "gone";
      box.innerHTML = '<h1>That piece has left the shop</h1><p>It may have sold out. There is plenty more to look at.</p><a class="btn" href="catalogue.html">See everything</a>';
      $(".goes").hidden = true;
    } else {
      document.title = p.name + ", " + p.colour + " | " + S.name;
      box.className = "piece";
      var row = function (k, v) { return "<div><dt>" + k + "</dt><dd>" + v + "</dd></div>"; };
      /* the full photo leads if there is one, then the cut-out */
      var cut = '<div class="' + pose(p) + '"><div class="stage">' + pic(p, true, true) + "</div></div>";
      var shots = !SC[p.id] ? cut : '<div class="stage">' + scene(p, true) + "</div>" + (p.pose === "foot" ? "" : cut);
      box.innerHTML = '<div class="shots">' + shots.replace("<img", '<img data-lead') + '</div><div class="info"><h1>' + p.name + "</h1>" +
        (p.price ? '<p class="price">' + p.price + "</p>" : "") + '<p class="words">' + p.note + '</p><dl class="facts">' + row("Colour", p.colour) + row("Fabric", p.fabric) + row("Fit", p.fit) + '</dl><fieldset class="sizes"><legend>Your size, if you know it</legend><div>' +
        p.sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + s + '"><span>' + s + "</span></label>"; }).join("") +
        '</div></fieldset><div class="acts"><button class="btn" id="ask">Ask on WhatsApp</button><button class="btn btn-line" data-save="' + p.id + '">Save for later</button></div>' +
        '<p class="hint">We do not sell online. Ask if your size is in, then come and try it on.</p></div>';
      $("[data-lead]").style.viewTransitionName = "piece";
      $("#ask").addEventListener("click", function () {
        var s = $("input[name=size]:checked");
        enquire("Hello " + S.name + ", is the " + line(p) + " available" + (s ? " in size " + s.value : "") + "?" + (location.protocol === "file:" ? "" : "\n" + location.href));
      });
      var mates = pick(p.with);
      $(".goes").hidden = !mates.length;
      $(".goes .wall").innerHTML = mates.map(function (m) { return tile(m, 9); }).join("");
    }
  }
  paintSaved();
})();
