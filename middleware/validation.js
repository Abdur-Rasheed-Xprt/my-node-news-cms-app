const { body } = require("express-validator");

const loginValidation = [
  body("username")
    .trim()
    .notEmpty()
    .matches(/^\S+$/)

    .withMessage("there should be no empty spaces")
    .withMessage("username is required")
    .isLength({ min: 5, max: 20 })
    .withMessage("username must be between 5 and 20 characters"),

  body("password")
    .trim()
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 5, max: 12 })
    .withMessage("password must be between 5 and 12 characters"),
];

const userValidation = [
  body("fullname")
    .trim()
    .notEmpty()
    .withMessage("fullname is required")
    .isLength({ min: 5, max: 20 })
    .withMessage("fullname must be between 5 and 20 characters"),
  body("username")
    .trim()
    .notEmpty()
    .withMessage("username is required")
    .isLength({ min: 5, max: 20 })
    .withMessage("username must be between 5 and 20 characters"),
  body("password")
    .trim()
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 5, max: 12 })
    .withMessage("password must be between 5 and 12 characters"),
  body("role").notEmpty().withMessage("role is required"),
];
const userUpdateValidation = [
  body("fullname")
    .trim()
    .notEmpty()
    .withMessage("fullname is required")
    .isLength({ min: 5, max: 20 })
    .withMessage("fullname must be between 5 and 20 characters"),

  body("password")
    .optional({ checkFalsy: true }) // Make password optional for updates
    .trim()
    .notEmpty()
    .withMessage("password is required")
    .isLength({ min: 5, max: 12 })
    .withMessage("password must be between 5 and 12 characters"),
  body("role").notEmpty().withMessage("role is required"),
];
const categoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("category name is required")
    .isLength({ min: 5, max: 20 })
    .withMessage("category name must be between 5 and 20 characters"),
  body("description")
    .isLength({ max: 200 })
    .withMessage("description can be maximum 200 characters"),
  //34:09
];
const articleValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("title is required")
    .isLength({ min: 5, max: 100 })
    .withMessage("title must be between 5 and 100 characters"),
  body("content")
    .trim()
    .notEmpty()
    .withMessage("content is required")
    .isLength({ min: 20 })
    .withMessage("content must be minimum 20 characters"),
  body("category").notEmpty().withMessage("category is required"),
];
module.exports = {
  loginValidation,
  userValidation,
  userUpdateValidation,
  categoryValidation,
  articleValidation,
};
