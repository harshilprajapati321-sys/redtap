import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2, ArrowRight, ShieldCheck } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { useToast } from "../components/Toast";
export default function Cart() {
  const { cart, cartSubtotal, updateCart, removeCart } = useStore();
  const toast = useToast();
  const nav = useNavigate();
  const shipping = cartSubtotal >= 1999 || cartSubtotal === 0 ? 0 : 99;
  const total = cartSubtotal + shipping;
  return (
    <main className="cart-page">
      <div className="page-heading">
        <small>RedTape / BAG</small>
        <h1>YOUR BAG</h1>
      </div>
      {cart.items?.length ? (
        <div className="cart-layout">
          <section className="cart-items">
            <div className="cart-count">{cart.items.length} ITEMS</div>
            {cart.items.map((item) => {
              const p = item.product;
              return (
                <div className="cart-item" key={item._id}>
                  <Link to={`/product/${p._id}`}>
                    <img src={p.image} alt={p.productname} />
                  </Link>
                  <div className="cart-item-copy">
                    <Link to={`/product/${p._id}`}>
                      <h3>{p.productname}</h3>
                    </Link>
                    <span>Size: {item.size || "—"}</span>
                    <b>₹{p.productprice.toLocaleString("en-IN")}</b>
                    <div className="cart-actions">
                      <div className="qty">
                        <button
                          onClick={() =>
                            updateCart(item._id, item.quantity - 1)
                          }
                        >
                          <Minus size={14} />
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() =>
                            updateCart(item._id, item.quantity + 1)
                          }
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button
                        className="remove"
                        onClick={() => removeCart(item._id)}
                      >
                        <Trash2 size={15} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>
          <aside className="summary">
            <h2>ORDER SUMMARY</h2>
            <div>
              <span>Subtotal</span>
              <b>₹{cartSubtotal.toLocaleString("en-IN")}</b>
            </div>
            <div>
              <span>Shipping</span>
              <b>{shipping ? "₹99" : "FREE"}</b>
            </div>
            <hr />
            <div className="total">
              <span>Total</span>
              <b>₹{total.toLocaleString("en-IN")}</b>
            </div>
            <button
              className="btn btn-dark full"
              onClick={() => nav("/checkout")}
            >
              CHECKOUT <ArrowRight size={18} />
            </button>
            <div className="secure">
              <ShieldCheck size={17} /> Secure & encrypted checkout
            </div>
          </aside>
        </div>
      ) : (
        <div className="empty cart-empty">
          <h2>Your bag is empty.</h2>
          <p>Find something you love and make it yours.</p>
          <Link to="/shop" className="btn btn-dark">
            START SHOPPING <ArrowRight size={17} />
          </Link>
        </div>
      )}
    </main>
  );
}
