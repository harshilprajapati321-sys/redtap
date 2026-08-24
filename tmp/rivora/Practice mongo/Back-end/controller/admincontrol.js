const User = require("../model/usermodel");
const Product = require("../model/productmodel");
const Category = require("../model/category");
const Order = require("../model/ordermodel");

const dashboard = async (req, res, next) => {
  try {
    const [
      users,
      products,
      categories,
      orders,
      salesAgg,
      pendingOrders,
      lowStock,
    ] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments({ active: true }),
      Category.countDocuments({ status: true }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, total: { $sum: "$totalPrice" } } },
      ]),
      Order.countDocuments({
        status: { $in: ["pending", "confirmed", "packed", "shipped"] },
      }),
      Product.countDocuments({ active: true, stock: { $lte: 5 } }),
    ]);
    res.json({
      success: true,
      stats: {
        users,
        products,
        categories,
        orders,
        sales: salesAgg[0]?.total || 0,
        pendingOrders,
        lowStock,
      },
    });
  } catch (e) {
    next(e);
  }
};

const users = async (req, res, next) => {
  try {
    const data = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, users: data });
  } catch (e) {
    next(e);
  }
};
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!["user", "admin"].includes(role))
      return res.status(400).json({ success: false, message: "Invalid role" });
    if (String(req.user.id) === String(req.params.id) && role !== "admin")
      return res
        .status(400)
        .json({
          success: false,
          message: "You cannot remove your own admin access",
        });
    const u = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true },
    ).select("-password");
    if (!u)
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    res.json({ success: true, user: u });
  } catch (e) {
    next(e);
  }
};

const products = async (req, res, next) => {
  try {
    const data = await Product.find()
      .populate("category", "name slug")
      .sort({ createdAt: -1 });
    res.json({ success: true, products: data });
  } catch (e) {
    next(e);
  }
};
const categories = async (req, res, next) => {
  try {
    const data = await Category.find().sort({ createdAt: -1 });
    res.json({ success: true, categories: data });
  } catch (e) {
    next(e);
  }
};
const addCategory = async (req, res, next) => {
  try {
    const { name, image = "" } = req.body;
    if (!name?.trim())
      return res
        .status(400)
        .json({ success: false, message: "Category name is required" });
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const c = await Category.create({
      name: name.trim(),
      slug,
      image,
      status: true,
    });
    res.status(201).json({ success: true, category: c });
  } catch (e) {
    if (e.code === 11000)
      return res
        .status(409)
        .json({ success: false, message: "Category already exists" });
    next(e);
  }
};
const updateCategory = async (req, res, next) => {
  try {
    const { name, image, status } = req.body;
    const patch = {};
    if (name !== undefined) {
      patch.name = name.trim();
      patch.slug = name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
    }
    if (image !== undefined) patch.image = image;
    if (status !== undefined) patch.status = status;
    const c = await Category.findByIdAndUpdate(req.params.id, patch, {
      new: true,
      runValidators: true,
    });
    if (!c)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    res.json({ success: true, category: c });
  } catch (e) {
    next(e);
  }
};
const deleteCategory = async (req, res, next) => {
  try {
    const c = await Category.findByIdAndUpdate(
      req.params.id,
      { status: false },
      { new: true },
    );
    if (!c)
      return res
        .status(404)
        .json({ success: false, message: "Category not found" });
    res.json({ success: true, category: c });
  } catch (e) {
    next(e);
  }
};
module.exports = {
  dashboard,
  users,
  updateUserRole,
  products,
  categories,
  addCategory,
  updateCategory,
  deleteCategory,
};
