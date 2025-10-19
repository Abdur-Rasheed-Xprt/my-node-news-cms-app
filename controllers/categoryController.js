//const categoryModel = require("../models/categoryModel");
const categoryModel = require("../models/Category"); // ✅ Match the actual filename
const { validationResult } = require("express-validator");
const createError = require("../utils/error-message");
const newsModel = require("../models/News");
const allCategory = async (req, res) => {
  const categories = await categoryModel.find();
  res.render("admin/categories/index", { categories, role: req.role });
};

const addCategoryPage = async (req, res) => {
  res.render("admin/categories/create", { role: req.role, errors: 0 });
};
const addCategory = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // return res.status(422).json({ errors: errors.array() });
    return res.render("admin/categories/create", {
      role: req.role,
      errors: errors.array(),
    });
  }
  try {
    await categoryModel.create(req.body);
    res.redirect("/admin/category");
  } catch (err) {
    next(err);
  }
};

const updateCategoryPage = async (req, res, next) => {
  const id = req.params.id;
  try {
    const category = await categoryModel.findById(id);
    if (!category) {
      return next(createError("Category not found", 404));
    }
    res.render("admin/categories/update", {
      category,
      role: req.role,
      errors: 0,
    });
  } catch (err) {
    next(err);
  }
};

const deleteCategory = async (req, res, next) => {
  const id = req.params.id;
  try {
    const category = await categoryModel.findById(id);
    if (!category) {
      return next(createError("Category not found", 404));
    }
    const articles = await newsModel.find({ category: id });
    if (articles.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Category is associated with an article",
      });
    }
    await category.deleteOne();
    res.status(200).json({ message: "Category deleted successfully" });
  } catch (err) {
    next(err);
  }
};
const updateCategory = async (req, res, next) => {
  const id = req.params.id;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // return res.status(422).json({ errors: errors.array() });
    const category = await categoryModel.findById(id);
    return res.render("admin/categories/create", {
      category,
      role: req.role,
      errors: errors.array(),
    });
  }
  try {
    const category = await categoryModel.findById(id);
    if (!category) {
      return next(createError("Category not found", 404));
    }
    category.name = req.body.name;
    category.description = req.body.description;
    await category.save();
    res.redirect("/admin/category");
  } catch (err) {
    next(err);
  }
};

module.exports = {
  allCategory,
  addCategoryPage,
  addCategory,
  updateCategoryPage,
  updateCategory,
  deleteCategory,
};
