const express = require("express");
const { validator } = require("../controller/usercontrol");
const admin = require("../middleware/check");
const {
  dashboard,
  users,
  updateUserRole,
  products,
  categories,
  addCategory,
  updateCategory,
  deleteCategory,
} = require("../controller/admincontrol");
const { add, update, Delete } = require("../controller/product");
const router = express.Router();
router.use(validator, admin);
router.get("/dashboard", dashboard);
router.get("/users", users);
router.patch("/users/:id/role", updateUserRole);
router.get("/products", products);
router.post("/products", add);
router.patch("/products/:id", update);
router.delete("/products/:id", Delete);
router.get("/categories", categories);
router.post("/categories", addCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);
module.exports = router;
