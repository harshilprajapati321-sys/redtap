const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    productname: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, sparse: true },
    productprice: { type: Number, required: true, min: 0 },
    originalPrice: { type: Number, default: 0, min: 0 },
    productrate: { type: Number, default: 4.5, min: 0, max: 5 },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "category",
      required: true,
    },
    image: { type: String, required: true },
    images: [{ type: String }],
    description: { type: String, default: "" },
    sizes: [{ type: String }],
    stock: { type: Number, default: 10, min: 0 },
    badge: { type: String, default: "" },
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

productSchema.virtual("discount").get(function () {
  if (!this.originalPrice || this.originalPrice <= this.productprice) return 0;
  return Math.round(
    ((this.originalPrice - this.productprice) / this.originalPrice) * 100,
  );
});
productSchema.set("toJSON", { virtuals: true });

module.exports = mongoose.model("product", productSchema);
