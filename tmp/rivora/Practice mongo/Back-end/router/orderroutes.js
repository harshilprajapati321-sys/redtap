const express = require("express");
const { validator } = require("../controller/usercontrol");
const admin = require("../middleware/check");
const {
  createorder,
  myOrders,
  allOrders,
  updateStatus,
} = require("../controller/ordercontrol");
const router = express.Router();
router.post("/create", validator, createorder);
router.get("/my", validator, myOrders);
router.get("/all", validator, admin, allOrders);
router.patch("/:id/status", validator, admin, updateStatus);
module.exports = { O_router: router };
