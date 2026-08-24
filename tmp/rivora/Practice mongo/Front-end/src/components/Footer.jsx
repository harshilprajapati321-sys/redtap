import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div>
          <div className="logo footer-logo">
            RedTape<span>®</span>
          </div>
          <p>
            Modern essentials designed for everyday confidence. Premium
            silhouettes, honest pricing.
          </p>
          <div className="newsletter">
            <input placeholder="Your email address" />
            <button>JOIN</button>
          </div>
        </div>
        <div>
          <h4>SHOP</h4>
          <Link to="/shop?category=men">Men</Link>
          <Link to="/shop?category=women">Women</Link>
          <Link to="/shop?category=footwear">Footwear</Link>
          <Link to="/shop?category=accessories">Accessories</Link>
        </div>
        <div>
          <h4>HELP</h4>
          <Link to="/account">My Account</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/cart">Cart</Link>
          <span>Shipping & Returns</span>
          <Link to="/admin/login">Admin</Link>
        </div>
        <div>
          <h4>FOLLOW</h4>
          <span>Instagram</span>
          <span>Facebook</span>
          <span>Pinterest</span>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 RedTape. All rights reserved.</span>
        <span>Secure checkout • Easy returns • Premium quality</span>
      </div>
    </footer>
  );
}
