import { Heart, ShoppingBag, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { useToast } from "./Toast";
export default function ProductCard({ product }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const toast = useToast();
  const wished = wishlist.some((p) => p._id === product._id);
  const discount =
    product.discount ||
    Math.round((1 - product.productprice / product.originalPrice) * 100) ||
    0;
  const add = async () => {
    try {
      await addToCart(product, product.sizes?.[0] || "M", 1);
      toast("Added to bag");
    } catch (e) {
      toast(e.message, "error");
    }
  };
  return (
    <article className="product-card">
      <div className="product-image">
        <Link to={`/product/${product._id}`}>
          <img src={product.image} alt={product.productname} />
        </Link>
        {product.badge && <span className="badge">{product.badge}</span>}
        <button
          className={`wish ${wished ? "active" : ""}`}
          onClick={() => toggleWishlist(product)}
        >
          <Heart fill={wished ? "currentColor" : "none"} />
        </button>
        <button className="quick-add" onClick={add}>
          <ShoppingBag size={16} /> QUICK ADD
        </button>
      </div>
      <div className="product-info">
        <Link to={`/product/${product._id}`} className="product-name">
          {product.productname}
        </Link>
        <div className="rating">
          <Star size={13} fill="currentColor" /> {product.productrate || 4.5}
        </div>
        <div className="price">
          <strong>₹{product.productprice.toLocaleString("en-IN")}</strong>
          {product.originalPrice > product.productprice && (
            <>
              <del>₹{product.originalPrice.toLocaleString("en-IN")}</del>
              <em>{discount}% OFF</em>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
