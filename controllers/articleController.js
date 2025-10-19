const categoryModel = require("../models/Category");
const userModel = require("../models/User");
const newsModel = require("../models/News");
const fs = require("fs");
const path = require("path");
const createError = require("../utils/error-message");
const { validationResult } = require("express-validator");
const allArticles = async (req, res, next) => {
  try {
    let articles;
    if (req.role === "admin") {
      articles = await newsModel
        .find()
        .populate("category", "name")
        .populate("author", "fullname");
    } else {
      articles = await newsModel
        .find({ author: req.id })
        .populate("category", "name")
        .populate("author", "fullname");
    }

    res.render("admin/articles", { role: req.role, articles });
  } catch (err) {
    // console.error("Error in getAllArticles:", err);
    // res.status(500).send("Internal server error");
    next(err);
  }
};
const addArticlePage = async (req, res) => {
  const categories = await categoryModel.find({});
  res.render("admin/articles/create", {
    role: req.role,
    categories,
    errors: 0,
  });
};

const addArticle = async (req, res, next) => {
  console.log("🔍 addArticle controller hit");
  console.log("Body:", req.body);
  console.log("File:", req.file);
  req.body = Object.fromEntries(Object.entries(req.body));

  const errors = validationResult(req);
  console.log("🛑 Validation Errors:", errors.array());
  if (!errors.isEmpty()) {
    const categories = await categoryModel.find({});
    return res.render("admin/articles/create", {
      role: req.role,
      categories,
      article: req.body,
      errors: errors.array(),
    });
  }
  try {
    const { title, category, content } = req.body;
    const articleData = new newsModel({
      title,
      category,
      content,
      author: req.id,
      image: req.file ? req.file.filename : null,
    });
    console.log("✅ Article saved to DB:", articleData);
    await articleData.save();

    console.log("Article added successfully");
    res.redirect("/admin/articles");
  } catch (err) {
    console.log("Article not added");
    next(err);
  }
};

const updateArticlePage = async (req, res, next) => {
  const id = req.params.id;
  try {
    const article = await newsModel
      .findById(id)
      .populate("category", "name")
      .populate("author", "fullname");

    if (!article) {
      return next(createError("Article not found", 404));
    }

    const categories = await categoryModel.find({});
    if (!categories) {
      return res.status(404).json({ message: "Categories not found" });
    }

    const articleCategoryId =
      article?.category?._id?.toString() || article?.category?.toString();

    return res.render("admin/articles/update", {
      article,
      articleCategoryId,
      role: req.role,
      categories,
      errors: [],
    });
  } catch (err) {
    next(err);
  }
};

const updateArticle = async (req, res, next) => {
  const id = req.params.id;

  try {
    console.log("🔄 updateArticle controller hit");
    console.log("🧾 req.body:", req.body);
    console.log("📷 req.file:", req.file);

    const { title, category, content } = req.body;

    const article = await newsModel.findById(id);
    if (!article) {
      return res.status(404).send("Article not found");
    }

    if (req.role === "author" && req.id !== article.author?.toString()) {
      return res.status(401).send("Not authorized to update this article");
    }

    article.title = title;
    article.category = category;
    article.content = content;

    if (req.file) {
      if (article.image) {
        const imagePath = path.join(
          __dirname,
          "..",
          "public",
          "uploads",
          article.image
        );
        try {
          if (fs.existsSync(imagePath)) {
            fs.unlinkSync(imagePath);
            console.log("🗑️ Old image deleted:", imagePath);
          }
        } catch (fileErr) {
          console.error("⚠️ Failed to delete old image:", fileErr.message);
        }
      }
      article.image = req.file.filename;
    }

    console.log("📦 Final article before save:", article);

    try {
      await article.save();
      console.log("✅ Article saved successfully!");
    } catch (saveError) {
      console.error("❌ Error saving article:", saveError);
      return next(saveError);
    }

    console.log("➡️ Redirecting to /admin/articles...");
    return res.redirect("/admin/articles");
  } catch (err) {
    console.error("❌ Uncaught error in updateArticle:", err);
    return next(err);
  }
};

const deleteArticle = async (req, res, next) => {
  const id = req.params.id;
  try {
    const article = await newsModel.findById(id);
    if (!article) {
      return res.status(404).send("artocle not found ");
    }
    if (req.role == "author") {
      if (req.id != article.author._id) {
        return res
          .status(401)
          .send("You are not authorized to update thisarticle");
      }
    }
    try {
      const imagePath = path.join(
        __dirname,
        "..",
        "public",
        "uploads",
        article.image
      );
      fs.unlinkSync(imagePath);
    } catch (err) {
      next(err);
    }
    await newsModel.findByIdAndDelete(id);
    res.json({ success: true });
  } catch (err) {
    console.error("Error in deleteArticle:", err);
    next(err);
  }
};
module.exports = {
  allArticles,
  addArticlePage,
  addArticle,
  updateArticlePage,
  updateArticle,
  deleteArticle,
};
