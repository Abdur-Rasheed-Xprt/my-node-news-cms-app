const mongoose = require("mongoose");

const categoryModel = require("../models/Category");
const commentModel = require("../models/Comment");
const settingModel = require("../models/Setting");
const newsModel = require("../models/News");
const userModel = require("../models/User");

const loadCommonData = async (req, res, next) => {
  try {
    const settings = await settingModel.findOne();
    if (!settings) {
      return res.status(404).send("Settings not found");
    }
    const latestNews = await newsModel
      .find()
      .populate("category", "name slug")
      .populate("author", "fullname")
      .sort({ createdAt: -1 })
      .limit(5);
    const categroriesInUse = await newsModel.distinct("category");
    const categories = await categoryModel.find({
      _id: { $in: categroriesInUse },
    });
    res.locals.latestNews = latestNews;
    res.locals.categories = categories;
    res.locals.settings = settings;
    next();
  } catch (err) {
    next(err);
  }
};
module.exports = loadCommonData;
