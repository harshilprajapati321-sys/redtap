import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import { useToast } from "../components/Toast";
export default function Auth({ mode = "login" }) {
  const isLogin = mode === "login";
  const [form, setForm] = useState(
    isLogin
      ? { email: "", password: "" }
      : { username: "", email: "", password: "" },
  );
  const { login, register } = useStore();
  const nav = useNavigate();
  const toast = useToast();
  const loc = useLocation();
  const submit = async (e) => {
    e.preventDefault();
    try {
      await (isLogin ? login(form) : register(form));
      toast(isLogin ? "Welcome back!" : "Account created!");
      nav(loc.state?.from || "/");
    } catch (e) {
      toast(e.message, "error");
    }
  };
  return (
    <main className="auth-page">
      <div className="auth-panel">
        <div className="auth-brand">
          RedTape<span>®</span>
        </div>
        <small>{isLogin ? "WELCOME BACK" : "CREATE YOUR ACCOUNT"}</small>
        <h1>{isLogin ? "Sign in." : "Join RedTape."}</h1>
        <p>
          {isLogin
            ? "Access your orders, wishlist and faster checkout."
            : "Save your favourites and enjoy a faster checkout experience."}
        </p>
        <form onSubmit={submit}>
          {!isLogin && (
            <label>
              FULL NAME
              <input
                required
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                placeholder="Your name"
              />
            </label>
          )}
          <label>
            EMAIL
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
            />
          </label>
          <label>
            PASSWORD
            <input
              required
              minLength="6"
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="••••••••"
            />
          </label>
          <button className="btn btn-dark auth-btn">
            {isLogin ? "SIGN IN" : "CREATE ACCOUNT"}
          </button>
        </form>
        <div className="auth-switch">
          {isLogin ? "New to RedTape?" : "Already have an account?"}{" "}
          <Link to={isLogin ? "/register" : "/login"}>
            {isLogin ? "Create account" : "Sign in"}
          </Link>
        </div>
      </div>
    </main>
  );
}
