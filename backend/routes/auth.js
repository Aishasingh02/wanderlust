const express = require("express");
const passport = require("passport");
const User = require("../models/user");
const router = express.Router();

// show register form
router.get("/register", (req, res) => {
  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.json({ message: "Register form" });
  }
  res.render("authentication/register.ejs");
});

// handle register - Always force role to "user"
router.post("/register", async (req, res, next) => {
  try {
    const { username, email, password } = req.body;
    const user = new User({ email, username: username || email, role: "user", wishlist: [] });
    const registeredUser = await User.register(user, password);
    req.login(registeredUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to Wanderlust!");
      if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.status(201).json({
          success: true,
          message: "Welcome to Wanderlust!",
          user: {
            _id: registeredUser._id,
            email: registeredUser.email,
            username: registeredUser.username,
            role: registeredUser.role || "user",
            wishlist: registeredUser.wishlist || []
          }
        });
      }
      res.redirect("/listings");
    });
  } catch (e) {
    console.log("Registration error:", e);
    req.flash("error", e.message);
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(400).json({ error: e.message });
    }
    res.redirect("/listings");
  }
});

// show login form
router.get("/login", (req, res) => {
  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.json({ message: "Login form" });
  }
  res.render("authentication/login.ejs");
});

// login
router.post("/login", async (req, res, next) => {
  const { email, password } = req.body;

  const existingUser = await User.findOne({ email });
  if (!existingUser) {
    req.flash("error", "You are not registered, please register first!");
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.status(404).json({ error: "You are not registered, please register first!" });
    }
    return res.redirect("/register");
  }

  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);

    if (!user) {
      req.flash("error", "Incorrect credentials!");
      if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.status(401).json({ error: "Incorrect credentials!" });
      }
      return res.redirect("/login");
    }

    req.logIn(user, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome back!");
      if (req.headers.accept && req.headers.accept.includes("application/json")) {
        return res.json({
          success: true,
          message: "Welcome back!",
          user: {
            _id: user._id,
            email: user.email,
            username: user.username,
            role: user.role || "user",
            wishlist: user.wishlist || []
          }
        });
      }
      return res.redirect("/listings");
    });
  })(req, res, next);
});

// logout
const handleLogout = (req, res, next) => {
  req.logout(function(err) {
    if (err) return next(err);
    req.flash("success", "Logged out successfully");
    if (req.headers.accept && req.headers.accept.includes("application/json")) {
      return res.json({ success: true, message: "Logged out successfully" });
    }
    res.redirect("/listings");
  });
};

router.get("/logout", handleLogout);
router.post("/logout", handleLogout);

module.exports = router;
