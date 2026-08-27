const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const { isLoggedIn, isAdmin } = require("../middleware.js");

const validateListing = (req, res, next) => {
  let { error } = listingSchema.validate(req.body);
  if (error) {
    let errmsg = error.details.map((el) => el.message).join(",");
    throw new ExpressError(400, errmsg);
  } else {
    next();
  }
};

const isApiRequest = (req) => {
  return (
    (req.headers.accept && req.headers.accept.includes("application/json")) ||
    req.xhr ||
    req.headers['sec-fetch-mode'] === 'cors' ||
    req.query.format === 'json' ||
    req.headers['content-type'] === 'application/json'
  );
};

// index route - anyone can view with populated reviews for rating calculations
router.get("/", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({}).populate("reviews");
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json(allListings);
  }
  try {
    res.render("listings/index.ejs", { allListings });
  } catch (e) {
    res.json(allListings);
  }
}));

// new listing form - ADMIN ONLY
router.get("/new", isLoggedIn, isAdmin, (req, res) => {
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json({ message: "New listing form" });
  }
  res.render("listings/new.ejs");
});

// create listing - ADMIN ONLY
router.post("/", isLoggedIn, isAdmin, validateListing, wrapAsync(async (req, res) => {
  let list = req.body.listing;
  const newlisting = new Listing(list);
  await newlisting.save();
  req.flash("success", "New listing created successfully!");
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.status(201).json({ success: true, message: "New listing created successfully!", listing: newlisting });
  }
  res.redirect("/listings");
}));

// show route - anyone can view
router.get("/:id", wrapAsync(async (req, res, next) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next();
  }
  const listing = await Listing.findById(id).populate("reviews");
  if (!listing) {
    if (isApiRequest(req) || !req.accepts('html')) {
      return res.status(404).json({ error: "Listing you requested does not exist" });
    }
    req.flash("error", "listing u reqeusted does not exit");
    return res.redirect("/listings");
  }
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json(listing);
  }
  res.render("listings/show.ejs", { listing });
}));

// edit form - ADMIN ONLY
router.get("/:id/edit", isLoggedIn, isAdmin, wrapAsync(async (req, res, next) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next();
  }
  const listing = await Listing.findById(id);
  if (!listing) {
    if (isApiRequest(req) || !req.accepts('html')) {
      return res.status(404).json({ error: "no listing found" });
    }
    return res.send("no listing found");
  }
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json(listing);
  }
  res.render("listings/update.ejs", { listing });
}));

// update route - ADMIN ONLY
router.put("/:id", isLoggedIn, isAdmin, validateListing, wrapAsync(async (req, res, next) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next();
  }
  const listingData = { ...req.body.listing };

  if (req.body.listing.image && typeof req.body.listing.image === 'string') {
    listingData.image = { url: req.body.listing.image, filename: "listingimage" };
  }

  const updatedListing = await Listing.findByIdAndUpdate(id, listingData, { new: true });
  req.flash("success", "Listing updated successfully!");
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json({ success: true, message: "Listing updated successfully!", listing: updatedListing });
  }
  res.redirect(`/listings/${id}`);
}));

// delete route - ADMIN ONLY
router.delete("/:id", isLoggedIn, isAdmin, wrapAsync(async (req, res, next) => {
  let { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return next();
  }
  const deletedListing = await Listing.findByIdAndDelete(req.params.id);
  req.flash("success", "listing deleted successfully!");
  if (isApiRequest(req) || !req.accepts('html')) {
    return res.json({ success: true, message: "listing deleted successfully!", deletedListing });
  }
  res.redirect("/listings");
}));

module.exports = router;
