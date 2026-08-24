const API = localStorage.getItem("apiBase") || "http://localhost:9090";
const app = document.getElementById("app"),
  toast = document.getElementById("toast"),
  drawer = document.getElementById("cartDrawer"),
  overlay = document.getElementById("overlay");
let products = [],
  categories = [],
  cart = JSON.parse(localStorage.getItem("rivoraCart") || "[]"),
  user = JSON.parse(localStorage.getItem("rivoraUser") || "null"),
  token = localStorage.getItem("rivoraToken") || "";
const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");
const qs = (k) => new URLSearchParams(location.hash.split("?")[1] || "").get(k);
function notify(t) {
  toast.textContent = t;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}
async function api(path, opt = {}) {
  const r = await fetch(API + path, {
    ...opt,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: "Bearer " + token } : {}),
    },
  });
  const d = await r.json().catch(() => ({ message: "Server error" }));
  if (!r.ok)
    throw new Error(d.message || d.errors?.[0]?.msg || "Something went wrong");
  return d;
}
async function syncCartToDB() {
  if (!token) return;
  try {
    const d = await api("/cart");
    if (d.cart?.items?.length) {
      cart = d.cart.items.map((i) => ({
        key: i.product._id + "_" + (i.size || ""),
        id: i.product._id,
        quantity: i.quantity,
        size: i.size || "",
      }));
      localStorage.setItem("rivoraCart", JSON.stringify(cart));
      updateCount();
      renderCart();
    }
  } catch (e) {
    console.warn(e);
  }
}
function saveCart() {
  localStorage.setItem("rivoraCart", JSON.stringify(cart));
  updateCount();
  renderCart();
}
function updateCount() {
  document.getElementById("cartCount").textContent = cart.reduce(
    (s, i) => s + i.quantity,
    0,
  );
}
async function loadBase() {
  try {
    categories = (await api("/category")).categories;
    products = (await api("/auth/products")).products;
  } catch (e) {
    console.warn(e);
    products = [];
  }
}
function productCard(p) {
  const dis =
    p.originalPrice && p.originalPrice > p.productprice
      ? Math.round(((p.originalPrice - p.productprice) / p.originalPrice) * 100)
      : 0;
  return `<article class="product-card"><div class="product-image"><a href="#/product/${p._id}"><img loading="lazy" src="${p.image}" alt="${p.productname}"></a>${p.badge ? `<span class="badge">${p.badge}</span>` : ""}<button class="wish" onclick="wish('${p._id}')">♡</button><button class="quick-add" onclick="addToCart('${p._id}')">ADD TO BAG +</button></div><div class="product-info"><div class="product-name">${p.productname}</div><div class="stars">★★★★★ <span style="color:#999">${Number(p.productrate || 4.5).toFixed(1)}</span></div><div class="price">${money(p.productprice)} ${p.originalPrice ? `<del>${money(p.originalPrice)}</del>` : ""}${dis ? `<span class="discount">${dis}% OFF</span>` : ""}</div></div></article>`;
}
function categoryCard(c) {
  return `<a class="cat-card" href="#/shop?category=${encodeURIComponent(c.name)}"><img loading="lazy" src="${c.image || "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=80"}"><div class="cat-label"><strong>${c.name}</strong><small>EXPLORE →</small></div></a>`;
}
async function home() {
  if (!products.length) await loadBase();
  const featured = products.slice(0, 8);
  app.innerHTML = `<section class="hero"><div class="hero-content"><span class="eyebrow">AUTUMN / WINTER 2026</span><h1>STYLE<br>IN MOTION.</h1><p>Sharp essentials. Easy silhouettes. A new generation of everyday fashion built for the way you move.</p><div class="hero-actions"><a class="btn btn-light" href="#/shop">Shop collection</a><a class="btn btn-accent" href="#/shop?category=Footwear">Explore footwear</a></div></div></section><section class="section"><div class="section-head"><div><h2>Shop the edit</h2><p>Curated categories, made simple.</p></div><a class="link-arrow" href="#/shop">VIEW ALL →</a></div><div class="cat-grid">${categories.slice(0, 4).map(categoryCard).join("")}</div></section><section class="section" style="padding-top:20px"><div class="section-head"><div><h2>Trending now</h2><p>Pieces everyone is reaching for.</p></div><a class="link-arrow" href="#/shop">SHOP ALL →</a></div><div class="product-grid">${featured.map(productCard).join("")}</div></section><section class="banner"><div><span class="eyebrow">THE EVERYDAY EDIT</span><h2>Premium looks.<br>Without the fuss.</h2><a class="btn btn-accent" href="#/shop">Shop new arrivals</a></div></section><section class="trust"><div class="trust-grid"><div class="trust-card"><b>01 / EASY RETURNS</b><p>7-day returns on eligible products.</p></div><div class="trust-card"><b>02 / SECURE PAYMENTS</b><p>UPI, cards and cash on delivery.</p></div><div class="trust-card"><b>03 / FAST DELIVERY</b><p>Free shipping over ₹1,999.</p></div><div class="trust-card"><b>04 / SUPPORT</b><p>Real help when you need it.</p></div></div></section>`;
}
async function shop() {
  if (!products.length) await loadBase();
  const cat = qs("category") || "";
  const q = qs("q") || "";
  let list = products.filter(
    (p) =>
      (!cat || p.category?.name === cat) &&
      (!q || p.productname.toLowerCase().includes(q.toLowerCase())),
  );
  app.innerHTML = `<section class="shop-head"><span class="eyebrow">RIVORA COLLECTION</span><h1>${cat || "All products"}</h1><p>${list.length} pieces selected for you.</p></section><div class="filters"><button class="filter-btn ${!cat ? "active" : ""}" onclick="location.hash='#/shop'">ALL</button>${categories.map((c) => `<button class="filter-btn ${cat === c.name ? "active" : ""}" onclick="location.hash='#/shop?category=${encodeURIComponent(c.name)}'">${c.name.toUpperCase()}</button>`).join("")}<select class="filter-btn sort" id="sort"><option value="newest">Sort: Newest</option><option value="priceLow">Price: Low to High</option><option value="priceHigh">Price: High to Low</option><option value="rating">Top Rated</option></select></div><div class="products-wrap"><div class="product-grid shop-grid" id="shopGrid">${list.length ? list.map(productCard).join("") : `<div class="empty" style="grid-column:1/-1">No products found.</div>`}</div></div>`;
  document.getElementById("sort").onchange = (e) => {
    let v = e.target.value;
    list = [...list].sort((a, b) =>
      v === "priceLow"
        ? a.productprice - b.productprice
        : v === "priceHigh"
          ? b.productprice - a.productprice
          : v === "rating"
            ? b.productrate - a.productrate
            : new Date(b.createdAt) - new Date(a.createdAt),
    );
    document.getElementById("shopGrid").innerHTML = list
      .map(productCard)
      .join("");
  };
}
async function productPage(id) {
  try {
    const p = (await api("/auth/products/" + id)).product;
    const dis =
      p.originalPrice && p.originalPrice > p.productprice
        ? Math.round(
            ((p.originalPrice - p.productprice) / p.originalPrice) * 100,
          )
        : 0;
    app.innerHTML = `<div class="product-page"><div class="product-gallery"><img src="${p.image}" alt="${p.productname}"></div><div class="detail"><span class="eyebrow">${p.category?.name || "COLLECTION"}</span><h1>${p.productname}</h1><div class="stars">★★★★★ ${Number(p.productrate || 4.5).toFixed(1)}</div><div class="price">${money(p.productprice)} <del>${money(p.originalPrice)}</del> <span class="discount">${dis}% OFF</span></div><p>${p.description}</p><hr style="border:0;border-top:1px solid #eee"><b style="font-size:12px">SELECT SIZE</b><div class="size-row">${(p.sizes?.length ? p.sizes : ["S", "M", "L", "XL"]).map((s, i) => `<button class="size ${i === 0 ? "selected" : ""}" data-size="${s}">${s}</button>`).join("")}</div><div class="qty"><button id="minus">−</button><span id="qty">1</span><button id="plus">+</button></div><button class="btn btn-dark full-btn" id="addDetail">ADD TO BAG</button><div style="margin-top:20px;color:#777;font-size:12px">✓ ${p.stock} in stock &nbsp; ✓ Free shipping above ₹1,999</div></div></div>`;
    let qty = 1;
    document.getElementById("minus").onclick = () => {
      qty = Math.max(1, qty - 1);
      document.getElementById("qty").textContent = qty;
    };
    document.getElementById("plus").onclick = () => {
      qty++;
      document.getElementById("qty").textContent = qty;
    };
    document.querySelectorAll(".size").forEach(
      (b) =>
        (b.onclick = () => {
          document
            .querySelectorAll(".size")
            .forEach((x) => x.classList.remove("selected"));
          b.classList.add("selected");
        }),
    );
    document.getElementById("addDetail").onclick = () => {
      const size = document.querySelector(".size.selected")?.dataset.size || "";
      addToCart(p._id, qty, size);
    };
  } catch (e) {
    app.innerHTML = `<div class="empty">${e.message}</div>`;
  }
}
function addToCart(id, quantity = 1, size = "") {
  const p = products.find((x) => x._id === id);
  if (!p) {
    api("/auth/products/" + id)
      .then((d) => {
        products.push(d.product);
        addToCart(id, quantity, size);
      })
      .catch((e) => notify(e.message));
    return;
  }
  const key = id + "_" + size;
  const item = cart.find((i) => i.key === key);
  if (item) item.quantity += quantity;
  else cart.push({ key, id, quantity, size });
  saveCart();
  if (token)
    api("/cart/add", {
      method: "POST",
      body: JSON.stringify({ product: id, quantity, size }),
    }).catch(() => {});
  notify("Added to your bag");
  openCart();
}
function removeCart(key) {
  const old = cart.find((i) => i.key === key);
  cart = cart.filter((i) => i.key !== key);
  saveCart();
  if (token && old)
    api("/cart")
      .then(async (d) => {
        const dbItem = d.cart?.items?.find(
          (x) =>
            x.product?._id === old.id && (x.size || "") === (old.size || ""),
        );
        if (dbItem) await api("/cart/" + dbItem._id, { method: "DELETE" });
      })
      .catch(() => {});
}
function changeQty(key, d) {
  const i = cart.find((x) => x.key === key);
  if (i) {
    i.quantity = Math.max(1, i.quantity + d);
    saveCart();
    if (token)
      api("/cart")
        .then(async (data) => {
          const dbItem = data.cart?.items?.find(
            (x) => x.product?._id === i.id && (x.size || "") === (i.size || ""),
          );
          if (dbItem)
            await api("/cart/" + dbItem._id, {
              method: "PATCH",
              body: JSON.stringify({ quantity: i.quantity }),
            });
        })
        .catch(() => {});
  }
}
function renderCart() {
  const body = document.getElementById("cartBody");
  if (!cart.length) {
    body.innerHTML =
      '<div class="empty" style="padding:80px 10px">Your bag is empty.<br><a class="link-arrow" href="#/shop">CONTINUE SHOPPING →</a></div>';
    return;
  }
  let total = 0;
  body.innerHTML =
    cart
      .map((i) => {
        const p = products.find((x) => x._id === i.id);
        if (!p) return "";
        total += p.productprice * i.quantity;
        return `<div class="cart-item"><img src="${p.image}"><div><h4>${p.productname}</h4><p>${i.size ? "Size: " + i.size + " • " : ""}${money(p.productprice)}</p><div class="cart-actions"><button onclick="changeQty('${i.key}',-1)">−</button><span>${i.quantity}</span><button onclick="changeQty('${i.key}',1)">+</button></div></div><button onclick="removeCart('${i.key}')">×</button></div>`;
      })
      .join("") +
    `<div class="cart-total"><div class="sumline"><span>Subtotal</span><b>${money(total)}</b></div><p style="font-size:11px;color:#777">Shipping calculated at checkout. Free over ₹1,999.</p><a class="btn btn-dark full-btn" href="#/checkout">CHECKOUT</a></div>`;
}
function openCart() {
  renderCart();
  drawer.classList.add("open");
  overlay.classList.add("open");
}
function closeCart() {
  drawer.classList.remove("open");
  overlay.classList.remove("open");
}
function auth() {
  app.innerHTML = `<section class="account"><div class="auth-tabs"><button class="active" id="loginTab">LOGIN</button><button id="regTab">CREATE ACCOUNT</button></div><form class="form" id="authForm"><div class="field"><label>EMAIL</label><input name="email" type="email" required></div><div class="field"><label>PASSWORD</label><input name="password" type="password" required minlength="6"></div><button class="btn btn-dark full-btn">CONTINUE</button></form></section>`;
  let mode = "login";
  const f = document.getElementById("authForm");
  document.getElementById("regTab").onclick = () => {
    mode = "register";
    document.getElementById("regTab").classList.add("active");
    document.getElementById("loginTab").classList.remove("active");
    f.innerHTML =
      '<div class="field"><label>NAME</label><input name="username" required></div><div class="field"><label>EMAIL</label><input name="email" type="email" required></div><div class="field"><label>PASSWORD</label><input name="password" type="password" required minlength="6"></div><button class="btn btn-dark full-btn">CREATE ACCOUNT</button>';
  };
  document.getElementById("loginTab").onclick = () =>
    (location.hash = "#/account");
  f.onsubmit = async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(f));
    try {
      const d = await api(mode === "login" ? "/auth/login" : "/auth/registor", {
        method: "POST",
        body: JSON.stringify(data),
      });
      token = d.token;
      user = d.user;
      localStorage.setItem("rivoraToken", token);
      localStorage.setItem("rivoraUser", JSON.stringify(user));
      await syncCartToDB();
      notify("Welcome " + user.username);
      location.hash = "#/orders";
    } catch (err) {
      notify(err.message);
    }
  };
}
async function checkout() {
  if (!cart.length) {
    location.hash = "#/shop";
    notify("Your bag is empty");
    return;
  }
  if (!token) {
    notify("Please login to checkout");
    location.hash = "#/account";
    return;
  }
  let total = 0;
  cart.forEach((i) => {
    const p = products.find((x) => x._id === i.id);
    if (p) total += p.productprice * i.quantity;
  });
  const shipping = total >= 1999 ? 0 : 99;
  app.innerHTML = `<section class="checkout"><span class="eyebrow">SECURE CHECKOUT</span><h1>Almost yours.</h1><div class="checkout-grid"><form class="form" id="checkoutForm"><div class="field"><label>FULL NAME</label><input name="fullName" required></div><div class="field"><label>PHONE</label><input name="phone" required pattern="[0-9]{10}"></div><div class="field wide"><label>ADDRESS</label><textarea name="address" rows="3" required></textarea></div><div class="field"><label>CITY</label><input name="city" required></div><div class="field"><label>STATE</label><input name="state" required></div><div class="field"><label>PINCODE</label><input name="pincode" required pattern="[0-9]{6}"></div><div class="field wide"><label>PAYMENT</label><div class="payment"><button type="button" class="pay-option active" data-pay="cod">CASH ON DELIVERY</button><button type="button" class="pay-option" data-pay="upi">UPI</button><button type="button" class="pay-option" data-pay="card">CARD</button></div></div><button class="btn btn-dark full-btn wide">PLACE ORDER • ${money(total + shipping)}</button></form><aside class="summary"><h3>Order summary</h3>${cart
    .map((i) => {
      const p = products.find((x) => x._id === i.id);
      return `<div class="sumline"><span>${p?.productname} × ${i.quantity}</span><b>${money((p?.productprice || 0) * i.quantity)}</b></div>`;
    })
    .join(
      "",
    )}<div class="sumline"><span>Shipping</span><b>${shipping ? money(shipping) : "FREE"}</b></div><div class="sumline total"><span>Total</span><b>${money(total + shipping)}</b></div></aside></div></section>`;
  let pay = "cod";
  document.querySelectorAll(".pay-option").forEach(
    (b) =>
      (b.onclick = () => {
        document
          .querySelectorAll(".pay-option")
          .forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        pay = b.dataset.pay;
      }),
  );
  document.getElementById("checkoutForm").onsubmit = async (e) => {
    e.preventDefault();
    const address = Object.fromEntries(new FormData(e.target));
    try {
      const d = await api("/order/create", {
        method: "POST",
        body: JSON.stringify({
          items: cart.map((i) => ({
            product: i.id,
            quantity: i.quantity,
            size: i.size,
          })),
          shippingAddress: address,
          paymentMethod: pay,
        }),
      });
      cart = [];
      saveCart();
      app.innerHTML = `<section class="success-box"><div class="check">✓</div><span class="eyebrow">ORDER CONFIRMED</span><h1>Thank you for shopping.</h1><p>Your order <b>#${d.order._id.slice(-8).toUpperCase()}</b> has been placed.</p><a class="btn btn-dark" href="#/orders">VIEW MY ORDERS</a></section>`;
    } catch (err) {
      notify(err.message);
    }
  };
}
async function orders() {
  if (!token) {
    location.hash = "#/account";
    return;
  }
  try {
    const d = await api("/order/my");
    app.innerHTML = `<section class="orders"><span class="eyebrow">ACCOUNT</span><h1>My orders</h1>${d.orders.length ? d.orders.map((o) => `<div class="order-card"><div class="order-top"><b>#${o._id.slice(-8).toUpperCase()}</b><span class="status">${o.status.toUpperCase()}</span></div><p style="color:#777;font-size:12px">${new Date(o.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })} • ${o.paymentMethod.toUpperCase()}</p><div>${o.items.map((i) => `<div style="display:flex;gap:10px;align-items:center;margin:10px 0"><img src="${i.image}" style="width:45px;height:55px;object-fit:cover;border-radius:6px"><span style="font-size:12px">${i.name} × ${i.quantity}</span></div>`).join("")}</div><div class="sumline total"><span>Total</span><b>${money(o.totalPrice)}</b></div></div>`).join("") : `<div class="empty">No orders yet.<br><a class="link-arrow" href="#/shop">START SHOPPING →</a></div>`}<button class="btn" style="margin-top:10px;border:1px solid #ddd" onclick="logout()">LOG OUT</button></section>`;
  } catch (e) {
    notify(e.message);
  }
}
function logout() {
  token = "";
  user = null;
  localStorage.removeItem("rivoraToken");
  localStorage.removeItem("rivoraUser");
  location.hash = "#/";
}
function wish() {
  notify("Wishlist saved locally — login sync can be added later");
}
async function route() {
  closeCart();
  const h = location.hash || "#/";
  if (h.startsWith("#/product/")) return productPage(h.split("/")[2]);
  if (h.startsWith("#/shop")) return shop();
  if (h.startsWith("#/checkout")) return checkout();
  if (h.startsWith("#/account")) return auth();
  if (h.startsWith("#/orders")) return orders();
  return home();
}
document.getElementById("cartBtn").onclick = openCart;
document.getElementById("cartClose").onclick = closeCart;
overlay.onclick = closeCart;
document.getElementById("searchBtn").onclick = () =>
  document.getElementById("searchbar").classList.toggle("open");
document.getElementById("searchGo").onclick = () => {
  const q = document.getElementById("searchInput").value.trim();
  location.hash = "#/shop" + (q ? "?q=" + encodeURIComponent(q) : "");
};
document.getElementById("searchInput").onkeydown = (e) => {
  if (e.key === "Enter") document.getElementById("searchGo").click();
};
document.getElementById("accountBtn").onclick = () =>
  (location.hash = "#/account");
document.getElementById("menuBtn").onclick = () =>
  document.getElementById("nav").classList.toggle("open");
document.getElementById("closeTop").onclick = (e) =>
  e.currentTarget.parentElement.remove();
window.addEventListener("hashchange", route);
updateCount();
loadBase().then(route);
window.addToCart = addToCart;
window.changeQty = changeQty;
window.removeCart = removeCart;
window.wish = wish;
window.logout = logout;
