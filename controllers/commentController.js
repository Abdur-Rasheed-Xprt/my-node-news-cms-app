const commentModel = require("../models/Comment");
const newsModel = require("../models/News");
const allComments = async (req, res, next) => {
  try {
    let comments;
    if (req.role === "admin") {
      comments = await commentModel.find().populate("article", "title").sort({
        createdAt: -1,
      });
    } else {
      const news = await newsModel.find({ author: req.id });
      const newsIds = news.map((news) => news._id);
      comments = await commentModel
        .find({ article: { $in: newsIds } })
        .populate("article", "title");
    }
    // res.json({ comments });
    res.render("admin/comments", { comments, role: req.role });
  } catch (err) {
    next(err);
  }
};
// Controller
const updateCommentStatus = async (req, res, next) => {
  try {
    const comment = await commentModel.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!comment) {
      return next(createError("Comment not found", 404));
    }

    // await comment.save();

    res.json({ success: true });
  } catch (err) {
    console.error("Update error:", err); // helpful log
    next(err);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const comment = await commentModel.findByIdAndDelete(req.params.id);
    if (!comment) {
      return next(createError("Comment not found", 404));
    }
    res.json({ success: true, message: "Comment deleted successfully" });
  } catch (err) {
    next(err, "Error deleting comment");
  }
};
const addComment = async (req, res) => {};
module.exports = {
  addComment,
  updateCommentStatus,
  deleteComment,
  allComments,
};
