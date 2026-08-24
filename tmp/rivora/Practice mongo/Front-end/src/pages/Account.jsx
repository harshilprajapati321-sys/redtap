import { Link, useNavigate } from "react-router-dom";
import { UserRound, Package, Heart, LogOut, ChevronRight } from "lucide-react";
import { useStore } from "../context/StoreContext";
export default function Account() {
  const { user, logout, wishlist, cartCount } = useStore();
  const nav = useNavigate();
  if (!user)
    return (
      <div className="empty">
        <UserRound size={38} />
        <h2>Sign in to your account.</h2>
        <Link to="/login" className="btn btn-dark">
          SIGN IN
        </Link>
      </div>
    );
  return (
    <main className="account-page">
      <div className="account-hero">
        <small>RedTape / ACCOUNT</small>
        <h1>HELLO, {user.username?.split(" ")[0]?.toUpperCase()}.</h1>
        <p>{user.email}</p>
      </div>
      <div className="account-grid">
        <Link to="/orders" className="account-card">
          <Package />
          <span>
            <b>MY ORDERS</b>Track and view your purchases
          </span>
          <ChevronRight />
        </Link>
        <Link to="/wishlist" className="account-card">
          <Heart />
          <span>
            <b>WISHLIST</b>
            {wishlist.length} saved items
          </span>
          <ChevronRight />
        </Link>
        <Link to="/cart" className="account-card">
          <span className="account-number">{cartCount}</span>
          <span>
            <b>MY BAG</b>Items ready for checkout
          </span>
          <ChevronRight />
        </Link>
        <button
          className="account-card logout"
          onClick={() => {
            logout();
            nav("/");
          }}
        >
          <LogOut />
          <span>
            <b>SIGN OUT</b>Log out of this device
          </span>
          <ChevronRight />
        </button>
      </div>
    </main>
  );
}
