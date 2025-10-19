exports.loginPage = (req, res) => {
  res.render("login");
};

exports.login = (req, res) => {
  // authentication logic here
  res.send("Logged in!");
};

exports.logout = (req, res) => {
  // logout logic
  res.redirect("/");
};
