import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Package, CheckCircle2, Clock3, Truck } from "lucide-react";
import { api } from "../lib/api";
import Loader from "../components/Loader";
export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  useEffect(() => {
    api("/order/my")
      .then((d) => setOrders(d.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  return (
    <main className="orders-page">
      <div className="page-heading">
        <small>RedTape / ACCOUNT</small>
        <h1>MY ORDERS</h1>
        {params.get("success") && (
          <div className="order-success">
            <CheckCircle2 size={18} /> Order placed successfully. Thank you for
            shopping with RedTape.
          </div>
        )}
      </div>
      {loading ? (
        <Loader />
      ) : orders.length ? (
        <div className="orders-list">
          {orders.map((o) => (
            <div className="order-card" key={o._id}>
              <div className="order-top">
                <span>ORDER #{o._id.slice(-8).toUpperCase()}</span>
                <b className={`status ${o.status}`}>{o.status}</b>
              </div>
              <div className="order-products">
                {o.items.map((i, idx) => (
                  <div key={idx}>
                    <img src={i.image} />
                    <span>
                      {i.name}
                      <small>
                        Qty {i.quantity} • {i.size || "Standard"}
                      </small>
                    </span>
                  </div>
                ))}
              </div>
              <div className="order-bottom">
                <span>
                  {new Date(o.createdAt).toLocaleDateString("en-IN")} •{" "}
                  {o.paymentMethod.toUpperCase()}
                </span>
                <strong>₹{o.totalPrice.toLocaleString("en-IN")}</strong>
              </div>
              <div className="tracking">
                <span>
                  <CheckCircle2 /> Confirmed
                </span>
                <span>
                  <Clock3 /> Processing
                </span>
                <span>
                  <Truck /> Delivered
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Package />
          <h2>No orders yet.</h2>
          <Link to="/shop" className="btn btn-dark">
            START SHOPPING
          </Link>
        </div>
      )}
    </main>
  );
}
