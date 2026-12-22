/* ==========================================================================
   Al-Sofra — demo menu + cart that builds a WhatsApp order
   Vanilla JS. Cart persists in localStorage.
   ========================================================================== */
(function () {
  "use strict";

  var KITCHEN_WHATSAPP = "201000000000"; // demo number — replace with the real one
  var DELIVERY_FEE = 15;
  var FREE_DELIVERY_OVER = 250;
  var STORAGE_KEY = "sofra-cart-v1";

  var MENU = [
    { id: "m1", name: "محشي ورق عنب", cat: "main", price: 120, emoji: "🍃", desc: "ورق عنب محشي بالرز والبهارات، مع زبادي بالخيار.", bg: "linear-gradient(140deg,#dcfce7,#bbf7d0)" },
    { id: "m2", name: "كفتة مشوية", cat: "main", price: 150, emoji: "🍢", desc: "لحم مفروم طازة على الفحم، مع أرز بالشعرية وسلطة.", bg: "linear-gradient(140deg,#fee2e2,#fecaca)" },
    { id: "m3", name: "طاجن بطاطس بالفراخ", cat: "main", price: 110, emoji: "🍲", desc: "بطاطس وفراخ في طاجن الفخار مع صوص الطماطم.", bg: "linear-gradient(140deg,#fef3c7,#fde68a)" },
    { id: "m4", name: "مسقعة باللحمة", cat: "main", price: 130, emoji: "🍆", desc: "باذنجان مشوي مع لحم مفروم وصوص بشاميل خفيف.", bg: "linear-gradient(140deg,#ede9fe,#ddd6fe)" },
    { id: "s1", name: "سلطة بلدي", cat: "side", price: 30, emoji: "🥗", desc: "طماطم وخيار وبصل مع دقة وشطة على الجنب.", bg: "linear-gradient(140deg,#ecfccb,#d9f99d)" },
    { id: "s2", name: "بابا غنوج", cat: "side", price: 35, emoji: "🍆", desc: "باذنجان مشوي بالطحينة والليمون، مع عيش بلدي.", bg: "linear-gradient(140deg,#f3e8ff,#e9d5ff)" },
    { id: "s3", name: "شوربة عدس", cat: "side", price: 40, emoji: "🥣", desc: "عدس أصفر بالكمون، تُقدَّم ساخنة مع ليمون.", bg: "linear-gradient(140deg,#ffedd5,#fed7aa)" },
    { id: "d1", name: "عصير مانجا", cat: "drink", price: 35, emoji: "🥭", desc: "مانجا طازة مضروبة في اللحظة، من غير سكر مضاف.", bg: "linear-gradient(140deg,#fef9c3,#fef08a)" },
    { id: "d2", name: "كركديه بارد", cat: "drink", price: 25, emoji: "🧉", desc: "كركديه منقوع على البارد مع نعناع.", bg: "linear-gradient(140deg,#ffe4e6,#fecdd3)" },
    { id: "d3", name: "شاي بالنعناع", cat: "drink", price: 15, emoji: "🍵", desc: "شاي كشري بنعناع طازج.", bg: "linear-gradient(140deg,#dcfce7,#bbf7d0)" },
    { id: "w1", name: "أم علي", cat: "sweet", price: 55, emoji: "🍮", desc: "أم علي بالمكسرات والقشطة، تُخبز بعد الطلب.", bg: "linear-gradient(140deg,#fee2e2,#fde68a)" },
    { id: "w2", name: "مهلبية بالفستق", cat: "sweet", price: 40, emoji: "🍨", desc: "مهلبية باردة بالفستق الحلبي.", bg: "linear-gradient(140deg,#ecfeff,#cffafe)" }
  ];


  var ART = {
    main: '<svg viewBox="0 0 64 64" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 30h44a22 22 0 0 1-22 22 22 22 0 0 1-22-22Z"/><path d="M22 22c0-4 3-4 3-8M32 22c0-4 3-4 3-8M42 22c0-4 3-4 3-8"/></svg>',
    side: '<svg viewBox="0 0 64 64" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 40a20 20 0 0 1 40 0Z"/><path d="M8 40h48"/><path d="M32 20c0-6 4-9 10-9-1 7-4 10-10 9Z"/></svg>',
    drink: '<svg viewBox="0 0 64 64" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M18 18h28l-4 34H22l-4-34Z"/><path d="M18 18h28"/><path d="M36 8l6 10"/></svg>',
    sweet: '<svg viewBox="0 0 64 64" fill="none" stroke="#7c2d12" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M14 44h36"/><path d="M14 44V26l12 8 6-14 6 14 12-8v18Z"/><path d="M26 12v6"/></svg>'
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var grid = $("#dish-grid");
  var cartEl = $("#cart");
  var backdrop = $("#cart-backdrop");
  var cartBody = $("#cart-body");
  var cartCount = $("#cart-count");
  var cartTotal = $("#cart-total");
  var cartSend = $("#cart-send");
  var cartNote = $("#cart-note");

  var cart = loadCart();

  var year = $("#year");
  if (year) year.textContent = new Date().getFullYear();

  /* --- persistence -------------------------------------------------------- */
  function loadCart() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (err) {
      return {};
    }
  }
  function saveCart() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(cart)); } catch (err) { /* private mode */ }
  }

  /* --- money -------------------------------------------------------------- */
  function money(value) { return value.toLocaleString("ar-EG") + " جنيه"; }

  function totals() {
    var items = 0;
    var sum = 0;
    Object.keys(cart).forEach(function (id) {
      var dish = MENU.find(function (d) { return d.id === id; });
      if (!dish) return;
      items += cart[id];
      sum += dish.price * cart[id];
    });
    var delivery = sum === 0 || sum >= FREE_DELIVERY_OVER ? 0 : DELIVERY_FEE;
    return { items: items, subtotal: sum, delivery: delivery, total: sum + delivery };
  }

  /* --- render menu -------------------------------------------------------- */
  function renderMenu(cat) {
    if (!grid) return;
    grid.innerHTML = "";
    MENU.filter(function (d) { return cat === "all" || d.cat === cat; }).forEach(function (dish) {
      var card = document.createElement("article");
      card.className = "dish";
      card.innerHTML =
        '<div class="dish-img" style="background:' + dish.bg + '" aria-hidden="true">' + (ART[dish.cat] || "") + "</div>" +
        '<div class="dish-body">' +
          "<h3>" + dish.name + "</h3>" +
          "<p>" + dish.desc + "</p>" +
          '<div class="dish-foot">' +
            '<span class="price">' + money(dish.price) + "</span>" +
            '<button class="add" type="button" data-id="' + dish.id + '">أضف للسلة</button>' +
          "</div>" +
        "</div>";
      grid.appendChild(card);
    });
    syncAddButtons();
  }

  function syncAddButtons() {
    $$(".add", grid).forEach(function (btn) {
      var inCart = cart[btn.dataset.id] || 0;
      btn.classList.toggle("added", inCart > 0);
      btn.textContent = inCart > 0 ? "في السلة (" + inCart + ")" : "أضف للسلة";
    });
  }

  /* --- cart render -------------------------------------------------------- */
  function renderCart() {
    if (!cartBody) return;
    var t = totals();
    cartCount.textContent = t.items;
    cartTotal.textContent = money(t.total);
    cartNote.textContent = t.delivery === 0 && t.subtotal > 0
      ? "التوصيل مجاني على الطلبات فوق " + FREE_DELIVERY_OVER + " جنيه."
      : "التوصيل " + DELIVERY_FEE + " جنيه، ومجاني فوق " + FREE_DELIVERY_OVER + " جنيه.";

    if (t.items === 0) {
      cartBody.innerHTML = '<p class="cart-empty">السلة فاضية. اختار أطباق من المنيو وهتلاقيها هنا.</p>';
      cartSend.href = "#menu";
      cartSend.textContent = "شوف المنيو";
      syncAddButtons();
      return;
    }

    cartBody.innerHTML = "";
    Object.keys(cart).forEach(function (id) {
      var dish = MENU.find(function (d) { return d.id === id; });
      if (!dish) return;
      var row = document.createElement("div");
      row.className = "cart-item";
      row.innerHTML =
        "<b>" + dish.name + "</b>" +
        '<span class="line-total">' + money(dish.price * cart[id]) + "</span>" +
        '<div class="qty">' +
          '<button type="button" data-act="dec" data-id="' + id + '" aria-label="تقليل">−</button>' +
          "<span>" + cart[id] + "</span>" +
          '<button type="button" data-act="inc" data-id="' + id + '" aria-label="زيادة">+</button>' +
        "</div>" +
        '<button class="remove" type="button" data-act="del" data-id="' + id + '">حذف</button>';
      cartBody.appendChild(row);
    });

    cartSend.href = whatsappUrl();
    cartSend.textContent = "ابعت الطلب على واتساب";
    syncAddButtons();
  }

  function whatsappUrl() {
    var lines = ["طلب جديد من الصفرة 🍽️"];
    Object.keys(cart).forEach(function (id) {
      var dish = MENU.find(function (d) { return d.id === id; });
      if (!dish) return;
      lines.push("• " + dish.name + " × " + cart[id] + " = " + dish.price * cart[id] + " جنيه");
    });
    var t = totals();
    lines.push("———————");
    lines.push("الإجمالي: " + t.subtotal + " جنيه");
    lines.push("التوصيل: " + (t.delivery === 0 ? "مجاني" : t.delivery + " جنيه"));
    lines.push("المطلوب: " + t.total + " جنيه");
    lines.push("");
    lines.push("الاسم: ");
    lines.push("العنوان: ");
    return "https://wa.me/" + KITCHEN_WHATSAPP + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  /* --- cart drawer -------------------------------------------------------- */
  function openCart() {
    cartEl.hidden = false;
    backdrop.hidden = false;
    $("#cart-open").setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }
  function closeCart() {
    cartEl.hidden = true;
    backdrop.hidden = true;
    $("#cart-open").setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  $("#cart-open").addEventListener("click", openCart);
  $("#cart-close").addEventListener("click", closeCart);
  backdrop.addEventListener("click", closeCart);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !cartEl.hidden) closeCart();
  });

  /* --- events ------------------------------------------------------------- */
  if (grid) {
    grid.addEventListener("click", function (event) {
      var btn = event.target.closest(".add");
      if (!btn) return;
      var id = btn.dataset.id;
      cart[id] = (cart[id] || 0) + 1;
      saveCart();
      renderCart();
      btn.textContent = "تمت الإضافة ✓";
      setTimeout(function () { syncAddButtons(); }, 900);
    });
  }

  cartBody.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-act]");
    if (!btn) return;
    var id = btn.dataset.id;
    var act = btn.dataset.act;
    if (act === "inc") cart[id] = (cart[id] || 0) + 1;
    if (act === "dec") cart[id] = Math.max(0, (cart[id] || 0) - 1);
    if (act === "del") cart[id] = 0;
    if (!cart[id]) delete cart[id];
    saveCart();
    renderCart();
  });

  $$(".tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      $$(".tab").forEach(function (t) {
        t.classList.toggle("is-on", t === tab);
        t.setAttribute("aria-selected", String(t === tab));
      });
      renderMenu(tab.dataset.cat);
    });
  });

  var navToggle = $(".nav-toggle");
  var mobileMenu = $("#mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", function () {
      var open = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!open));
      mobileMenu.hidden = open;
    });
    $$("a", mobileMenu).forEach(function (a) {
      a.addEventListener("click", function () {
        mobileMenu.hidden = true;
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* --- boot --------------------------------------------------------------- */
  renderMenu("all");
  renderCart();
})();
