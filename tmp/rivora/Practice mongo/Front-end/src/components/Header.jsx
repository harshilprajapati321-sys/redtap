import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useStore } from "../context/StoreContext";
export default function Header() {
  const { cartCount, wishlist, user } = useStore();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav = useNavigate();
  const submit = (e) => {
    e.preventDefault();
    if (q.trim()) nav(`/shop?q=${encodeURIComponent(q.trim())}`);
    setOpen(false);
  };
  return (
    <>
      <div className="topbar">
        FREE SHIPPING ON ORDERS OVER ₹1,999 <span>•</span> EASY 7-DAY RETURNS
      </div>
      <header className="header">
        <button className="mobile-menu" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
        <Link to="/" className="logo">
          RedTape<span>®</span>
        </Link>
        <nav className={open ? "nav open" : "nav"}>
          <Link to="/shop?category=men" onClick={() => setOpen(false)}>
            MEN
          </Link>
          <Link to="/shop?category=women" onClick={() => setOpen(false)}>
            WOMEN
          </Link>
          <Link to="/shop?category=footwear" onClick={() => setOpen(false)}>
            FOOTWEAR
          </Link>
          <Link to="/shop?category=accessories" onClick={() => setOpen(false)}>
            ACCESSORIES
          </Link>
          <Link
            className="sale-link"
            to="/shop?sort=priceLow"
            onClick={() => setOpen(false)}
          >
            SALE
          </Link>
        </nav>
        <div className="head-actions">
          <form className="search" onSubmit={submit}>
            <Search size={18} />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search products..."
            />
          </form>
          <Link to="/wishlist" className="icon-btn">
            <Heart />
            <b>{wishlist.length}</b>
          </Link>
          <Link
            to={
              user?.role === "admin"
                ? "/admin/dashboard"
                : user
                  ? "/account"
                  : "/login"
            }
            className="icon-btn desktop-only"
          >
            <UserRound />
          </Link>
          <Link to="/cart" className="icon-btn">
            <ShoppingBag />
            <b>{cartCount}</b>
          </Link>
        </div>
      </header>
    </>
  );
}
