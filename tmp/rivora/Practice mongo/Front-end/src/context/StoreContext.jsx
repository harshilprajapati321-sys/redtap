import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api";
const C = createContext(null);
const guestKey = "redtape_guest_cart";
export function StoreProvider({ children }) {
  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem("redtape_user") || "null"),
  );
  const [cart, setCart] = useState(() =>
    JSON.parse(localStorage.getItem(guestKey) || '{"items":[]}'),
  );
  const [wishlist, setWishlist] = useState(() =>
    JSON.parse(localStorage.getItem("redtape_wishlist") || "[]"),
  );
  const [loadingCart, setLoadingCart] = useState(false);
  useEffect(() => localStorage.setItem(guestKey, JSON.stringify(cart)), [cart]);
  useEffect(
    () => localStorage.setItem("redtape_wishlist", JSON.stringify(wishlist)),
    [wishlist],
  );
  const login = async (credentials) => {
    const d = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    localStorage.setItem("redtape_token", d.token);
    localStorage.setItem("redtape_user", JSON.stringify(d.user));
    setUser(d.user);
    await loadCart();
    return d;
  };
  const register = async (body) => {
    const d = await api("/auth/registor", {
      method: "POST",
      body: JSON.stringify(body),
    });
    localStorage.setItem("redtape_token", d.token);
    localStorage.setItem("redtape_user", JSON.stringify(d.user));
    setUser(d.user);
    await loadCart();
    return d;
  };
  const logout = () => {
    localStorage.removeItem("redtape_token");
    localStorage.removeItem("redtape_user");
    setUser(null);
    setCart({ items: [] });
  };
  const loadCart = async () => {
    if (!localStorage.getItem("redtape_token")) return;
    setLoadingCart(true);
    try {
      const d = await api("/cart");
      setCart(d.cart || { items: [] });
    } finally {
      setLoadingCart(false);
    }
  };
  useEffect(() => {
    if (user) loadCart();
  }, [user]);
  const addToCart = async (product, size = "M", quantity = 1) => {
    if (user) {
      const d = await api("/cart/add", {
        method: "POST",
        body: JSON.stringify({ product: product._id, quantity, size }),
      });
      setCart(d.cart);
      return;
    }
    setCart((c) => {
      const items = [...(c.items || [])];
      const i = items.findIndex(
        (x) => x.product?._id === product._id && x.size === size,
      );
      if (i >= 0)
        items[i] = { ...items[i], quantity: items[i].quantity + quantity };
      else items.push({ product, quantity, size, _id: `guest-${Date.now()}` });
      return { items };
    });
  };
  const updateCart = async (itemId, quantity) => {
    if (user) {
      const d = await api(`/cart/${itemId}`, {
        method: "PATCH",
        body: JSON.stringify({ quantity }),
      });
      setCart(d.cart);
    } else
      setCart((c) => ({
        ...c,
        items: c.items
          .map((i) => (i._id === itemId ? { ...i, quantity } : i))
          .filter((i) => i.quantity > 0),
      }));
  };
  const removeCart = async (itemId) => updateCart(itemId, 0);
  const clearCart = async () => {
    if (user) await api("/cart", { method: "DELETE" });
    setCart({ items: [] });
  };
  const toggleWishlist = (product) =>
    setWishlist((w) =>
      w.some((p) => p._id === product._id)
        ? w.filter((p) => p._id !== product._id)
        : [...w, product],
    );
  const cartCount = (cart.items || []).reduce((n, i) => n + i.quantity, 0);
  const cartSubtotal = (cart.items || []).reduce(
    (n, i) => n + (i.product?.productprice || 0) * i.quantity,
    0,
  );
  const value = useMemo(
    () => ({
      user,
      login,
      register,
      logout,
      cart,
      cartCount,
      cartSubtotal,
      addToCart,
      updateCart,
      removeCart,
      clearCart,
      wishlist,
      toggleWishlist,
      loadingCart,
      loadCart,
    }),
    [user, cart, wishlist, loadingCart],
  );
  return <C.Provider value={value}>{children}</C.Provider>;
}
export const useStore = () => useContext(C);
