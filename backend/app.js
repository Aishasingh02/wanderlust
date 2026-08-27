const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const cors = require("cors");
const ExpressError = require("./utils/ExpressError.js");
const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const User = require("./models/user.js");
const listings = require("./routes/newlisting.js");
const reviews = require("./routes/newreview.js");
const authRoutes = require("./routes/auth.js");
const bookingRoutes = require("./routes/booking.js");
const wishlistRoutes = require("./routes/wishlist.js");
const MONGO_URL = 'mongodb://127.0.0.1:27017/wanderlust';

app.use(cors({
    origin: function (origin, callback) {
      callback(null, true);
    },
    credentials: true
}));

app.set("views engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method"));
app.use(express.static(path.join(__dirname, "/public")));

app.engine("ejs", ejsMate);
main()
  .then(() => {
    console.log("connected to db");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

const port = process.env.PORT || 8080;

const sessionOptions = {
  secret: "mysupersecretstring",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
    sameSite: "lax"
  },
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());
passport.use(User.createStrategy());
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currentUser = req.user;
  next();
});

// current-user endpoint for React session auth with role and wishlist
app.get("/current-user", (req, res) => {
  let user = null;
  if (req.user) {
    user = {
      _id: req.user._id,
      email: req.user.email,
      username: req.user.username,
      role: req.user.role || "user",
      wishlist: req.user.wishlist || []
    };
  }
  res.json({
    currentUser: user,
    success: res.locals.success || [],
    error: res.locals.error || []
  });
});

// Specific feature routes mounted first
app.use("/", bookingRoutes);
app.use("/", wishlistRoutes);
app.use("/listings", bookingRoutes);
app.use("/listings", wishlistRoutes);
app.use("/listings", listings);
app.use("/listings/:id/reviews", reviews);
app.use("/", authRoutes);

app.get("/", (req, res) => {
  if (req.accepts('json') && !req.accepts('html')) {
    return res.json({ message: "Welcome to Wanderlust API" });
  }
  res.render("listings/home.ejs");
});

app.use((req, res, next) => {
  next(new ExpressError(404, "page not found"));
});

app.use((err, req, res, next) => {
  let { statuscode = 500, message = "something wrong" } = err;
  if (req.headers.accept && req.headers.accept.includes("application/json")) {
    return res.status(statuscode).json({ error: message, statuscode });
  }
  try {
    res.status(statuscode).render("error.ejs", { message });
  } catch (e) {
    res.status(statuscode).json({ error: message, statuscode });
  }
});

app.listen(port, () => {
  console.log(`app is listening on port ${port}`);
});
