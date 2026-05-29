const express = require('express');
const authRouter = express.Router();

authRouter.use((req, res, next) => {
  console.log(req.urll, req.method);
  next();
})
// LOCAL MODULE:
const authController = require('../controllers/authController')
authRouter.get("/login", authController.getLogin);

authRouter.post("/login", authController.postLogin);

authRouter.post("/logout", authController. postLogout);

authRouter.get("/signup", authController.getSignup);

authRouter.post("/signup", authController.postSignup);

module.exports = authRouter;