require("dotenv").config();
const connectDB = require("./config/db");
const Category = require("./model/category");
const Product = require("./model/productmodel");
const User = require("./model/usermodel");
const bcrypt = require("bcrypt");
const categories = [
  {
    name: "Men",
    slug: "men",
    image:
      "https://images.unsplash.com/photo-1516826957135-700dedea698c?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Women",
    slug: "women",
    image:
      "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Footwear",
    slug: "footwear",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Accessories",
    slug: "accessories",
    image:
      "https://images.unsplash.com/photo-1523779917675-b6ed3a42a561?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "New Arrivals",
    slug: "new-arrivals",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=800&q=80",
  },
];
const products = [
  [
    "AeroRun Pro Sneakers",
    1299,
    6999,
    "Footwear",
    "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
    "Premium everyday sneakers with lightweight cushioning.",
    "NEW",
  ],
  [
    "Urban Court White Sneakers",
    1499,
    7499,
    "Footwear",
    "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?auto=format&fit=crop&w=900&q=85",
    "Clean low-top sneakers built for everyday styling.",
    "HOT",
  ],
  [
    "Midnight Chelsea Boots",
    1799,
    8999,
    "Footwear",
    "https://images.unsplash.com/photo-1520639888713-7851133b1ed0?auto=format&fit=crop&w=900&q=85",
    "Sharp Chelsea boots for formal and smart-casual looks.",
    "BESTSELLER",
  ],
  [
    "Essential Oxford Shirt",
    899,
    3999,
    "Men",
    "https://images.unsplash.com/photo-1603252109303-2751441dd157?auto=format&fit=crop&w=900&q=85",
    "Crisp regular-fit shirt with a premium finish.",
    "",
  ],
  [
    "Relaxed Cargo Trousers",
    1199,
    4999,
    "Men",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85",
    "Modern relaxed cargo trousers with utility pockets.",
    "TRENDING",
  ],
  [
    "Luna Knit Dress",
    1399,
    5999,
    "Women",
    "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85",
    "Soft knit silhouette for elevated everyday dressing.",
    "NEW",
  ],
  [
    "Studio Oversized Tee",
    699,
    2499,
    "Women",
    "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=900&q=85",
    "Minimal oversized tee with a premium hand-feel.",
    "",
  ],
  [
    "Leather Crossbody Bag",
    999,
    3999,
    "Accessories",
    "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85",
    "Compact crossbody bag with clean hardware details.",
    "HOT",
  ],
  [
    "Classic Leather Belt",
    599,
    2499,
    "Accessories",
    "https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=900&q=85",
    "Reversible leather belt for everyday formal styling.",
    "",
  ],
  [
    "Velocity Runner",
    1599,
    7999,
    "Footwear",
    "https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=85",
    "Sport-inspired runner with responsive comfort.",
    "BESTSELLER",
  ],
  [
    "Minimal Hoodie",
    1099,
    3999,
    "Men",
    "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=85",
    "Heavyweight hoodie with a clean streetwear profile.",
    "",
  ],
  [
    "Sculpt High-Top Sneakers",
    1699,
    7999,
    "Women",
    "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
    "Statement high-top sneakers with a sculpted sole.",
    "TRENDING",
  ],
];
(async () => {
  await connectDB();
  for (const c of categories)
    await Category.updateOne({ slug: c.slug }, { $set: c }, { upsert: true });
  const cats = await Category.find();
  const byName = Object.fromEntries(cats.map((c) => [c.name, c._id]));
  for (const [name, price, orig, cat, image, description, badge] of products) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    await Product.updateOne(
      { slug },
      {
        $set: {
          productname: name,
          slug,
          productprice: price,
          originalPrice: orig,
          productrate: 4.5,
          category: byName[cat],
          image,
          images: [image],
          description,
          badge,
          stock: Math.floor(Math.random() * 80) + 20,
          featured: true,
          sizes: ["S", "M", "L", "XL"],
        },
      },
      { upsert: true },
    );
  }
  const adminHash = await bcrypt.hash(
    process.env.ADMIN_PASSWORD || "Admin@123",
    10,
  );
  await User.updateOne(
    { email: "admin@redtape.local" },
    {
      $set: {
        username: "RedTape Admin",
        email: "admin@redtape.local",
        password: adminHash,
        role: "admin",
      },
    },
    { upsert: true },
  );
  console.log("Seed complete. Admin: admin@redtape.local / Admin@123");
  process.exit(0);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
