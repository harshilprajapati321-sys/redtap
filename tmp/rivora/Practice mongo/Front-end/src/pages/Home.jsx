import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Truck,
  RefreshCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import SectionTitle from "../components/SectionTitle";
import Loader from "../components/Loader";
const cats = [
  [
    "MEN",
    "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=1000&q=80",
    "men",
  ],
  [
    "WOMEN",
    "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1000&q=80",
    "women",
  ],
  [
    "FOOTWEAR",
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1000&q=80",
    "footwear",
  ],
  [
    "ACCESSORIES",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=1000&q=80",
    "accessories",
  ],
];
export default function Home() {
  const [products, setProducts] = useState([]);
  useEffect(() => {
    api("/auth/products?sort=newest")
      .then((d) => setProducts(d.products || []))
      .catch(() => {});
  }, []);
  return (
    <main>
      <section className="hero">
        <div className="hero-copy">
          <span>THE NEW STANDARD</span>
          <h1>
            EVERYDAY.
            <br />
            <i>REFINED.</i>
          </h1>
          <p>Elevated essentials. Sharp details. Made for the way you move.</p>
          <Link to="/shop" className="btn btn-light">
            SHOP NEW ARRIVALS <ArrowRight size={18} />
          </Link>
        </div>
        <div className="hero-note">SS26 / COLLECTION 01</div>
      </section>
      <section className="trust-strip">
        <div>
          <Truck />{" "}
          <span>
            <b>Free Shipping</b>On ₹1,999+
          </span>
        </div>
        <div>
          <RefreshCcw />
          <span>
            <b>Easy Returns</b>Within 7 days
          </span>
        </div>
        <div>
          <ShieldCheck />
          <span>
            <b>Secure Checkout</b>100% protected
          </span>
        </div>
        <div>
          <Sparkles />
          <span>
            <b>Premium Quality</b>Curated for you
          </span>
        </div>
      </section>
      <section className="section">
        <SectionTitle
          eyebrow="CURATED FOR YOU"
          title="SHOP BY CATEGORY"
          action={
            <Link to="/shop" className="text-link">
              VIEW ALL <ArrowRight size={15} />
            </Link>
          }
        />
        <div className="category-grid">
          {cats.map(([name, img, slug]) => (
            <Link
              to={`/shop?category=${slug}`}
              className="category-card"
              key={slug}
            >
              <img src={img} />
              <div>
                <span>EXPLORE</span>
                <h3>{name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <section className="section dark-section">
        <SectionTitle
          eyebrow="JUST DROPPED"
          title="THE LATEST EDIT"
          action={
            <Link to="/shop?sort=newest" className="text-link light">
              SHOP ALL <ArrowRight size={15} />
            </Link>
          }
        />
        {products.length ? (
          <div className="product-grid">
            {products.slice(0, 8).map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        ) : (
          <Loader />
        )}
      </section>
      <section className="statement">
        <div>
          <small>RedTape / PHILOSOPHY</small>
          <h2>
            Less noise.
            <br />
            <em>More you.</em>
          </h2>
          <p>
            We believe the best wardrobe is the one that works harder. Clean
            forms, considered fabrics and details that quietly stand out.
          </p>
          <Link to="/shop" className="btn btn-dark">
            EXPLORE THE COLLECTION <ArrowRight size={18} />
          </Link>
        </div>
      </section>
      <section className="section">
        <SectionTitle eyebrow="WHY RedTape" title="MADE TO MOVE WITH YOU" />
        <div className="feature-grid">
          <div>
            <span>01</span>
            <h3>CONSIDERED DESIGN</h3>
            <p>
              Timeless silhouettes with a modern edge, designed to stay relevant
              beyond a season.
            </p>
          </div>
          <div>
            <span>02</span>
            <h3>HONEST VALUE</h3>
            <p>
              Premium-looking essentials without the unnecessary premium. More
              style, less markup.
            </p>
          </div>
          <div>
            <span>03</span>
            <h3>EVERYDAY COMFORT</h3>
            <p>
              Thoughtful fits and easy materials that feel as good as they look
              from morning to night.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
