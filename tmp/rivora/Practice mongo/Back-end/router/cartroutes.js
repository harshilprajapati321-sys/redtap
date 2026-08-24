const express = require("express");
const { validator } = require("../controller/usercontrol");
const {
  getCart,
  addCart,
  updateCart,
  removeCart,
  clearCart,
} = require("../controller/cartcontrol");
const router = express.Router();
router.get("/", validator, getCart);
router.post("/add", validator, addCart);
router.patch("/:itemId", validator, updateCart);
router.delete("/:itemId", validator, removeCart);
router.delete("/", validator, clearCart);
module.exports = router;
