const express = require("express");
const app = express();
const PORT = process.env.PORT || 3000;
const mongoose = require("mongoose");
const path = require("path");
const expressLayouts = require("express-ejs-layouts");
const cookieParser = require("cookie-parser");
const flash = require("connect-flash");
require("dotenv").config({ path: "./views/.env" });
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(expressLayouts);
app.set("layout", "layout");
app.use(cookieParser());
// View Engine
app.set("view engine", "ejs");

//Database connection
mongoose.connect(process.env.MONGODB_URI, {});

//Routes
app.use("/admin", (req, res, next) => {
  res.locals.layout = "admin/layout";
  next();
});
app.use("/admin", require("./routes/admin"));
app.use("/", require("./routes/frontend"));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

//-----------------------------
// const express = require("express");
// const app = express();
// const path = require("path");
// const expressLayouts = require("express-ejs-layouts");

// // 1. Set view engine and views directory
// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views")); // optional but recommended

// // 2. Set layout config
// app.use(expressLayouts);
// app.set("layout", "layout"); // layout.ejs in views/

// // 3. Serve static files from /public folder
// app.use(express.static(path.join(__dirname, "public"))); // 🔥 CORRECT PLACEMENT

// // 4. Your routes
// const frontendRoutes = require("./routes/frontend");
// const adminRoutes = require("./routes/admin");

// app.use("/", frontendRoutes);
// app.use("/admin", adminRoutes);

// // 5. Start server
// const PORT = process.env.PORT || 3000;
// app.listen(PORT, () => {
//   console.log(`Server running on http://localhost:${PORT}`);
// });
