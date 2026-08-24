import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreditCard, Wallet, Truck, CheckCircle2 } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { api } from "../lib/api";
import { useToast } from "../components/Toast";
export default function Checkout() {
  const { cart, cartSubtotal, clearCart, user } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const [payment, setPayment] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    fullName: user?.username || "",
    phone: "",
    address: "",
    city: "",
    pincode: "",
    state: "Gujarat",
  });
  const shipping = cartSubtotal >= 1999 ? 0 : 99;
  const total = cartSubtotal + shipping;
  if (!cart.items?.length)
    return (
      <div className="empty">
        <h2>Your bag is empty.</h2>
      </div>
    );
  const submit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast("Please sign in before checkout", "error");
      return nav("/login", { state: { from: "/checkout" } });
    }
    setLoading(true);
    try {
      const d = await api("/order/create", {
        method: "POST",
        body: JSON.stringify({
          items: cart.items.map((i) => ({
            product: i.product._id,
            quantity: i.quantity,
            size: i.size,
          })),
          shippingAddress: form,
          paymentMethod: payment,
        }),
      });
      await clearCart();
      toast("Order placed successfully");
      nav(`/orders?success=${d.order._id}`);
    } catch (e) {
      toast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };
  return (
    <main className="checkout-page">
      <div className="page-heading">
        <small>RedTape / CHECKOUT</small>
        <h1>CHECKOUT</h1>
      </div>
      <form className="checkout-layout" onSubmit={submit}>
        <section>
          <div className="checkout-card">
            <h2>01 / DELIVERY DETAILS</h2>
            <div className="form-grid">
              <label>
                FULL NAME
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                />
              </label>
              <label>
                PHONE NUMBER
                <input
                  required
                  pattern="[0-9]{10}"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="span-2">
                ADDRESS
                <input
                  required
                  value={form.address}
                  onChange={(e) =>
                    setForm({ ...form, address: e.target.value })
                  }
                />
              </label>
              <label>
                CITY
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </label>
              <label>
                STATE
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </label>
              <label>
                PINCODE
                <input
                  required
                  pattern="[0-9]{6}"
                  value={form.pincode}
                  onChange={(e) =>
                    setForm({ ...form, pincode: e.target.value })
                  }
                />
              </label>
            </div>
          </div>
          <div className="checkout-card">
            <h2>02 / PAYMENT</h2>
            <div className="payments">
              <button
                type="button"
                className={payment === "cod" ? "pay selected" : "pay"}
                onClick={() => setPayment("cod")}
              >
                <Truck />
                <span>
                  <b>Cash on Delivery</b>Pay when your order arrives
                </span>
                <i />
              </button>
              <button
                type="button"
                className={payment === "upi" ? "pay selected" : "pay"}
                onClick={() => setPayment("upi")}
              >
                <Wallet />
                <span>
                  <b>UPI</b>Google Pay, PhonePe, Paytm
                </span>
                <i />
              </button>
              <button
                type="button"
                className={payment === "card" ? "pay selected" : "pay"}
                onClick={() => setPayment("card")}
              >
                <CreditCard />
                <span>
                  <b>Card</b>Credit / Debit Card
                </span>
                <i />
              </button>
            </div>
            <p className="payment-note">
              Online payments are represented as a secure demo flow. Connect
              Razorpay/Stripe keys for live payments.
            </p>
          </div>
        </section>
        <aside className="summary">
          <h2>ORDER SUMMARY</h2>
          {cart.items.map((i) => (
            <div className="mini-item" key={i._id}>
              <img src={i.product.image} />
              <span>
                {i.product.productname}
                <small>
                  Qty {i.quantity} • {i.size}
                </small>
              </span>
              <b>
                ₹{(i.product.productprice * i.quantity).toLocaleString("en-IN")}
              </b>
            </div>
          ))}
          <hr />
          <div>
            <span>Subtotal</span>
            <b>₹{cartSubtotal.toLocaleString("en-IN")}</b>
          </div>
          <div>
            <span>Shipping</span>
            <b>{shipping ? "₹99" : "FREE"}</b>
          </div>
          <div className="total">
            <span>Total</span>
            <b>₹{total.toLocaleString("en-IN")}</b>
          </div>
          <button disabled={loading} className="btn btn-dark full">
            {loading ? "PLACING ORDER..." : "PLACE ORDER"}
          </button>
          <div className="secure">
            <CheckCircle2 size={17} /> You can track your order after purchase
          </div>
        </aside>
      </form>
    </main>
  );
}
