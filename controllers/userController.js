const userModel = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { validationResult } = require("express-validator");
const newsModel = require("../models/News");
const categoryModel = require("../models/Category");
const settingModel = require("../models/Setting");
const fs = require("fs");
dotenv.config();
const loginPage = async (req, res) => {
  res.render("admin/login", { layout: false, errors: 0 });
};

const adminLogin = async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // return res.status(422).json({ errors: errors.array() });
    return res.render("admin/login", { layout: false, errors: errors.array() });
  }

  const { username, password } = req.body;

  try {
    const user = await userModel.findOne({ username });

    if (!user) {
      return res.render("admin/login", {
        layout: false,
        errors: [{ msg: "Invalid username or password" }],
      });
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      return res.render("admin/login", {
        layout: false,
        errors: [{ msg: "Invalid username or password" }],
      });
    }

    const jwtData = { id: user._id, fullname: user.fullname, role: user.role };
    //console.log("JWT SECRET_KEY:", process.env.SECRET_KEY);

    const token = jwt.sign(jwtData, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });
    const cookieOptions = {
      httpOnly: true,
      expires: new Date(Date.now() + 1000 * 60 * 60 * 1),
    };
    res.cookie("token", token, cookieOptions);

    return res.redirect("/admin/dashboard");
  } catch (error) {
    next(error);
  }
};
const logout = async (req, res) => {
  res.clearCookie("token");
  res.redirect("/admin/");
};
const dashboard = async (req, res, next) => {
  //res.render("admin/dashboard", { role: req.role, fullname: req.fullname });
  try {
    let countArticle;
    if (req.role === "author") {
      countArticle = await newsModel.countDocuments({ author: req.id });
    } else {
      countArticle = await newsModel.countDocuments();
    }
    const countCategory = await categoryModel.countDocuments();
    const countUser = await userModel.countDocuments();
    res.render("admin/dashboard", {
      role: req.role,
      fullname: req.fullname,
      countCategory,
      countArticle,
      countUser,
    });
  } catch (error) {
    next(error);
  }
};

const settings = async (req, res, next) => {
  try {
    const settings = await settingModel.findOne();
    if (settings) {
      req.role = settings;
    }
    res.render("admin/settings", { settings, role: req.role });
  } catch (error) {
    next(error);
  }
};
const saveSettings = async (req, res, next) => {
  const { website_title, footer_description } = req.body;
  const website_logo = req.file ? req.file.filename : null;
  try {
    let settings = await settingModel.findOne();
    if (!settings) {
      settings = new settingModel();
    }
    settings.website_title = website_title;
    settings.footer_description = footer_description;
    // settings.website_logo = website_logo; this line is unnecessary 26:03
    if (website_logo) {
      if (settings.website_logo) {
        const filepath = `public/uploads/${settings.website_logo}`;
        if (fs.existsSync(filepath)) {
          // Delete the old logo file if it exists
          //console.log("Deleting old logo file:", filepath);
          fs.unlinkSync(filepath);
        }
      }
      settings.website_logo = website_logo;
    }
    await settings.save();

    res.redirect("/admin/settings");
  } catch (error) {
    next(error);
  }
};
const allUser = async (req, res) => {
  const users = await userModel.find();
  res.render("admin/users", { users, role: req.role });
};
const addUserPage = async (req, res) => {
  res.render("admin/users/create", { role: req.role, errors: 0 });
};
const addUser = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // return res.status(422).json({ errors: errors.array() });
    return res.render("admin/users/create", {
      role: req.role,
      errors: errors.array(),
    });
  }
  await userModel.create(req.body);
  res.redirect("/admin/users");
};
const updateUserPage = async (req, res, next) => {
  const id = req.params.id;

  // Check if ID is provided
  if (!id) {
    return res.status(400).send("User ID is required.");
  }

  try {
    const user = await userModel.findById(id);

    if (!user) {
      return next(createError("User not found", 404));
    }

    res.render("admin/users/update", { user, role: req.role, errors: 0 });
  } catch (err) {
    next(err);
  }
};

const updateUser = async (req, res, next) => {
  const id = req.params.id;
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // return res.status(422).json({ errors: errors.array() });
    return res.render("admin/users/update", {
      user: req.body,

      role: req.role,
      errors: errors.array(),
    });
  }
  // Check if ID is provided
  if (!id) {
    return res.status(400).send("User ID is required.");
  }
  try {
    const user = await userModel.findById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    await userModel.updateOne({ _id: id }, req.body);
    res.redirect("/admin/users");
  } catch (err) {
    next(err);
  }
};
const deleteUser = async (req, res, next) => {
  const id = req.params.id;

  try {
    const user = await userModel.findById(id);

    if (user.deletedCount === 0) {
      // No user was deleted
      return next(createError("User not found", 404));
    }
    const articles = await newsModel.find({ author: id });
    if (articles.length > 0) {
      return res.status(400).json({
        success: false,
        message: "User is associated with an article",
      });
    }
    await userModel.deleteOne({ _id: id });
    res.status(200).send("User deleted");
  } catch (error) {
    next(error);
  }
};
module.exports = {
  loginPage,
  adminLogin,
  allUser,
  logout,
  dashboard,
  settings,
  saveSettings,
  addUserPage,
  updateUser,
  updateUserPage,
  addUser,
  deleteUser,
};
