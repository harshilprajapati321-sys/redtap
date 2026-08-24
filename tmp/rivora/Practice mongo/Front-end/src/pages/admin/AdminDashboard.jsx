import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Package,
  Users,
  ShoppingBag,
  IndianRupee,
  Layers,
  AlertTriangle,
  Plus,
  Search,
  Trash2,
  Edit3,
  CheckCircle,
  Clock,
  Truck,
  LogOut,
  LayoutDashboard,
  FolderTree,
  Shield,
  RefreshCw,
} from "lucide-react";
import { api } from "../../lib/api";
import { useStore } from "../../context/StoreContext";

const money = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const emptyProduct = {
  productname: "",
  productprice: "",
  originalPrice: "",
  category: "",
  image: "",
  description: "",
  stock: 20,
  badge: "NEW",
  featured: true,
  sizes: "S,M,L,XL",
};

export default function AdminDashboard() {
  const { user, logout } = useStore();
  const nav = useNavigate();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({});
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [q, setQ] = useState("");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(emptyProduct);
  const [catForm, setCatForm] = useState({ name: "", image: "" });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const flash = (m) => {
    setNotice(m);
    setTimeout(() => setNotice(""), 2200);
  };
  const load = async () => {
    try {
      const [d, p, c, o, u] = await Promise.all([
        api("/admin/dashboard"),
        api("/admin/products"),
        api("/admin/categories"),
        api("/order/all"),
        api("/admin/users"),
      ]);
      setStats(d.stats || {});
      setProducts(p.products || []);
      setCategories(c.categories || []);
      setOrders(o.orders || []);
      setUsers(u.users || []);
    } catch (e) {
      if (e.message.includes("Admin only") || e.message.includes("Login")) {
        logout();
        nav("/admin/login");
      }
    }
  };
  useEffect(() => {
    if (user?.role !== "admin") {
      nav("/admin/login");
      return;
    }
    load();
  }, [user]);
  const filteredProducts = useMemo(
    () =>
      products.filter((p) =>
        (p.productname || "").toLowerCase().includes(q.toLowerCase()),
      ),
    [products, q],
  );
  const saveProduct = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const body = {
        ...form,
        productprice: Number(form.productprice),
        originalPrice: Number(form.originalPrice || 0),
        stock: Number(form.stock),
        sizes: String(form.sizes)
          .split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      };
      if (modal?.type === "edit")
        await api(`/admin/products/${modal.id}`, {
          method: "PATCH",
          body: JSON.stringify(body),
        });
      else
        await api("/admin/products", {
          method: "POST",
          body: JSON.stringify(body),
        });
      setModal(null);
      setForm(emptyProduct);
      flash("Product saved");
      load();
    } catch (e) {
      flash(e.message);
    } finally {
      setBusy(false);
    }
  };
  const deleteProduct = async (id) => {
    if (!confirm("Remove this product from the storefront?")) return;
    try {
      await api(`/admin/products/${id}`, { method: "DELETE" });
      flash("Product removed");
      load();
    } catch (e) {
      flash(e.message);
    }
  };
  const saveCategory = async (e) => {
    e.preventDefault();
    try {
      await api("/admin/categories", {
        method: "POST",
        body: JSON.stringify(catForm),
      });
      setCatForm({ name: "", image: "" });
      flash("Category added");
      load();
    } catch (e) {
      flash(e.message);
    }
  };
  const toggleCategory = async (c) => {
    try {
      await api(`/admin/categories/${c._id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: !c.status }),
      });
      load();
    } catch (e) {
      flash(e.message);
    }
  };
  const changeRole = async (u, role) => {
    try {
      await api(`/admin/users/${u._id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      });
      flash("Role updated");
      load();
    } catch (e) {
      flash(e.message);
    }
  };
  const status = async (o, s) => {
    try {
      await api(`/order/${o._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: s }),
      });
      flash("Order status updated");
      load();
    } catch (e) {
      flash(e.message);
    }
  };
  const navTab = (x, label, Icon) => (
    <button
      className={tab === x ? "admin-nav active" : "admin-nav"}
      onClick={() => setTab(x)}
    >
      <Icon size={17} />
      {label}
    </button>
  );
  if (user?.role !== "admin") return null;
  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <div className="admin-brand">
          <span>REDTAPE</span>
          <small>ADMIN</small>
        </div>
        <div className="admin-user">
          <div>{(user.username || "A")[0].toUpperCase()}</div>
          <span>
            {user.username}
            <small>{user.email}</small>
          </span>
        </div>
        <nav>
          {navTab("overview", "Overview", LayoutDashboard)}
          {navTab("products", "Products", Package)}
          {navTab("categories", "Categories", FolderTree)}
          {navTab("orders", "Orders", ShoppingBag)}
          {navTab("users", "Users", Users)}
        </nav>
        <button
          className="admin-logout"
          onClick={() => {
            logout();
            nav("/");
          }}
        >
          <LogOut size={16} /> Sign out
        </button>
      </aside>
      <section className="admin-main">
        <header className="admin-top">
          <div>
            <span>REDTAPE CONTROL CENTER</span>
            <h1>
              {tab === "overview"
                ? "Dashboard"
                : tab[0].toUpperCase() + tab.slice(1)}
            </h1>
          </div>
          <div className="admin-top-actions">
            <Link to="/" className="admin-store-link">
              View Store
            </Link>
            <button onClick={load} className="admin-icon">
              <RefreshCw size={17} />
            </button>
          </div>
        </header>
        {notice && (
          <div className="admin-toast">
            <CheckCircle size={16} />
            {notice}
          </div>
        )}
        {tab === "overview" && (
          <Overview
            stats={stats}
            orders={orders}
            products={products}
            setTab={setTab}
          />
        )}
        {tab === "products" && (
          <Products
            products={filteredProducts}
            categories={categories}
            q={q}
            setQ={setQ}
            onAdd={() => {
              setForm(emptyProduct);
              setModal({ type: "add" });
            }}
            onEdit={(p) => {
              setForm({
                ...p,
                category: p.category?._id || p.category,
                sizes: (p.sizes || []).join(","),
              });
              setModal({ type: "edit", id: p._id });
            }}
            onDelete={deleteProduct}
          />
        )}
        {tab === "categories" && (
          <Categories
            categories={categories}
            form={catForm}
            setForm={setCatForm}
            save={saveCategory}
            toggle={toggleCategory}
          />
        )}
        {tab === "orders" && <Orders orders={orders} onStatus={status} />}
        {tab === "users" && <UsersPanel users={users} onRole={changeRole} />}
      </section>
      {modal && (
        <ProductModal
          form={form}
          setForm={setForm}
          categories={categories.filter((c) => c.status)}
          close={() => setModal(null)}
          save={saveProduct}
          busy={busy}
        />
      )}
    </div>
  );
}

function Overview({ stats, orders, products, setTab }) {
  const recent = orders.slice(0, 5);
  return (
    <>
      <div className="metric-grid">
        <Metric
          icon={IndianRupee}
          label="Total sales"
          value={money(stats.sales)}
        />
        <Metric icon={ShoppingBag} label="Orders" value={stats.orders || 0} />
        <Metric icon={Users} label="Customers" value={stats.users || 0} />
        <Metric
          icon={Package}
          label="Live products"
          value={stats.products || 0}
        />
        <Metric
          icon={Layers}
          label="Categories"
          value={stats.categories || 0}
        />
        <Metric
          icon={AlertTriangle}
          label="Low stock"
          value={stats.lowStock || 0}
          danger
        />
      </div>
      <div className="admin-grid-2">
        <div className="admin-panel">
          <div className="panel-head">
            <div>
              <span>RECENT ORDERS</span>
              <h2>Latest activity</h2>
            </div>
            <button onClick={() => setTab("orders")}>View all</button>
          </div>
          {recent.length ? (
            recent.map((o) => (
              <div className="mini-order" key={o._id}>
                <div className="order-avatar">
                  {(o.user?.username || "U")[0]}
                </div>
                <span>
                  <b>{o.user?.username || "Customer"}</b>
                  <small>{o.user?.email || ""}</small>
                </span>
                <strong>{money(o.totalPrice)}</strong>
                <em className={`admin-status ${o.status}`}>{o.status}</em>
              </div>
            ))
          ) : (
            <Empty text="No orders yet" />
          )}
        </div>
        <div className="admin-panel">
          <div className="panel-head">
            <div>
              <span>INVENTORY</span>
              <h2>Stock watch</h2>
            </div>
            <button onClick={() => setTab("products")}>Manage</button>
          </div>
          {products
            .filter((p) => p.stock <= 8)
            .slice(0, 6)
            .map((p) => (
              <div className="stock-row" key={p._id}>
                <img src={p.image} />
                <span>
                  <b>{p.productname}</b>
                  <small>{p.category?.name || "Uncategorized"}</small>
                </span>
                <strong className={p.stock <= 3 ? "stock-danger" : ""}>
                  {p.stock} left
                </strong>
              </div>
            ))}
          {!products.some((p) => p.stock <= 8) && (
            <Empty text="All stock levels look healthy" />
          )}
        </div>
      </div>
    </>
  );
}
function Metric({ icon: Icon, label, value, danger }) {
  return (
    <div className={`metric ${danger ? "danger" : ""}`}>
      <div className="metric-icon">
        <Icon size={19} />
      </div>
      <span>{label}</span>
      <strong>{value}</strong>
      <small>Updated live</small>
    </div>
  );
}
function Products({ products, categories, q, setQ, onAdd, onEdit, onDelete }) {
  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div>
          <span>CATALOG</span>
          <h2>{products.length} products</h2>
        </div>
        <div className="panel-actions">
          <label className="admin-search">
            <Search size={16} />
            <input
              placeholder="Search products"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <button className="admin-primary small" onClick={onAdd}>
            <Plus size={16} /> Add product
          </button>
        </div>
      </div>
      <div className="admin-table">
        <div className="table-head">
          <span>PRODUCT</span>
          <span>CATEGORY</span>
          <span>PRICE</span>
          <span>STOCK</span>
          <span>STATUS</span>
          <span>ACTION</span>
        </div>
        {products.map((p) => (
          <div className="table-row" key={p._id}>
            <div className="table-product">
              <img src={p.image} />
              <span>
                <b>{p.productname}</b>
                <small>{p.badge || "Regular"}</small>
              </span>
            </div>
            <span>{p.category?.name || "—"}</span>
            <span>{money(p.productprice)}</span>
            <span className={p.stock <= 5 ? "stock-danger" : ""}>
              {p.stock}
            </span>
            <span>
              <em className={`pill ${p.active ? "live" : "off"}`}>
                {p.active ? "Live" : "Hidden"}
              </em>
            </span>
            <div className="row-actions">
              <button onClick={() => onEdit(p)}>
                <Edit3 size={15} />
              </button>
              <button onClick={() => onDelete(p._id)}>
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function Categories({ categories, form, setForm, save, toggle }) {
  return (
    <div className="admin-grid-2">
      <div className="admin-panel">
        <div className="panel-head">
          <div>
            <span>STORE TAXONOMY</span>
            <h2>Categories</h2>
          </div>
        </div>
        {categories.map((c) => (
          <div className="category-admin-row" key={c._id}>
            <img src={c.image} />
            <span>
              <b>{c.name}</b>
              <small>/{c.slug}</small>
            </span>
            <em className={`pill ${c.status ? "live" : "off"}`}>
              {c.status ? "Active" : "Hidden"}
            </em>
            <button onClick={() => toggle(c)}>
              {c.status ? "Hide" : "Activate"}
            </button>
          </div>
        ))}
      </div>
      <div className="admin-panel">
        <div className="panel-head">
          <div>
            <span>CREATE</span>
            <h2>New category</h2>
          </div>
        </div>
        <form className="admin-form" onSubmit={save}>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Denim"
              required
            />
          </label>
          <label>
            Image URL
            <input
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <button className="admin-primary">Add category</button>
        </form>
      </div>
    </div>
  );
}
function Orders({ orders, onStatus }) {
  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div>
          <span>FULFILMENT</span>
          <h2>{orders.length} orders</h2>
        </div>
      </div>
      <div className="admin-table orders-table">
        <div className="table-head">
          <span>ORDER</span>
          <span>CUSTOMER</span>
          <span>DATE</span>
          <span>TOTAL</span>
          <span>STATUS</span>
          <span>UPDATE</span>
        </div>
        {orders.map((o) => (
          <div className="table-row" key={o._id}>
            <span>
              <b>#{String(o._id).slice(-7).toUpperCase()}</b>
              <small>{o.items?.length || 0} items</small>
            </span>
            <span>
              <b>{o.user?.username || "Guest"}</b>
              <small>{o.user?.email}</small>
            </span>
            <span>{new Date(o.createdAt).toLocaleDateString("en-IN")}</span>
            <span>{money(o.totalPrice)}</span>
            <span>
              <em className={`admin-status ${o.status}`}>{o.status}</em>
            </span>
            <select
              value={o.status}
              onChange={(e) => onStatus(o, e.target.value)}
            >
              {[
                "pending",
                "confirmed",
                "packed",
                "shipped",
                "delivered",
                "cancelled",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
function UsersPanel({ users, onRole }) {
  return (
    <div className="admin-panel">
      <div className="panel-head">
        <div>
          <span>ACCOUNTS</span>
          <h2>{users.length} users</h2>
        </div>
      </div>
      <div className="admin-table">
        <div className="table-head">
          <span>USER</span>
          <span>EMAIL</span>
          <span>JOINED</span>
          <span>ROLE</span>
          <span>ACTION</span>
        </div>
        {users.map((u) => (
          <div className="table-row user-row" key={u._id}>
            <div className="table-product">
              <div className="user-avatar">{(u.username || "U")[0]}</div>
              <span>
                <b>{u.username}</b>
                <small>{u._id}</small>
              </span>
            </div>
            <span>{u.email}</span>
            <span>{new Date(u.createdAt).toLocaleDateString("en-IN")}</span>
            <span>
              <em className={`pill ${u.role === "admin" ? "admin" : "live"}`}>
                {u.role}
              </em>
            </span>
            <button
              className="role-btn"
              onClick={() => onRole(u, u.role === "admin" ? "user" : "admin")}
            >
              {u.role === "admin" ? "Make user" : "Make admin"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
function ProductModal({ form, setForm, categories, close, save, busy }) {
  const f = (k, v) => setForm({ ...form, [k]: v });
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div className="admin-modal">
        <div className="modal-head">
          <div>
            <span>CATALOG EDITOR</span>
            <h2>{form._id ? "Edit product" : "Add product"}</h2>
          </div>
          <button onClick={close}>×</button>
        </div>
        <form className="admin-form product-form" onSubmit={save}>
          <label>
            Product name
            <input
              value={form.productname}
              onChange={(e) => f("productname", e.target.value)}
              required
            />
          </label>
          <div className="form-two">
            <label>
              Sale price
              <input
                type="number"
                min="0"
                value={form.productprice}
                onChange={(e) => f("productprice", e.target.value)}
                required
              />
            </label>
            <label>
              Original price
              <input
                type="number"
                min="0"
                value={form.originalPrice}
                onChange={(e) => f("originalPrice", e.target.value)}
              />
            </label>
          </div>
          <div className="form-two">
            <label>
              Category
              <select
                value={form.category || ""}
                onChange={(e) => f("category", e.target.value)}
                required
              >
                <option value="">Select</option>
                {categories.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Stock
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => f("stock", e.target.value)}
              />
            </label>
          </div>
          <label>
            Image URL
            <input
              value={form.image}
              onChange={(e) => f("image", e.target.value)}
              required
            />
          </label>
          <label>
            Badge
            <input
              value={form.badge || ""}
              onChange={(e) => f("badge", e.target.value)}
              placeholder="NEW / HOT / BESTSELLER"
            />
          </label>
          <label>
            Description
            <textarea
              value={form.description || ""}
              onChange={(e) => f("description", e.target.value)}
              rows="4"
            />
          </label>
          <label>
            Sizes
            <input
              value={form.sizes || ""}
              onChange={(e) => f("sizes", e.target.value)}
              placeholder="S,M,L,XL"
            />
          </label>
          <div className="modal-actions">
            <button type="button" onClick={close}>
              Cancel
            </button>
            <button className="admin-primary" disabled={busy}>
              {busy ? "Saving..." : "Save product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
function Empty({ text }) {
  return (
    <div className="admin-empty">
      <CheckCircle size={22} />
      <span>{text}</span>
    </div>
  );
}
