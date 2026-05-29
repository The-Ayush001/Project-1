const { check, validationResult } = require('express-validator');
const User = require('../models/user');
const bcrypt = require('bcryptjs');


exports.getLogin = (req, res, next) => {

  res.render("auth/login", {
    pageTitle: "Login",
    currentPage: "login",
    isLoggedIn: false,
    errors: [],
    oldInput: { email: "", password: "" },
    user: {},
    });

}

exports.postLogin = async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({email});
  // if user not exist then send error
  if(!user) {
    return res.status(401).render("auth/login", {
      pageTitle: "Login",
      currentPage: "login",
      isLoggedIn: false,
      errors: ["User not exist"],
      oldInput: { email },
      user: {},
    });
  }

  const isMathch = await bcrypt.compare(password, user.password);
  // if user exist then compare the password
  if(!isMathch) {
    return res.status(401).render("auth/login", {
      pageTitle: "Login",
      currentPage: "login",
      isLoggedIn: false,
      errors: ["Invalid password"],
      oldInput: { email },user: {},
    });
  }

  req.session.isLoggedIn = true;
  req.session.user = {
    _id: user._id.toString(),
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    userType: user.userType,
  };

  req.session.save((err) => {
    if (err) {
      console.error("Session save error:", err);
      return res.status(500).render("auth/login", {
        pageTitle: "Login",
        currentPage: "login",
        isLoggedIn: false,
        errors: ["Unable to save session, please try again."],
        oldInput: { email },
        user: {},
      });
    }
    console.log("Login session saved for user:", req.session.user.email);
    res.redirect("/");
  });
  
}

exports.postLogout = (req, res, next) => {
  req.session.destroy(() => {
    
    res.redirect("/login");
  })
}

exports.getSignup = (req, res, next) => {
  res.render("auth/signup", {
    pageTitle: "Signup",
    currentPage : "signup",
    isLoggedIn: false,
    errors: [], // to store the error message from validation
    oldInput: {firstName: "", lastName: "", email: "", userType: ""}
  })
}
 // input validation for signup form
exports.postSignup = [
  check("firstName")
  .trim()
  .isLength({min: 2})
  .withMessage("First Name should be atleast 2 characters long")
  .matches(/^[A-Za-z\s]+$/)
  .withMessage("First Name should contain only alphabets"),

  check("lastName")
  .matches(/^[A-Za-z\s]*$/)
  .withMessage("Last Name should constin olny alphabets"),

  check("email")
  .isEmail()
  .withMessage("Please enter a valid email")
  .normalizeEmail(),

  check("password")
  .isLength({min: 8})
  .withMessage("password must be at least 8 characters long")
  .matches(/^[A-Z]/)
  .withMessage("Password must contain at least one Uppercase letter")
  .matches(/[a-z]/)
  .withMessage("Password must contain at least one Lowercase letter")
  .matches(/[0-9]/)
  .withMessage("Password must contain at least one number")
  .matches(/[!@#$%^&*(),.?":{}]/)
  .withMessage("Passsword must constain at least one special character")
  .trim(),

  // check confirm password
  check("confirmPassword")
  .trim()
  .custom((value, { req }) => {
    if(value != req.body.password) {
      throw new Error("Password do not match")
    }
    return true;
  }),

  check("userType")
  .notEmpty()
  .withMessage("User type is required")
  .isIn(["guest", "host"])
  .withMessage("Invalid user type"),

  check("terms")
  .notEmpty()
  .withMessage("You must accept the terms and condition")
   .custom((value , { req }) => {
    if(value !== "on"){
      throw new Error("Please accept the trems and conditons");
    }
    return true;
   }),

   // this is importatn to chek the validation result and send error
  (req, res, next) => {
    const {firstName, lastName, email, password, userType} = req.body;
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: errors.array().map(err => err.msg),
        oldInput: {firstName, lastName, email, password, userType},
        user: {},
      });
    }

  // save the user to database
  bcrypt.hash(password, 12)
  .then(hashdePassword => {
    const user = new User({firstName, lastName, email, password: hashdePassword, userType});
    return user.save();
  })
  .then(() => {
    // req.session.isLoggedIn = true,
    res.redirect("/login");
  })
  .catch(err => {
    return res.status(422).render("auth/signup", {
        pageTitle: "Signup",
        currentPage: "signup",
        isLoggedIn: false,
        errors: [err.message],
        oldInput: {firstName, lastName, email, password, userType},
        user: {},
      });
  })

}]
