require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { U_router } = require("./router/userrouter");
const Admin_router = require("./router/adminroutes");
const { O_router } = require("./router/orderroutes");
const C_router = require("./router/categoryroutes");
const Cart_router = require("./router/cartroutes");
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: true }));
app.get("/api/health", (req, res) =>
  res.json({ success: true, message: "Fashion store API is running" }),
);
app.use("/auth", U_router);
app.use("/order", O_router);
app.use("/category", C_router);
app.use("/cart", Cart_router);
app.use("/admin", Admin_router);
app.use((req, res) =>
  res.status(404).json({ success: false, message: "Route not found" }),
);
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(500)
    .json({ success: false, message: err.message || "Server error" });
});
const PORT = process.env.PORT || 9090;
connectDB()
  .then(() =>
    app.listen(PORT, () =>
      console.log(`Server running at http://localhost:${PORT}`),
    ),
  )
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
