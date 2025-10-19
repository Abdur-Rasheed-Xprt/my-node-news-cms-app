const express = require("express");
const router = express.Router();
const loadCommonData = require("../middleware/loadCommonData");
// ✅ Import the full siteController
const siteController = require("../controllers/siteController");

// ✅ Use controller functions from the imported object
router.use(loadCommonData);
router.get("/", siteController.index);
router.get("/category/:slug", siteController.articlesByCategory);
router.get("/single/:id", siteController.singleArticle);
router.get("/search", siteController.search);
router.get("/author/:id", siteController.author);
router.post("/single/:id/comment", siteController.addComment);

//404 middleware
router.use((req, res, next) => {
  res.status(404).render("404", {
    message: "Page not found",
  });
});

//500 error handler
router.use((err, req, res, next) => {
  console.error(err.stack);
  const status = err.status || 500;
  res.status(status).render("errors", {
    message: err.message || "Something went wrong",
    status,
  });
});
module.exports = router;
