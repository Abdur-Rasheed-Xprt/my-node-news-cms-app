const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
dotenv.config();

const isLoggedIn = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) return res.redirect("/admin/");

    const tokenData = jwt.verify(token, process.env.JWT_SECRET);
    //console.log(tokenData);
    req.id = tokenData.id;
    req.role = tokenData.role;
    req.fullname = tokenData.fullname;

    next();
  } catch (error) {
    console.error("Error in isLoggedIn middleware:", error);
    return res.redirect("/admin/");
  }
};
module.exports = isLoggedIn;
