import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { SlidersHorizontal, X } from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import Loader from "../components/Loader";
export default function Shop() {
  const [params, setParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mobileFilter, setMobileFilter] = useState(false);
  const [error, setError] = useState("");
  const category = params.get("category") || "";
  const q = params.get("q") || "";
  const sort = params.get("sort") || "newest";
  useEffect(() => {
    api("/category")
      .then((d) => setCats(d.categories || []))
      .catch(() => {});
  }, []);
  useEffect(() => {
    setLoading(true);
    setError("");
    api(
      `/auth/products?${new URLSearchParams({ ...(category ? { category } : {}), ...(q ? { q } : {}), sort })}`,
    )
      .then((d) => setProducts(d.products || []))
      .catch((e) => {
        setProducts([]);
        setError(e.message || "Unable to load products");
      })
      .finally(() => setLoading(false));
  }, [category, q, sort]);
  const set = (k, v) => {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p);
  };
  return (
    <main className="shop-page">
      <div className="shop-head">
        <div>
          <small>RedTape / SHOP</small>
          <h1>
            {q
              ? `SEARCH: ${q}`
              : category
                ? category.toUpperCase()
                : "ALL PRODUCTS"}
          </h1>
          <p>{products.length} products curated for your wardrobe.</p>
        </div>
        <button className="filter-toggle" onClick={() => setMobileFilter(true)}>
          <SlidersHorizontal size={17} /> FILTER & SORT
        </button>
      </div>
      <div className="shop-layout">
        <aside className={mobileFilter ? "filters mobile-open" : "filters"}>
          <button
            className="filter-close"
            onClick={() => setMobileFilter(false)}
          >
            <X />
          </button>
          <div>
            <h4>CATEGORIES</h4>
            {cats.map((c) => (
              <button
                className={category === c.slug ? "selected" : ""}
                key={c._id}
                onClick={() => {
                  set("category", c.slug);
                  setMobileFilter(false);
                }}
              >
                {c.name}
              </button>
            ))}
            <button
              onClick={() => {
                set("category", "");
                setMobileFilter(false);
              }}
            >
              All Products
            </button>
          </div>
          <div>
            <h4>SORT BY</h4>
            {[
              ["newest", "Newest"],
              ["priceLow", "Price: Low to High"],
              ["priceHigh", "Price: High to Low"],
              ["rating", "Top Rated"],
            ].map(([v, l]) => (
              <button
                className={sort === v ? "selected" : ""}
                key={v}
                onClick={() => {
                  set("sort", v);
                  setMobileFilter(false);
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </aside>
        <section className="shop-results">
          {loading ? (
            <Loader />
          ) : error ? (
            <div className="empty">
              <h2>Could not load products</h2>
              <p>{error}</p>
              <Link to="/shop" className="btn btn-dark">
                RETRY
              </Link>
            </div>
          ) : products.length ? (
            <div className="product-grid">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          ) : (
            <div className="empty">
              <h2>No products found</h2>
              <p>Try another search or category.</p>
              <Link to="/shop" className="btn btn-dark">
                VIEW ALL
              </Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
