const express = require("express");
const router = express.Router();
const articleController = require("../controllers/articleController");
const userController = require("../controllers/userController");
const categoryController = require("../controllers/categoryController");
const commentController = require("../controllers/commentController");
const isLoggedIn = require("../middleware/isloggedin");
const isAdmin = require("../middleware/isAdmin");
const upload = require("../middleware/multer");
const isValid = require("../middleware/validation");
//const authController = require("../controllers/authController");
// login routes
console.log("userController.loginPage:", userController.loginPage);
console.log("userController.loginPage:", userController.loginPage);

console.log("🚨 userController:", userController);
console.log("🚨 loginPage:", userController.loginPage);
console.log("🚨 loginPage typeof:", typeof userController.loginPage);

router.get("/", userController.loginPage);
router.post("/index", isValid.loginValidation, userController.adminLogin);
router.get("/logout", userController.logout);
router.get("/dashboard", isLoggedIn, userController.dashboard);
router.get("/settings", isLoggedIn, isAdmin, userController.settings);
router.post(
  "/save-settings",
  isLoggedIn,
  isAdmin,
  upload.single("website_logo"),
  userController.saveSettings
);

//user CRUD updates
router.get("/users", isLoggedIn, isAdmin, userController.allUser);
router.get("/add-user", isLoggedIn, isAdmin, userController.addUserPage);
router.post(
  "/add-user",
  isLoggedIn,
  isAdmin,
  isValid.userValidation,
  userController.addUser
);
router.get(
  "/update-user/:id",
  isLoggedIn,
  isAdmin,
  userController.updateUserPage
);
router.post(
  "/update-user/:id",
  isLoggedIn,
  isAdmin,
  isValid.userUpdateValidation,
  userController.updateUser
);
// router.get("/users/edit/:id", editUserPage);
// router.post("/users/edit/:id", editUser);
router.delete(
  "/users/delete/:id",
  isLoggedIn,
  isAdmin,
  userController.deleteUser
);

//Category CRUD routes
router.get("/category", isLoggedIn, isAdmin, categoryController.allCategory);

router.get(
  "/add-category",
  isLoggedIn,
  isAdmin,
  categoryController.addCategoryPage
);
router.post(
  "/add-category",
  isLoggedIn,
  isAdmin,
  isValid.categoryValidation,
  categoryController.addCategory
);
// router.get("/categories/edit/:id", editCategoryPage);
// router.post("/categories/edit/:id", editCategory);
router.get(
  "/update-category/:id",
  isLoggedIn,
  isAdmin,
  categoryController.updateCategoryPage
);
router.post(
  "/update-category/:id",
  isLoggedIn,
  isAdmin,
  isValid.categoryValidation,
  categoryController.updateCategory
);
router.delete(
  "/category/delete-category/:id",
  isLoggedIn,
  isAdmin,
  categoryController.deleteCategory
);

// Article CRUD routes
router.get("/articles", isLoggedIn, articleController.allArticles);
router.get("/add-article", articleController.addArticlePage);
router.post(
  "/add-article",
  isLoggedIn,
  upload.single("image"),
  isValid.articleValidation, // this was the bloody error
  articleController.addArticle
);
// router.get("/articles/edit/:id", editArticlePage);
// router.post("/articles/edit/:id", editArticle);
router.get("/update-article/:id", articleController.updateArticlePage);
router.post(
  "/update-article/:id",
  isLoggedIn,
  isValid.articleValidation,
  upload.single("image"),
  articleController.updateArticle
);
router.delete("/articles/delete-article/:id", articleController.deleteArticle);

// Comments routes
router.get("/comments", isLoggedIn, commentController.allComments);
// Route
router.put(
  "/update-comment-status/:id",
  isLoggedIn,
  commentController.updateCommentStatus
);

router.delete(
  "/delete-comment/:id",
  isLoggedIn,
  commentController.deleteComment
);

// 404 Midldeware
router.use(isLoggedIn, (req, res, next) => {
  res
    .status(404)
    .render("admin/404", { message: "Page Not Found", role: req.role });
});

// 500 Error handler
router.use(isLoggedIn, (err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 505;

  // const view = status === 404 ? "admin/404" : "admin/500";
  let view;
  switch (status) {
    case 401:
      view = "admin/401";
      break;
    case 404:
      view = "admin/404";
      break;
    case 500:
      view = "admin/500";
      break;
    default:
      view = "admin/500";
  }

  res.status(status).render(view, {
    message: err.message || "Something went wrong",
    role: req.role,
  });
});

// router.use(isLoggedIn, (err, req, res, next) => {
//   console.error(err.stack);
//   res.status(500).render("admin/500", {
//     message: err.message || "Internal Server Error",
//     role: req.role,
//   });
// });
// router.get("/comments/approve/:id", approveComment);
// router.get("/comments/reject/:id", rejectComment);
// router.get("/comments/delete/:id", deleteComment);
module.exports = router;
