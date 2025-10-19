const mongoose = require("mongoose");

const categoryModel = require("../models/Category");
const commentModel = require("../models/Comment");
const paginate = require("../utils/paginate"); // Import the paginate function from the pagination
const settingModel = require("../models/Setting");
const newsModel = require("../models/News");
const userModel = require("../models/User");
const createError = require("../utils/error-message");
const index = async (req, res) => {
  const paginatedNews = await paginate(newsModel, {}, req.query, {
    populate: [
      { path: "category", select: "name slug" },
      { path: "author", select: "fullname" },
    ],
    sort: "-createdAt",
  });

  res.render("index", { paginatedNews, query: req.query });
};
const articlesByCategory = async (req, res, next) => {
  try {
    const { slug } = req.params;

    // 1. Find the category by slug
    const category = await categoryModel.findOne({ slug });
    if (!category) {
      return next(createError("Category not found", 404));
    }

    const paginatedNews = await paginate(
      newsModel,
      { category: category._id },
      req.query,
      {
        populate: [
          { path: "category", select: "name slug" },
          { path: "author", select: "fullname" },
        ],
        sort: "-createdAt",
      }
    );
    // 5. Render the view with the fetched data
    res.render("category", { paginatedNews, category, query: req.query });
  } catch (err) {
    console.error("Error in articlesByCategory:", err);
    res.status(500).send("Internal Server Error");
  }
};

const singleArticle = async (req, res, next) => {
  const newsId = req.params.id;

  // ❗ Validate ObjectId before querying
  if (!mongoose.Types.ObjectId.isValid(newsId)) {
    // Optional: render a 404 page or pass to error handler
    return res.status(400).render("errors", {
      message: "Invalid news ID format",
      status: 400,
    });
  }
  const singleNews = await newsModel
    .findById(req.params.id)
    .populate("category", { name: 1, slug: 1 })
    .populate("author", "fullname")
    .sort({ createdAt: -1 });

  // Validate ID
  if (!mongoose.Types.ObjectId.isValid(singleNews)) {
    return res.status(400).send("Invalid news ID format");
  }

  const comments = await commentModel
    .find({
      article: req.params.id,
      status: "pending",
    })
    .sort({ createdAt: -1 });
  // res.json({ singleNews, comments });

  res.render("single", { singleNews, comments });
};
const search = async (req, res, next) => {
  const searchQuery = req.query.search;

  const paginatedNews = await paginate(
    newsModel,
    {
      title: { $regex: searchQuery, $options: "i" },
      content: { $regex: searchQuery, $options: "i" },
    },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
      sort: "-createdAt",
    }
  );

  res.render("search", { paginatedNews, searchQuery, query: req.query });
};
const author = async (req, res, next) => {
  const author = await userModel.findOne(req.params._id);
  if (!author) {
    return next(createError("Author not found", 404));
  }
  const paginatedNews = await paginate(
    newsModel,
    { author: req.params.name },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" },
      ],
      sort: "-createdAt",
    }
  );

  res.render("author", { paginatedNews, author, query: req.query });
};
const addComment = async (req, res, next) => {
  try {
    const { name, email, content } = req.body;
    const comment = new commentModel({
      name,
      email,
      content,
      article: req.params.id,
    });
    await comment.save();
    res.redirect(`/single/${req.params.id}`);
  } catch (err) {
    console.error("Error in addComment:", err);

    return next(createError("Error adding comment", 500));
  }
};

module.exports = {
  index,
  articlesByCategory,
  singleArticle,
  search,
  author,
  addComment,
};
