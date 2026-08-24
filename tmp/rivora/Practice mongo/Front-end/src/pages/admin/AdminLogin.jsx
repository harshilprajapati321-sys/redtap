import { useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useStore } from "../../context/StoreContext";

export default function AdminLogin() {
  const { login } = useStore();
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@redtape.local");
  const [password, setPassword] = useState("Admin@123");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const d = await login({ email, password });
      if (d.user?.role !== "admin") {
        setError("This account is not an admin account.");
        return;
      }
      nav("/admin/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <main className="admin-login">
      <div className="admin-login-card">
        <div className="admin-mark">
          <ShieldCheck />
        </div>
        <span className="admin-eyebrow">REDTAPE / CONTROL CENTER</span>
        <h1>Admin Login</h1>
        <p>
          Manage products, inventory, customers, categories and orders from one
          place.
        </p>
        <form onSubmit={submit}>
          <label>
            Email
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
            />
          </label>
          <label>
            Password
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
            />
          </label>
          {error && <div className="admin-error">{error}</div>}
          <button className="admin-primary" disabled={busy}>
            {busy ? "SIGNING IN" : "ENTER DASHBOARD"} <ArrowRight size={16} />
          </button>
        </form>
        <div className="admin-demo">
          Demo admin: <b>admin@redtape.local</b> / <b>Admin@123</b>
        </div>
      </div>
    </main>
  );
}
