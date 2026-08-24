const express = require("express");
const { createcategory, getcategory } = require("../controller/category");
const { validator } = require("../controller/usercontrol");
const admin = require("../middleware/check");
const router = express.Router();
router.get("/", getcategory);
router.post("/add", validator, admin, createcategory);
module.exports = router;
