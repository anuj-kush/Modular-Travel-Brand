const Category = require("../models/Category");
const AuditLog = require("../models/AuditLog");
const asyncHandler = require("../utils/asyncHandler");

const createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  await AuditLog.create({ actor: req.user._id, action: "category.create", target: category._id.toString(), after: category.toObject() });
  res.status(201).json({ category });
});
const updateCategory = asyncHandler(async (req, res) => {
  const before = await Category.findById(req.params.id);
  if (!before) return res.status(404).json({ error: { code: "CATEGORY_NOT_FOUND", message: "Category not found." } });
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  await AuditLog.create({ actor: req.user._id, action: "category.update", target: category._id.toString(), before: before.toObject(), after: category.toObject() });
  res.json({ category });
});
const deactivateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
  if (!category) return res.status(404).json({ error: { code: "CATEGORY_NOT_FOUND", message: "Category not found." } });
  await AuditLog.create({ actor: req.user._id, action: "category.deactivate", target: category._id.toString(), after: { isActive: false } });
  res.json({ success: true });
});
module.exports = { createCategory, updateCategory, deactivateCategory };
