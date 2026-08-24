const categorymodel = require("../model/category");
const slugify = (s) =>
  s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const createcategory = async (req, res, next) => {
  try {
    const { name, image = "" } = req.body;
    if (!name?.trim())
      return res
        .status(400)
        .json({ success: false, message: "Category name is required" });
    const slug = slugify(name);
    if (
      await categorymodel.findOne({ $or: [{ name: name.trim() }, { slug }] })
    ) {
      return res
        .status(409)
        .json({ success: false, message: "Category already exists" });
    }
    const category = await categorymodel.create({
      name: name.trim(),
      slug,
      image,
    });
    res.status(201).json({ success: true, category });
  } catch (e) {
    next(e);
  }
};

const getcategory = async (req, res, next) => {
  try {
    const categories = await categorymodel
      .find({ status: true })
      .sort({ name: 1 });
    res.json({ success: true, count: categories.length, categories });
  } catch (e) {
    next(e);
  }
};

module.exports = { createcategory, getcategory };
