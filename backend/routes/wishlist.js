const express = require("express");
const router = express.Router({ mergeParams: true });
const mongoose = require("mongoose");
const User = require("../models/user.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");

const handleAddFavorite = async (req, res) => {
  const { id } = req.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid listing ID." });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  if (!user.wishlist) {
    user.wishlist = [];
  }

  const exists = user.wishlist.some((item) => item.toString() === id.toString());
  if (!exists) {
    user.wishlist.push(id);
    await user.save();
  }

  req.flash("success", "Listing added to wishlist.");
  return res.json({ success: true, message: "Listing added to wishlist.", wishlist: user.wishlist });
};

const handleRemoveFavorite = async (req, res) => {
  const { id } = req.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid listing ID." });
  }

  const user = await User.findById(req.user._id);
  if (!user) {
    return res.status(404).json({ error: "User not found." });
  }

  if (user.wishlist) {
    user.wishlist = user.wishlist.filter((item) => item.toString() !== id.toString());
    await user.save();
  }

  req.flash("success", "Removed from wishlist.");
  return res.json({ success: true, message: "Removed from wishlist.", wishlist: user.wishlist || [] });
};

const handleGetWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate("wishlist");
  return res.json({ success: true, wishlist: user?.wishlist || [] });
};

// Mount points for both root and /listings prefix
router.post("/listings/:id/favorite", isLoggedIn, wrapAsync(handleAddFavorite));
router.post("/:id/favorite", isLoggedIn, wrapAsync(handleAddFavorite));

router.delete("/listings/:id/favorite", isLoggedIn, wrapAsync(handleRemoveFavorite));
router.delete("/:id/favorite", isLoggedIn, wrapAsync(handleRemoveFavorite));

router.get("/my-wishlist", isLoggedIn, wrapAsync(handleGetWishlist));
router.get("/wishlist", isLoggedIn, wrapAsync(handleGetWishlist));

module.exports = router;
