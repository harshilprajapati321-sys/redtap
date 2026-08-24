import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  ChevronRight,
} from "lucide-react";
import { api } from "../lib/api";
import { useStore } from "../context/StoreContext";
import { useToast } from "../components/Toast";
import Loader from "../components/Loader";
import ProductCard from "../components/ProductCard";

export default function Product() {
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [size, setSize] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { wishlist, toggleWishlist, addToCart } = useStore();
  const toast = useToast();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    setP(null);
    Promise.all([
      api(`/auth/products/${encodeURIComponent(id)}`),
      api("/auth/products?sort=newest"),
    ])
      .then(([detail, list]) => {
        if (!alive) return;
        const product = detail.product;
        setP(product);
        setSize(product?.sizes?.[0] || "");
        setRelated(
          (list.products || []).filter((x) => x._id !== id).slice(0, 4),
        );
      })
      .catch((e) => {
        if (alive) setError(e.message || "Product could not be loaded");
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) return <Loader />;
  if (error || !p)
    return (
      <main className="empty">
        <h2>Product not found</h2>
        <p>{error || "This product is unavailable."}</p>
        <Link to="/shop" className="btn btn-dark">
          BACK TO SHOP
        </Link>
      </main>
    );

  const discount =
    p.discount || Math.round((1 - p.productprice / p.originalPrice) * 100) || 0;
  const wished = wishlist.some((x) => x._id === p._id);
  const add = async () => {
    if (p.sizes?.length && !size) return toast("Please select a size", "error");
    try {
      await addToCart(p, size, qty);
      toast("Added to your bag");
    } catch (e) {
      toast(e.message, "error");
    }
  };

  return (
    <main className="product-page">
      <div className="crumb">
        <Link to="/">Home</Link>
        <ChevronRight size={14} />
        <Link to="/shop">Shop</Link>
        <ChevronRight size={14} />
        {p.productname}
      </div>
      <div className="product-detail">
        <div className="product-gallery">
          <div className="main-image">
            <img src={p.image} alt={p.productname} />
          </div>
        </div>
        <div className="product-copy">
          <span className="product-badge">{p.badge || "RedTape EDIT"}</span>
          <h1>{p.productname}</h1>
          <div className="detail-rating">
            <Star fill="currentColor" size={16} /> {p.productrate || 4.5}{" "}
            <span>•</span> 42 reviews
          </div>
          <div className="detail-price">
            <strong>₹{p.productprice.toLocaleString("en-IN")}</strong>
            {p.originalPrice > p.productprice && (
              <>
                <del>₹{p.originalPrice.toLocaleString("en-IN")}</del>
                <em>{discount}% OFF</em>
              </>
            )}
          </div>
          <p className="detail-desc">{p.description}</p>
          {p.sizes?.length > 0 && (
            <div className="size-box">
              <div>
                <b>SELECT SIZE</b>
                <span>Size Guide</span>
              </div>
              <div className="sizes">
                {p.sizes.map((s) => (
                  <button
                    className={size === s ? "selected" : ""}
                    onClick={() => setSize(s)}
                    key={s}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="buy-row">
            <div className="qty">
              <button onClick={() => setQty(Math.max(1, qty - 1))}>
                <Minus size={16} />
              </button>
              <span>{qty}</span>
              <button onClick={() => setQty(Math.min(p.stock, qty + 1))}>
                <Plus size={16} />
              </button>
            </div>
            <button className="btn btn-dark buy" onClick={add}>
              <ShoppingBag size={18} /> ADD TO BAG
            </button>
            <button
              className={`heart-large ${wished ? "active" : ""}`}
              onClick={() => toggleWishlist(p)}
            >
              <Heart fill={wished ? "currentColor" : "none"} />
            </button>
          </div>
          <div className="product-perks">
            <div>
              <TruckIcon />
              <span>
                <b>Free shipping</b>On orders over ₹1,999
              </span>
            </div>
            <div>
              <span className="perk-icon">↻</span>
              <span>
                <b>7-day returns</b>Easy & hassle-free
              </span>
            </div>
          </div>
          <div className="accordions">
            <details open>
              <summary>PRODUCT DETAILS</summary>
              <p>
                Designed for everyday versatility. Clean construction, premium
                finish and a fit made for movement.
              </p>
            </details>
            <details>
              <summary>SHIPPING & RETURNS</summary>
              <p>
                Free shipping above ₹1,999. Returns accepted within 7 days on
                eligible unused products.
              </p>
            </details>
          </div>
        </div>
      </div>
      <section className="section related">
        <div className="section-title">
          <div>
            <small>YOU MAY ALSO LIKE</small>
            <h2>COMPLETE THE LOOK</h2>
          </div>
        </div>
        <div className="product-grid">
          {related.map((x) => (
            <ProductCard key={x._id} product={x} />
          ))}
        </div>
      </section>
    </main>
  );
}
function TruckIcon() {
  return <span className="perk-icon">↗</span>;
}
