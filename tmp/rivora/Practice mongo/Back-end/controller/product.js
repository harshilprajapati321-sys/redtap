const mongoose = require("mongoose");
const productmodel = require("../model/productmodel");
const Category = require("../model/category");

const add = async (req, res, next) => {
  try {
    const product = await productmodel.create(req.body);
    const populated = await productmodel
      .findById(product._id)
      .populate("category", "name slug");
    res.status(201).json({ success: true, product: populated });
  } catch (e) {
    next(e);
  }
};

const get = async (req, res, next) => {
  try {
    const { category, q, sort = "newest", min = 0, max = 999999 } = req.query;
    const filter = {
      active: true,
      productprice: { $gte: Number(min) || 0, $lte: Number(max) || 999999 },
    };

    // Frontend can send category slug, name, or Mongo ObjectId.
    if (category && category.trim()) {
      const value = category.trim();
      let catId = null;
      if (mongoose.Types.ObjectId.isValid(value)) {
        catId = value;
      } else {
        const cat = await Category.findOne({
          $or: [
            { slug: value.toLowerCase() },
            {
              name: new RegExp(
                `^${value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
                "i",
              ),
            },
          ],
          status: true,
        }).select("_id");
        if (!cat) return res.json({ success: true, count: 0, products: [] });
        catId = cat._id;
      }
      filter.category = catId;
    }

    if (q && q.trim()) {
      const safeQ = q.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = [
        { productname: { $regex: safeQ, $options: "i" } },
        { description: { $regex: safeQ, $options: "i" } },
      ];
    }

    const sortMap = {
      priceLow: { productprice: 1 },
      priceHigh: { productprice: -1 },
      rating: { productrate: -1, createdAt: -1 },
      newest: { createdAt: -1 },
    };

    const products = await productmodel
      .find(filter)
      .populate("category", "name slug")
      .sort(sortMap[sort] || sortMap.newest);

    res.json({ success: true, count: products.length, products });
  } catch (e) {
    next(e);
  }
};

const one = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product id" });
    }
    const p = await productmodel
      .findOne({ _id: id, active: true })
      .populate("category", "name slug");
    if (!p)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    res.json({ success: true, product: p });
  } catch (e) {
    next(e);
  }
};

const update = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product id" });
    }
    const p = await productmodel
      .findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      })
      .populate("category", "name slug");
    if (!p)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    res.json({ success: true, product: p });
  } catch (e) {
    next(e);
  }
};

const Delete = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid product id" });
    }
    const p = await productmodel
      .findByIdAndUpdate(req.params.id, { active: false }, { new: true })
      .populate("category", "name slug");
    if (!p)
      return res
        .status(404)
        .json({ success: false, message: "Product not found" });
    res.json({ success: true, product: p });
  } catch (e) {
    next(e);
  }
};

module.exports = { add, get, one, update, Delete };
