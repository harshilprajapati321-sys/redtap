import { Link } from "react-router-dom";
import { Heart } from "lucide-react";
import { useStore } from "../context/StoreContext";
import ProductCard from "../components/ProductCard";
export default function Wishlist() {
  const { wishlist } = useStore();
  return (
    <main className="wishlist-page">
      <div className="page-heading">
        <small>RedTape / SAVED</small>
        <h1>WISHLIST</h1>
      </div>
      {wishlist.length ? (
        <div className="product-grid">
          {wishlist.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <Heart size={38} />
          <h2>Nothing saved yet.</h2>
          <p>Tap the heart on a product to save it here.</p>
          <Link to="/shop" className="btn btn-dark">
            EXPLORE PRODUCTS
          </Link>
        </div>
      )}
    </main>
  );
}
