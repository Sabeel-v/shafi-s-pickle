/* Shafi's Pickles: home page interactions */
(() => {
  const hasGsap = typeof window.gsap !== "undefined";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!hasGsap) document.documentElement.classList.remove("js");
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const rupee = (n) => "₹" + n.toLocaleString("en-IN");

  /* ------------------------------------------------------------------ */
  /*  Products                                                           */
  /* ------------------------------------------------------------------ */
  const PRODUCTS = [
    { id: "sharkara", name: "Sharkara Manga Achar", ml: "ശർക്കര മാങ്ങ അച്ചാർ", img: "assets/products/sharkara-manga.webp",
      price: 279, weight: "400g", veg: true, tint: "#f4e3c6",
      desc: "Raw mango cooked with Kerala jaggery and spices. Sweet and tangy with a mild heat." },
    { id: "prawn", name: "Prawn Mango Pickle", ml: "ചെമ്മീൻ മാങ്ങ അച്ചാർ", img: "assets/products/prawn-mango.webp",
      price: 449, weight: "400g", veg: false, tint: "#f6dccb",
      desc: "Fried prawns and raw mango in a roasted red chilli masala. Contains shellfish." },
    { id: "pineapple", name: "Pineapple Achar", ml: "പൈനാപ്പിൾ അച്ചാർ", img: "assets/products/pineapple.webp",
      price: 249, weight: "400g", veg: true, tint: "#f5e7c2",
      desc: "Pineapple pieces in a masala of mustard and chilli. Sweet, sour and spicy." },
  ];
  const byId = Object.fromEntries(PRODUCTS.map((p) => [p.id, p]));
  const TRIO = ["sharkara", "prawn", "pineapple"];
  const TRIO_PRICE = 849;
  const TRIO_SAVING = TRIO.reduce((a, id) => a + byId[id].price, 0) - TRIO_PRICE; // ₹128
  const FREE_SHIP = 799;
  const WA_NUMBER = "919778783788"; // +91 97787 83788

  const vegMark = (p) => `<span class="vegmark ${p.veg ? "" : "vegmark--non"}" title="${p.veg ? "Vegetarian" : "Non-vegetarian"}" aria-label="${p.veg ? "Vegetarian" : "Non-vegetarian"}"></span>`;

  /* ------------------------------------------------------------------ */
  /*  Product grid                                                       */
  /* ------------------------------------------------------------------ */
  const grid = $("#grid");
  grid.innerHTML = PRODUCTS.map((p) => `
    <article class="card" data-id="${p.id}">
      <div class="card__media" style="--tint:${p.tint}">
        <img class="card__img" src="${p.img}" alt="${p.name} jar" loading="lazy" />
        <span class="card__shine" aria-hidden="true"></span>
      </div>
      <div class="card__body">
        <h3>${vegMark(p)}${p.name}</h3>
        <p class="card__ml" lang="ml">${p.ml}</p>
        <p class="card__desc">${p.desc}</p>
        <div class="card__buy">
          <span class="card__price">${rupee(p.price)}<small>${p.weight}</small></span>
          <button class="add-btn" data-add="${p.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M12 5v14M5 12h14"/></svg><span>Add</span>
          </button>
        </div>
      </div>
    </article>`).join("");

  // gentle tilt + shine on hover (pointer devices only)
  if (!reduce && window.matchMedia("(hover: hover)").matches) {
    $$(".card__media", grid).forEach((m) => {
      m.addEventListener("pointermove", (e) => {
        const r = m.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        m.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
        m.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
        m.style.setProperty("--mx", ((x + .5) * 100).toFixed(1) + "%");
        m.style.setProperty("--my", ((y + .5) * 100).toFixed(1) + "%");
      });
      m.addEventListener("pointerleave", () => { m.style.setProperty("--rx", "0deg"); m.style.setProperty("--ry", "0deg"); });
    });
  }

  $("#comboJars").innerHTML = TRIO.map((id) => `<div><img src="${byId[id].img}" alt="${byId[id].name}" loading="lazy" /></div>`).join("");

  /* ------------------------------------------------------------------ */
  /*  Hero video                                                         */
  /* ------------------------------------------------------------------ */
  const video = $("#heroVideo");
  // start time (seconds) of each stage: jar, mango, masala, finished pickle
  const STEPS = [0, 1.5, 3.8, 6.2];
  const START_ZOOM = 0.25; // how much larger the jar is at the first frame
  const railFill = $("#railFill");
  const railItems = $$("#rail li"), readyCard = $("#readyCard");

  function tick() {
    const d = video.duration || 10, t = video.currentTime;
    const p = Math.min(1, t / d);
    railFill.style.width = p * 100 + "%";
    // the video zooms in on its own; start bigger and ease back to 1× so the
    // empty jar doesn't look small at the beginning while the end frame stays as is
    video.style.transform = `scale(${(1 + START_ZOOM * Math.pow(1 - p, 1.5)).toFixed(4)})`;
    railItems.forEach((li, k) => li.classList.toggle("is-on", t >= STEPS[k]));
    readyCard.classList.toggle("is-on", t > d - 2 || video.ended);
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  const tryPlay = () => video.play().catch(() => {});
  tryPlay();

  $("#replay").addEventListener("click", () => {
    readyCard.classList.remove("is-on");
    video.currentTime = 0;
    tryPlay();
    // some servers don't allow seeking, so fall back to a reload
    setTimeout(() => { if (video.currentTime > (video.duration || 10) - .5) { video.load(); tryPlay(); } }, 150);
  });

  // pause the video when the hero is off screen, resume when back
  new IntersectionObserver(([en]) => {
    if (!en.isIntersecting) video.pause();
    else if (!video.ended) tryPlay();
  }, { threshold: .2 }).observe(video);

  /* ------------------------------------------------------------------ */
  /*  Floating spices in the hero                                        */
  /* ------------------------------------------------------------------ */
  const SPICES = [
    `<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="#3a1c0b"/><circle cx="4.5" cy="4.5" r="1.4" fill="#fff" opacity=".3"/></svg>`,
    `<svg width="10" height="10" viewBox="0 0 12 12"><circle cx="6" cy="6" r="5" fill="#d9a21b"/></svg>`,
    `<svg width="26" height="14" viewBox="0 0 26 14"><path d="M1 8 Q12 -2 25 4 Q14 14 1 8Z" fill="#d61d0f"/><path d="M22 4 q3 -3 3 -4" stroke="#0b7d24" stroke-width="2" fill="none"/></svg>`,
    `<svg width="30" height="16" viewBox="0 0 30 16"><path d="M1 8 Q15 -4 29 8 Q15 20 1 8Z" fill="#0b7d24"/><path d="M3 8 H27" stroke="#5fb043" stroke-width="1"/></svg>`,
    `<svg width="20" height="18" viewBox="0 0 20 18"><rect x="1" y="1" width="18" height="16" rx="4" fill="#b6c94a"/><rect x="1" y="1" width="18" height="6" rx="3" fill="#f1e08a"/></svg>`,
  ];

  if (!reduce) {
    const wrap = $("#particles");
    const count = window.innerWidth < 700 ? 10 : 18;
    const parts = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      const el = document.createElement("div");
      el.className = "particle";
      // keep most spices on the video side so they don't sit on the text
      el.style.left = (window.innerWidth < 900 ? Math.random() * 100 : 45 + Math.random() * 55) + "%";
      el.style.top = Math.random() * 100 + "%";
      el.innerHTML = `<div style="--d:${5 + Math.random() * 6}s;--r0:${Math.random() * 90 - 45}deg;--r1:${Math.random() * 180}deg">${SPICES[i % SPICES.length]}</div>`;
      el.firstElementChild.style.transform = `scale(${.7 + depth * 1.2})`;
      el.style.opacity = (.35 + depth * .55).toFixed(2);
      wrap.appendChild(el);
      parts.push({ el, depth });
    }
    if (hasGsap) {
      gsap.from(parts.map((p) => p.el), { opacity: 0, y: -60, duration: 1.6, stagger: .04, ease: "power2.out", delay: .6 });
      const movers = parts.map((p) => ({
        x: gsap.quickTo(p.el, "x", { duration: 1.2, ease: "power3.out" }),
        y: gsap.quickTo(p.el, "y", { duration: 1.2, ease: "power3.out" }),
        k: 10 + p.depth * 40,
      }));
      $(".hero").addEventListener("pointermove", (e) => {
        const nx = e.clientX / window.innerWidth - .5, ny = e.clientY / window.innerHeight - .5;
        movers.forEach((m) => { m.x(-nx * m.k); m.y(-ny * m.k); });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /*  Entrance & scroll animations                                       */
  /* ------------------------------------------------------------------ */
  if (hasGsap && !reduce) {
    gsap.timeline({ defaults: { ease: "power4.out" } })
      .from(".nav", { y: -30, opacity: 0, duration: .8 })
      .from(".hero__title .line > span", { yPercent: 115, rotate: 3, duration: 1.1, stagger: .12 }, "-=.5")
      .from(".hero .eyebrow", { y: 20, opacity: 0, duration: .7 }, "-=.9")
      .from(".hero__ml, .hero__sub, .hero__cta", { y: 30, opacity: 0, duration: .9, stagger: .1 }, "-=.7")
      .from(".stage__frame", { scale: .85, opacity: 0, duration: 1.4, ease: "expo.out" }, .2)
      .from(".rail", { y: 20, opacity: 0, duration: .8 }, "-=.8");

    gsap.fromTo(".ribbon", { xPercent: -3 }, { xPercent: 3, ease: "none", scrollTrigger: { trigger: ".ribbons", scrub: true } });

    ScrollTrigger.batch(".reveal", {
      start: "top 88%",
      onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1, stagger: .12, ease: "power3.out", overwrite: true }),
    });

    gsap.set(".card", { y: 60, opacity: 0 });
    ScrollTrigger.batch(".card", {
      start: "top 92%",
      onEnter: (els) => {
        gsap.to(els, { y: 0, opacity: 1, duration: 1, stagger: .1, ease: "power3.out" });
        gsap.fromTo(els.map((c) => $(".card__img", c)), { scale: 1.12 }, { scale: 1, duration: 1.6, stagger: .12, ease: "power3.out", clearProps: "transform" });
      },
    });

    gsap.from("#comboJars > div", { y: 120, opacity: 0, duration: 1.1, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: ".combo", start: "top 75%" } });
  } else {
    $$(".reveal").forEach((el) => { el.style.opacity = 1; el.style.transform = "none"; });
  }

  /* ------------------------------------------------------------------ */
  /*  Nav                                                                */
  /* ------------------------------------------------------------------ */
  const nav = $("#nav");
  const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  const burger = $("#burger"), links = $("#navLinks");
  burger.addEventListener("click", () => { burger.classList.toggle("is-open"); links.classList.toggle("is-open"); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { burger.classList.remove("is-open"); links.classList.remove("is-open"); } });

  /* ------------------------------------------------------------------ */
  /*  Basket (shared by the drawer and the WhatsApp section)             */
  /* ------------------------------------------------------------------ */
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem("shafis-cart") || "{}") || {}; } catch (_) { cart = {}; }
  const save = () => { try { localStorage.setItem("shafis-cart", JSON.stringify(cart)); } catch (_) {} };

  const lines = () => PRODUCTS.filter((p) => cart[p.id] > 0).map((p) => [p, cart[p.id]]);
  function totals() {
    const items = lines();
    const count = items.reduce((a, [, q]) => a + q, 0);
    const gross = items.reduce((a, [p, q]) => a + p.price * q, 0);
    const sets = Math.min(...TRIO.map((id) => cart[id] || 0)); // full "all three" sets
    const discount = sets * TRIO_SAVING;
    return { items, count, gross, sets, discount, total: gross - discount };
  }

  function waLink() {
    const { items, total, sets, discount } = totals();
    let msg = "Hi Shafi's Pickles,\n";
    if (items.length) {
      msg += "I'd like to order:\n" +
        items.map(([p, q]) => `- ${p.name} (${p.weight}) x ${q} = ${rupee(p.price * q)}`).join("\n") +
        (discount ? `\nAll three offer x ${sets}: -${rupee(discount)}` : "") +
        `\n\nTotal: ${rupee(total)}\n\nName:\nDelivery address:\nPincode:`;
    } else {
      msg += "I have a question about your pickles.";
    }
    return `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  const drawer = $("#drawer"), overlay = $("#overlay"), cartBtn = $("#cartBtn");
  const openCart = () => { drawer.classList.add("is-on"); overlay.classList.add("is-on"); };
  const closeCart = () => { drawer.classList.remove("is-on"); overlay.classList.remove("is-on"); };
  cartBtn.addEventListener("click", openCart);
  $("#closeCart").addEventListener("click", closeCart);
  overlay.addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeCart(); });

  const qtyControl = (p, q) =>
    `<div class="qty"><button data-dec="${p.id}" aria-label="One less ${p.name}">−</button><span>${q}</span><button data-inc="${p.id}" aria-label="One more ${p.name}">+</button></div>`;

  function render() {
    const { items, count, total, discount } = totals();

    // header badge
    $("#cartCount").textContent = count;

    // drawer
    const left = FREE_SHIP - total;
    $("#shipMsg").innerHTML = left > 0 ? `Add <b>${rupee(left)}</b> more for free shipping` : "<b>Free shipping</b> on this order";
    $("#shipFill").style.width = Math.min(100, (total / FREE_SHIP) * 100) + "%";
    $("#cartItems").innerHTML = items.length ? items.map(([p, q]) => `
      <div class="line-item">
        <div class="line-item__thumb" style="background:${p.tint}"><img src="${p.img}" alt="" /></div>
        <div><h4>${p.name}</h4><small>${p.weight}</small><br/>${qtyControl(p, q)}</div>
        <span class="line-item__price">${rupee(p.price * q)}</span>
      </div>`).join("") : `<div class="empty"><p>Your basket is empty.</p></div>`;
    const cd = $("#cartDiscount");
    cd.hidden = !discount;
    cd.querySelector("b").textContent = "−" + rupee(discount);
    $("#subtotal").textContent = rupee(total);

    // WhatsApp section (all products, quantities from the same basket)
    $("#waList").innerHTML = PRODUCTS.map((p) => `
      <div class="wa__row${cart[p.id] ? " is-on" : ""}">
        <img src="${p.img}" alt="" />
        <div><b>${vegMark(p)}${p.name}</b><small>${rupee(p.price)} · ${p.weight}</small></div>
        ${qtyControl(p, cart[p.id] || 0)}
      </div>`).join("");
    const wd = $("#waDiscount");
    wd.hidden = !discount;
    wd.querySelector("b").textContent = "−" + rupee(discount);
    $("#waTotal").textContent = rupee(total);
    $("#waLabel").textContent = count ? `Order ${count} jar${count > 1 ? "s" : ""} on WhatsApp` : "Message us on WhatsApp";
    $("#waOrder").href = waLink();

    save();
  }

  // + / − buttons in the drawer and the WhatsApp section
  document.addEventListener("click", (e) => {
    const inc = e.target.closest("[data-inc]"), dec = e.target.closest("[data-dec]");
    if (inc) cart[inc.dataset.inc] = (cart[inc.dataset.inc] || 0) + 1;
    if (dec) { const id = dec.dataset.dec; cart[id] = (cart[id] || 0) - 1; if (cart[id] <= 0) delete cart[id]; }
    if (inc || dec) render();
  });

  function bumpCart() {
    if (!hasGsap) return;
    gsap.fromTo(cartBtn, { scale: 1.3 }, { scale: 1, duration: .6, ease: "elastic.out(1.2, .4)" });
  }

  function flyToCart(id, fromEl) {
    if (!hasGsap || reduce || !fromEl) { bumpCart(); return Promise.resolve(); }
    const src = fromEl.getBoundingClientRect(), dst = cartBtn.getBoundingClientRect();
    const size = Math.min(90, Math.max(50, src.width * .4));
    const fly = document.createElement("div");
    fly.className = "flyer";
    fly.style.width = size + "px";
    fly.style.left = src.left + src.width / 2 - size / 2 + "px";
    fly.style.top = src.top + src.height / 2 - size + "px";
    fly.innerHTML = `<img src="${byId[id].img}" alt="" />`;
    document.body.appendChild(fly);
    const dx = dst.left + dst.width / 2 - (src.left + src.width / 2);
    const dy = dst.top + dst.height / 2 - (src.top + src.height / 2);
    return new Promise((res) => {
      gsap.timeline({ onComplete: () => { fly.remove(); bumpCart(); res(); } })
        .to(fly, { x: dx, duration: .8, ease: "power1.inOut" }, 0)
        .to(fly, { y: Math.min(-60, dy - 60), duration: .32, ease: "power2.out" }, 0)
        .to(fly, { y: dy, duration: .48, ease: "power2.in" }, .32)
        .to(fly, { scale: .2, duration: .8, ease: "power1.in" }, 0);
    });
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("is-on"), 2400);
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-add]");
    if (!btn) return;
    const id = btn.dataset.add;
    const card = btn.closest(".card");
    cart[id] = (cart[id] || 0) + 1;
    if (btn.classList.contains("add-btn")) {
      const label = btn.querySelector("span");
      btn.classList.add("added");
      label.textContent = "Added";
      setTimeout(() => { btn.classList.remove("added"); label.textContent = "Add"; }, 1400);
    }
    flyToCart(id, card ? $(".card__img", card) : btn).then(() => { render(); toast(`${byId[id].name} added to your basket`); });
  });

  $("[data-add-combo]").addEventListener("click", () => {
    TRIO.forEach((id) => (cart[id] = (cart[id] || 0) + 1));
    flyToCart("prawn", $("#comboJars > div:nth-child(2)")).then(() => { render(); openCart(); toast(`All three added. You save ${rupee(TRIO_SAVING)}`); });
  });

  $("#checkout").addEventListener("click", () => {
    if (!totals().count) { toast("Your basket is empty. Add a jar first."); return; }
    window.open(waLink(), "_blank", "noopener");
  });

  render();
})();
