const Order = require("../model/ordermodel");
const Product = require("../model/productmodel");
const Cart = require("../model/cartmodel");

const createorder = async (req, res, next) => {
  try {
    const { items, shippingAddress, paymentMethod = "cod" } = req.body;
    if (!Array.isArray(items) || !items.length)
      return res.status(400).json({ success: false, message: "Cart is empty" });
    if (
      !shippingAddress?.fullName ||
      !shippingAddress?.phone ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.pincode
    )
      return res
        .status(400)
        .json({
          success: false,
          message: "Complete shipping address is required",
        });
    const orderItems = [];
    let subtotal = 0;
    for (const item of items) {
      const p = await Product.findById(item.product);
      if (!p || !p.active)
        return res
          .status(404)
          .json({ success: false, message: "A product is unavailable" });
      const qty = Number(item.quantity);
      if (!qty || qty < 1 || p.stock < qty)
        return res
          .status(400)
          .json({
            success: false,
            message: `Insufficient stock for ${p.productname}`,
          });
      subtotal += p.productprice * qty;
      orderItems.push({
        product: p._id,
        name: p.productname,
        image: p.image,
        price: p.productprice,
        quantity: qty,
        size: item.size || "",
      });
      p.stock -= qty;
      await p.save();
    }
    const shipping = subtotal >= 1999 ? 0 : 99;
    const discount = Number(req.body.discount || 0);
    const total = Math.max(0, subtotal + shipping - discount);
    const order = await Order.create({
      user: req.user.id,
      items: orderItems,
      subtotal,
      shipping,
      discount,
      totalPrice: total,
      paymentMethod,
      paymentStatus: paymentMethod === "cod" ? "pending" : "paid",
      status: "confirmed",
      shippingAddress,
    });
    await Cart.findOneAndUpdate({ user: req.user.id }, { items: [] });
    res
      .status(201)
      .json({ success: true, message: "Order placed successfully", order });
  } catch (e) {
    next(e);
  }
};
const myOrders = async (req, res, next) => {
  try {
    res.json({
      success: true,
      orders: await Order.find({ user: req.user.id })
        .populate("items.product")
        .sort({ createdAt: -1 }),
    });
  } catch (e) {
    next(e);
  }
};
const allOrders = async (req, res, next) => {
  try {
    res.json({
      success: true,
      orders: await Order.find()
        .populate("user", "username email")
        .sort({ createdAt: -1 }),
    });
  } catch (e) {
    next(e);
  }
};
const updateStatus = async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true },
    );
    if (!order)
      return res
        .status(404)
        .json({ success: false, message: "Order not found" });
    res.json({ success: true, order });
  } catch (e) {
    next(e);
  }
};
module.exports = { createorder, myOrders, allOrders, updateStatus };
