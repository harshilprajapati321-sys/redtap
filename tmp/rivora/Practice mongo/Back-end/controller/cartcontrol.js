const Cart = require("../model/cartmodel");
const Product = require("../model/productmodel");

const getCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id }).populate(
      "items.product",
    );
    res.json({ success: true, cart: cart || { items: [] } });
  } catch (e) {
    next(e);
  }
};
const addCart = async (req, res, next) => {
  try {
    const { product, quantity = 1, size = "" } = req.body;
    const p = await Product.findById(product);
    if (!p || !p.active)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    if (p.stock < quantity)
      return res
        .status(400)
        .json({ success: false, message: "Not enough stock" });
    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = await Cart.create({ user: req.user.id, items: [] });
    const item = cart.items.find(
      (i) => i.product.toString() === product && i.size === size,
    );
    if (item) item.quantity += Number(quantity);
    else cart.items.push({ product, quantity: Number(quantity), size });
    await cart.save();
    await cart.populate("items.product");
    res.json({ success: true, cart });
  } catch (e) {
    next(e);
  }
};
const updateCart = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user.id });
    const item = cart?.items.id(req.params.itemId);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Cart item not found" });
    if (quantity < 1) item.deleteOne();
    else item.quantity = Number(quantity);
    await cart.save();
    await cart.populate("items.product");
    res.json({ success: true, cart });
  } catch (e) {
    next(e);
  }
};
const removeCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user.id });
    if (cart) {
      const item = cart.items.id(req.params.itemId);
      if (item) item.deleteOne();
      await cart.save();
      await cart.populate("items.product");
    }
    res.json({ success: true, cart: cart || { items: [] } });
  } catch (e) {
    next(e);
  }
};
const clearCart = async (req, res, next) => {
  try {
    await Cart.findOneAndUpdate(
      { user: req.user.id },
      { items: [] },
      { upsert: true },
    );
    res.json({ success: true, message: "Cart cleared" });
  } catch (e) {
    next(e);
  }
};
module.exports = { getCart, addCart, updateCart, removeCart, clearCart };
