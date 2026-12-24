(function () {
  "use strict";
  var S = window.STORE, P = window.PIECES, C = window.CATEGORIES, SH = window.SHADES;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var find = function (id) { return P.find(function (p) { return p.id === id; }); };
  var pick = function (ids) { return (ids || []).map(find).filter(Boolean); };
  var calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var MARK = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2.5h10v15l-5-4-5 4z"/></svg>';
  var inRack = function (p, c) { return p.cat === c || (p.also || []).indexOf(c) > -1; };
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
  function saveAll(ids) {
    ids.forEach(function (id) { if (!isSaved(id)) saved.push(id); });
    try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {}
    paintSaved(true);
  }
  function paintSaved(bump) {
    var c = $(".saved");
    $("span", c).textContent = saved.length || "";
    c.setAttribute("aria-label", saved.length ? saved.length + " saved, open your picks" : "Saved, nothing yet");
    c.classList.toggle("has", saved.length > 0);
    if (bump) { c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
    $$("[data-save]").forEach(function (b) {
      var on = isSaved(b.dataset.save);
      b.setAttribute("aria-pressed", on);
      if (b.classList.contains("btn")) b.textContent = on ? "Saved" : "Save";
    });
    $$("[data-all]").forEach(function (b) {
      var on = b.dataset.all.split(",").every(isSaved);
      b.setAttribute("aria-disabled", on); b.textContent = on ? "All saved" : b.dataset.say;
    });
    drawList();
  }

  /* the size someone picks is remembered, separately for waists, shirts, jackets and collars */
  var SKEY = "vastra-sizes", sizes = {};
  try { sizes = JSON.parse(localStorage.getItem(SKEY)) || {}; } catch (e) {}
  function mySize(p) { var s = sizes[p.sizes.join("/")]; return p.sizes.indexOf(s) > -1 ? s : ""; }
  function setSize(p, s) {
    sizes[p.sizes.join("/")] = s;
    try { localStorage.setItem(SKEY, JSON.stringify(sizes)); } catch (e) {}
    drawList();
  }

  /* ---- links to send to other people ---- */
  var web = /^http/.test(location.protocol), here = location.href.replace(/[?#].*$/, "").replace(/[^\/]*$/, "");
  /* pages in p/ carry a photo preview for WhatsApp; tools/make-pages.mjs makes them */
  function linkTo(p) { return !web ? "" : here + ((window.SHARED || []).indexOf(p.id) > -1 ? "p/" + p.id + ".html" : href(p)); }
  function linkPicks(ids) { return !web ? "" : here + "catalogue.html?picks=" + ids.join(","); }
  function share(title, url) {
    if (!url) return toast("Links can be shared once the site is online.");
    if (navigator.share && matchMedia("(pointer: coarse)").matches) return navigator.share({ title: title, url: url }).catch(function () {});
    var no = function () { toast("Copy this link: " + url); };
    if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () { toast("Link copied. Paste it anywhere."); }, no); else no();
  }

  /* ---- markup ---- */
  var V = "?v=6", SC = window.SCENES || {};   /* raise v after changing a photo */
  function pose(p) { return p.pose === "top" ? "pose-top" : p.pose; }
  function alt(p) { return ' alt="' + p.name + " in " + p.colour.toLowerCase() + '"'; }
  /* how: "" small tile, "big" large, "tiny" thumbnail. Widths here stand for heights: the two copies are 1400 and 640 tall */
  var TALL = { "": "(max-width: 1000px) 52vw, 27vw", big: "(max-width: 1000px) 104vw, 60vw", tiny: "110px" };
  function pic(p, how, eager) {
    var lazy = eager ? "" : ' loading="lazy"';
    if (p.photo) return '<img class="scene" src="img/' + p.photo + V + '"' + (p.at ? ' style="--at:' + p.at + '"' : "") + alt(p) + lazy + ">";
    var u = "img/" + p.id;
    return '<img src="' + u + ".webp" + V + '" srcset="' + u + "-s.webp" + V + " 640w, " + u + ".webp" + V + ' 1400w" sizes="' + TALL[how || ""] + '"' + alt(p) + lazy + ">";
  }
  function scene(p, eager, wide) {
    var u = "img/ph-" + p.id;
    return '<img class="scene" src="' + u + ".webp" + V + '" srcset="' + u + "-m.webp" + V + " 800w, " + u + ".webp" + V + ' 1500w" sizes="' + (wide || "(max-width: 1000px) 92vw, 48vw") + '" style="--at:' + SC[p.id] + '"' + alt(p) + (eager ? "" : ' loading="lazy"') + ">";
  }
  /* a missing small copy falls back to the full photo, and a missing photo to a plain panel */
  document.addEventListener("error", function (e) {
    var t = e.target; if (t.tagName !== "IMG") return;
    if (t.hasAttribute("srcset")) { t.removeAttribute("srcset"); t.src = t.getAttribute("src"); return; }
    t.hidden = true;
    var box = t.closest(".stage"); if (box && !$(".nophoto", box)) box.insertAdjacentHTML("beforeend", '<span class="nophoto">Photo to come</span>');
  }, true);
  function text(p) { return "<b>" + p.name + "</b><i>" + p.colour + (p.price ? ", " + p.price : "") + "</i>"; }
  function tile(p, i, big) {
    var full = !p.photo && SC[p.id] && (big || p.pose === "foot");
    return '<li class="tile ' + pose(p) + (big ? " big " + big : "") + (full ? " has-scene" : "") + '" data-id="' + p.id + '"><a href="' + href(p) + '"><span class="stage">' + (full ? scene(p, i < 5, big ? "" : "(max-width: 1000px) 46vw, 24vw") : pic(p, big ? "big" : "", i < 5)) +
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
    var done = function () { toast("Message copied, ready to paste."); };
    var fail = function () { toast("Your browser would not copy that. Please try again."); };
    if (navigator.clipboard) navigator.clipboard.writeText(msg).then(done, fail); else fail();
  }
  function line(p) { return p.name + " (" + p.colour + ")"; }
  var timer;
  function toast(m) {
    var t = $(".toast"), host = $("dialog[open]") || document.body;
    host.appendChild(t); t.hidden = false; t.textContent = m;
    clearTimeout(timer); timer = setTimeout(function () { t.hidden = true; }, 5000);
  }

  /* ---- shared chrome ---- */
  document.body.insertAdjacentHTML("beforeend",
    '<dialog class="drawer" aria-labelledby="dt"><header><h2 id="dt">Your picks</h2><button data-close>Close</button></header>' +
    '<div class="none"><p>Nothing here yet. Tap the ribbon on any piece to keep it, then send the whole list to the shop.</p><a class="btn" href="catalogue.html">See every piece</a></div><ul></ul>' +
    '<footer><button class="btn" data-send>' + (S.whatsapp ? "Ask the shop about these" : "Copy this list as a message") + '</button><button class="btn btn-line" data-share-picks>Share this list</button></footer></dialog>' +
    '<dialog class="look" aria-label="Photo, close up"><div class="pane" tabindex="0"><img alt=""></div><div class="bar"><button data-zoom-in>Zoom in</button><button data-close>Close</button></div></dialog>' +
    '<p class="toast" role="status" hidden></p>');
  var drawer = $(".drawer");
  function drawList() {
    $("ul", drawer).innerHTML = saved.map(function (id) {
      var p = find(id), z = mySize(p);
      return '<li><a class="stage" href="' + href(p) + '" tabindex="-1" aria-hidden="true">' + pic(p, "tiny") + '</a><a href="' + href(p) + '">' + text(p) + "<i class=\"more\">" + p.fabric + ", " + p.fit.toLowerCase() + (z ? ", size " + z : "") + "</i>" +
        '</a><button data-drop="' + id + '" aria-label="Remove ' + line(p) + '">Remove</button></li>';
    }).join("");
    $(".none", drawer).hidden = saved.length > 0;
    $("ul", drawer).hidden = $("footer", drawer).hidden = !saved.length;
  }
  $$("[data-fact]").forEach(function (el) {
    var v = S[el.dataset.fact];
    if (!v) { el.parentNode.hidden = true; return; }
    el.textContent = v;
    var link = el.dataset.fact === "phone" ? "tel:" + v.replace(/[^\d+]/g, "") : el.dataset.fact === "address" ? S.mapLink : "";
    if (link) { var a = document.createElement("a"); a.href = link; a.className = "line"; a.textContent = v; el.replaceChildren(a); }
  });
  $$(".top nav [data-cat]").forEach(function (a) { var c = a.dataset.cat; a.hidden = c && !P.some(function (p) { return inRack(p, c); }); });
  $$("[data-name]").forEach(function (el) { el.textContent = S.name; });
  $$("[data-ask]").forEach(function (el) { el.hidden = !S.whatsapp; });
  $$(".soon").forEach(function (el) { el.hidden = !!(S.address || S.hours || S.phone); });
  document.documentElement.style.setProperty("--len", S.name.length);
  document.documentElement.classList.toggle("long-name", S.name.length > 22);
  $$("[data-sample]").forEach(function (el) { el.hidden = !S.sampleNotice; });

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-save],[data-drop],[data-open],[data-close],[data-send],[data-ask],[data-all],[data-share-picks]");
    if (e.target.tagName === "DIALOG") return e.target.close();
    if (t) {
      if (t.getAttribute("aria-disabled") === "true") return;
      if (t.dataset.save) toggle(t.dataset.save);
      else if (t.dataset.drop) { toggle(t.dataset.drop); $("[data-close]", drawer).focus(); }
      else if (t.dataset.all) saveAll(t.dataset.all.split(","));
      else if ("sharePicks" in t.dataset) share("My picks at " + S.name, linkPicks(saved));
      else if ("open" in t.dataset) drawer.showModal();
      else if ("close" in t.dataset) t.closest("dialog").close();
      else if ("send" in t.dataset) enquire("Hello " + S.name + ", are these available?\n" + saved.map(function (id) { var p = find(id), z = mySize(p); return "- " + line(p) + (z ? ", size " + z : ""); }).join("\n") + (web ? "\n" + linkPicks(saved) : ""));
      else enquire("Hello " + S.name + ", I have a question about your clothes.");
      return;
    }
    /* carry the photo across to the product page */
    var a = e.target.closest(".tile a, .outfit a");
    if (a && !calm && !e.metaKey && !e.ctrlKey) {
      $$(".tile img, .outfit img, .shots img, .turn img").forEach(function (x) { x.style.viewTransitionName = ""; });
      $("img", a).style.viewTransitionName = "piece";
    }
  });
  addEventListener("pageshow", function (e) { if (e.persisted) $$(".tile img, .outfit img").forEach(function (x) { x.style.viewTransitionName = ""; }); });

  /* ---- home ---- */
  if ($(".name")) {
    /* any shop name fills the width of the page; on phones a long one takes two lines */
    document.title = S.name + document.title.slice(document.title.indexOf(" |"));
    var h = $(".name"), fit = function () {
      var page = document.documentElement.clientWidth, phone = page <= 760, edge = parseFloat(getComputedStyle($(".cov")).paddingLeft);
      var most = page * (phone ? .34 : .31), words = S.name.trim().split(/\s+/);
      var size = function (lines) {
        h.replaceChildren.apply(h, lines.map(function (l) { var e = document.createElement("span"); e.textContent = l; return e; }));
        h.style.fontSize = "100px";
        /* the tight letter spacing hides 5.5% of the last letter from the measurement */
        var wide = Math.max.apply(null, $$("span", h).map(function (e) { return e.getBoundingClientRect().width + 5.5; }));
        return Math.min(most, 100 * (page - edge * 2) / wide);
      };
      var best = size([S.name]), lines = [S.name];
      if (phone && best < page * .24) for (var i = 1; i < words.length; i++) {
        var pair = [words.slice(0, i).join(" "), words.slice(i).join(" ")], z = size(pair);
        if (z > best * 1.15) { best = z; lines = pair; }
      }
      size(lines); h.style.fontSize = best + "px"; h.classList.toggle("two", lines.length > 1);
      $(".cov").style.marginTop = best * -.077 + "px";   /* the photo overlaps every name by the same share */
    };
    fit(); document.fonts.ready.then(fit); addEventListener("resize", fit);
    $$("[data-count]").forEach(function (e) { var c = e.dataset.count; e.textContent = c ? P.filter(function (p) { return inRack(p, c); }).length : P.length; });
    /* keep the home page whole if a featured piece is taken out of the shop */
    var first = function (c) { return P.filter(function (p) { return inRack(p, c); }); };
    var swapIn = function (img, p) {
      var door = img.closest("[data-door]"), whole = p.photo || (SC[p.id] && !door);
      img.removeAttribute("srcset"); img.src = "img/" + (p.photo || (whole ? "ph-" : "") + p.id + ".webp") + V;
      if (img.alt) img.alt = p.name + " in " + p.colour.toLowerCase();
      if (p.photo) img.classList.add("scene");
      if (!whole && !door) img.classList.add("cutout");
    };
    var cover = $("[data-cover]");
    if (!find(cover.dataset.cover)) {
      var star = pick(Object.keys(SC))[0] || P[0];
      swapIn($("img", cover), star); $("a", cover).href = href(star);
      $(".line-1").textContent = star.name; $(".line-2").textContent = star.note;
    }
    $$("[data-door], [data-rack]").forEach(function (el) {
      var c = el.dataset.door || el.dataset.rack, own = first(c), used = [];
      if (!own.length) { el.hidden = true; return; }
      $$("[data-piece]", el).forEach(function (x) {
        if (find(x.dataset.piece)) { used.push(x.dataset.piece); return; }
        var p = own.find(function (o) { return used.indexOf(o.id) < 0; }) || own[0]; used.push(p.id);
        swapIn(x.tagName === "IMG" ? x : $("img", x), p); if (x.tagName === "A") x.href = href(p);
      });
    });
    /* the small name in the page head appears once the big one has scrolled away */
    new IntersectionObserver(function (e) { document.body.classList.toggle("past", !e[0].isIntersecting && e[0].boundingClientRect.top < 0); }, { rootMargin: "-64px 0px 0px" }).observe(h);

    /* outfits: start from an occasion, then step through the choices for each part */
    var occ = $(".occ"), out = $(".outfit"), worn = $(".worn"), band = $(".wear"), now = [];
    var looks = window.OCCASIONS.map(function (o) {
      return { name: o.name, line: o.line, parts: o.pieces.map(function (x) { return pick([].concat(x)); }).filter(function (x) { return x.length; }).slice(0, 3) };
    }).filter(function (o) { return o.parts.length > 1; });
    band.hidden = !looks.length;
    occ.innerHTML = looks.map(function (o, i) { return '<li><button data-i="' + i + '">' + o.name + "</button></li>"; }).join("");
    var garment = function (p) { return '<a href="' + href(p) + '" aria-label="' + p.name + ", " + p.colour + '">' + pic(p, "big") + "</a>"; };
    var kind = function (p) { return (p.photo ? "photo" : pose(p)); };
    var paintWorn = function () {
      worn.innerHTML = now.map(function (x, i) {
        var p = x.set[x.at];
        return '<li><a href="' + href(p) + '">' + text(p) + "</a>" + (x.set.length > 1 ? '<button class="line" data-swap="' + i + '" aria-label="Change the ' + p.name + ' for another">Try another</button>' : "") + "</li>";
      }).join("") + '<li class="all"><button class="btn btn-line" data-say="Save this outfit" data-all="' + now.map(function (x) { return x.set[x.at].id; }).join(",") + '">Save this outfit</button></li>';
      paintSaved();
    };
    var wear = function (i) {
      now = looks[i].parts.map(function (s) { return { set: s, at: 0 }; });
      $$("button", occ).forEach(function (b, n) { b.setAttribute("aria-pressed", n === i); });
      $(".occ-line").textContent = looks[i].line;
      band.style.setProperty("--n", now.length); band.style.setProperty("--s", 6 / now.length);
      out.innerHTML = now.map(function (x) { return '<li class="' + kind(x.set[0]) + '">' + garment(x.set[0]) + "</li>"; }).join("");
      paintWorn();
    };
    occ.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) wear(+b.dataset.i); });
    worn.addEventListener("click", function (e) {
      var b = e.target.closest("[data-swap]"); if (!b) return;
      var i = +b.dataset.swap, x = now[i]; x.at = (x.at + 1) % x.set.length;
      var li = out.children[i]; li.className = kind(x.set[x.at]); li.innerHTML = garment(x.set[x.at]);
      paintWorn(); $('[data-swap="' + i + '"]', worn).focus({ preventScroll: true });
    });
    if (looks.length) wear(0);
  }

  /* ---- catalogue ---- */
  var grid = $("#racks");
  if (grid) {
    var st = {}, read = function () {
      var q = new URLSearchParams(location.search);
      st.cat = C[q.get("cat")] ? q.get("cat") : ""; st.shade = SH[q.get("colour")] ? q.get("colour") : "";
      st.picks = pick((q.get("picks") || "").split(",").filter(function (x, i, l) { return l.indexOf(x) === i; }));
    };
    read();
    var inCat = function (c) { return P.filter(function (p) { return !c || inRack(p, c); }); };
    var tabs = $$(".top nav a");
    $(".shades").innerHTML = Object.keys(SH).map(function (s) {
      return '<button class="shade" data-shade="' + s + '" title="' + s + '" aria-label="' + s + '" style="--c:' + SH[s] + '"><i></i></button>';
    }).join("");
    var draw = function () {
      var sent = st.picks.length > 0, pool = sent ? st.picks : inCat(st.cat), list = pool.filter(function (p) { return !st.shade || p.shade === st.shade; });
      tabs.forEach(function (b) { if (!sent && b.dataset.cat === st.cat) b.setAttribute("aria-current", "page"); else b.removeAttribute("aria-current"); });
      $$(".shade").forEach(function (b) {
        var on = b.dataset.shade === st.shade;
        b.setAttribute("aria-pressed", on);
        b.hidden = !on && !pool.some(function (p) { return p.shade === b.dataset.shade; });
      });
      $("h1").textContent = sent ? "Picked" : st.cat ? C[st.cat].name : "All of it";
      $(".words").textContent = sent ? "Someone put these together for you. Save them, or ask the shop about any one." : st.cat ? C[st.cat].line : "Every piece in the shop. Save what you like and ask us about it.";
      grid.className = "wall" + (list.length === 3 ? " three" : "");
      document.title = (sent ? "Picked for you" : st.cat ? C[st.cat].name : "Catalogue") + " | " + S.name;
      grid.innerHTML = pages(list);
      $(".result").textContent = list.length + (list.length === 1 ? " piece" : " pieces") + (st.shade ? " in " + st.shade.toLowerCase() : "");
      $(".clear").hidden = !st.shade;
      var all = $(".keep-all"); all.hidden = !sent; all.dataset.say = "Save all of these"; all.dataset.all = list.map(function (p) { return p.id; }).join(",");
      paintSaved();
      $(".empty").hidden = list.length > 0;
      grid.hidden = !list.length;
    };
    var go = function (step) {
      var u = new URLSearchParams();
      if (st.cat) u.set("cat", st.cat);
      if (st.picks.length) u.set("picks", st.picks.map(function (p) { return p.id; }).join(","));
      if (st.shade) u.set("colour", st.shade);
      /* a new rack is a new step for the Back button, a colour is not */
      try { history[step ? "pushState" : "replaceState"](null, "", location.pathname + (u.toString() ? "?" + decodeURIComponent(u) : "")); } catch (e) {}
      var jump = function () { draw(); if (scrollY > $(".crown").offsetHeight) scrollTo({ top: 0, behavior: "instant" }); };
      if (document.startViewTransition && !calm) document.startViewTransition(jump); else jump();
    };
    /* the racks in the page head switch in place here */
    $(".top nav").addEventListener("click", function (e) {
      var b = e.target.closest("[data-cat]"); if (!b || e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault(); if (st.cat === b.dataset.cat && !st.picks.length && !st.shade) return;
      var step = st.cat !== b.dataset.cat || st.picks.length; if (!step) st.shade = "";
      st.cat = b.dataset.cat; st.picks = [];
      if (st.shade && !inCat(st.cat).some(function (p) { return p.shade === st.shade; })) st.shade = "";
      go(step);
    });
    addEventListener("popstate", function () { read(); draw(); });
    $(".shades").addEventListener("click", function (e) {
      var b = e.target.closest("[data-shade]"); if (!b) return;
      st.shade = st.shade === b.dataset.shade ? "" : b.dataset.shade; go();
    });
    $$(".empty .btn, .clear").forEach(function (b) { b.addEventListener("click", function () { st.shade = ""; go(); $(".shade:not([hidden])").focus({ preventScroll: true }); }); });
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
      $$('.top nav [data-cat="' + p.cat + '"]').forEach(function (b) { b.setAttribute("aria-current", "true"); });
      /* the full photo leads if there is one, then the cut-out */
      var frame = function (img, src, c) { return '<button class="stage' + (c || "") + '" data-look="' + src + '" aria-label="Look closer at the ' + p.name + '">' + img + "</button>"; };
      var cut = '<div class="' + pose(p) + '">' + frame(pic(p, "big", true), "img/" + (p.photo || p.id + ".webp") + V, p.photo ? " whole" : "") + "</div>";
      var shots = p.photo || !SC[p.id] ? cut : "<div>" + frame(scene(p, true, "(max-width: 760px) 86vw, 56vw"), "img/ph-" + p.id + ".webp" + V, " whole") + "</div>" + (p.pose === "foot" ? "" : cut);
      var kin = p.group ? P.filter(function (o) { return o.group === p.group; }) : [], z = mySize(p);
      box.innerHTML = '<div class="shots">' + shots.replace("<img", "<img data-lead") + '</div><div class="info"><h1>' + p.name + "</h1>" +
        (p.price ? '<p class="price">' + p.price + "</p>" : "") + '<p class="words">' + p.note + "</p>" +
        (kin.length > 1 ? '<ul class="kin" aria-label="Colours">' + kin.map(function (o) { return '<li><a href="' + href(o) + '" title="' + o.colour + '"' + (o === p ? ' aria-current="true"' : "") + ">" + pic(o, "tiny") + "</a></li>"; }).join("") + "</ul>" : "") +
        '<fieldset class="sizes"><legend>Your size, if you know it</legend><div>' +
        p.sizes.map(function (s) { return '<label><input type="radio" name="size" value="' + s + '"' + (s === z ? " checked" : "") + "><span>" + s + "</span></label>"; }).join("") +
        '</div></fieldset><div class="acts"><button class="btn" id="ask">' + (S.whatsapp ? "Ask on WhatsApp" : "Copy message") + '</button><button class="btn btn-line" data-save="' + p.id + '">Save</button></div>' +
        '<p class="hint">We do not sell online. Ask if your size is in, then come and try it on.</p><button class="line" id="send-on">Share this piece</button><dl class="facts">' + row("Colour", p.colour) + row("Fabric", p.fabric) + row("Fit", p.fit) + "</dl></div>";
      $("[data-lead]").style.viewTransitionName = "piece";
      $("#ask").addEventListener("click", function () {
        var s = $("input[name=size]:checked");
        enquire("Hello " + S.name + ", is the " + line(p) + " available" + (s ? " in size " + s.value + "?" : "? I am not sure of my size.") + (web ? "\n" + linkTo(p) : ""));
      });
      $("#send-on").addEventListener("click", function () { share(p.name + " at " + S.name, linkTo(p)); });
      /* tapping the chosen size again clears it */
      $(".sizes").addEventListener("click", function (e) {
        if (e.target.name !== "size") return;
        if (mySize(p) === e.target.value && e.detail) { e.target.checked = false; setSize(p, ""); } else setSize(p, e.target.value);
      });

      /* close-up view */
      var look = $(".look"), pane = $(".pane"), shot = $("img", pane), zin = $("[data-zoom-in]");
      var zoom = function (on, x, y) {
        look.classList.toggle("in", on); shot.style.width = on ? Math.max(shot.naturalWidth, pane.clientWidth) + "px" : ""; zin.textContent = on ? "Zoom out" : "Zoom in";
        if (on) { pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) * x; pane.scrollTop = (pane.scrollHeight - pane.clientHeight) * y; }
      };
      $(".shots").addEventListener("click", function (e) {
        var b = e.target.closest("[data-look]"); if (!b) return;
        shot.src = b.dataset.look; shot.alt = p.name + " in " + p.colour.toLowerCase(); zoom(false); look.showModal();
      });
      zin.addEventListener("click", function () { zoom(!look.classList.contains("in"), .5, .4); });
      shot.addEventListener("click", function (e) { var r = shot.getBoundingClientRect(); zoom(!look.classList.contains("in"), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); });

      var mates = pick(p.with);
      /* always three, so the row is never left with a hole */
      P.forEach(function (o) { if (mates.length && mates.length < 3 && o !== p && o.cat !== p.cat && mates.indexOf(o) < 0) mates.push(o); });
      var rack = P.filter(function (o) { return inRack(o, p.cat); }), at = rack.indexOf(p), turn = $(".turn");
      if (rack.length > 2) {
        turn.hidden = false;
        turn.innerHTML = [[rack[(at - 1 + rack.length) % rack.length], "Before this"], [rack[(at + 1) % rack.length], "Next in " + C[p.cat].name.toLowerCase()]].map(function (x, i) {
          return '<a href="' + href(x[0]) + '" rel="' + (i ? "next" : "prev") + '">' + pic(x[0], "tiny") + "<span><small>" + x[1] + "</small>" + x[0].name + "<small>" + x[0].colour + "</small></span></a>";
        }).join("");
      }
      $(".goes").hidden = !mates.length;
      $(".goes .wall").innerHTML = mates.map(function (m) { return tile(m, 9); }).join("");
    }
  }
  paintSaved();
})();
