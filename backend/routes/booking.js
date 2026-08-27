const express = require("express");
const router = express.Router({ mergeParams: true });
const mongoose = require("mongoose");
const Booking = require("../models/booking.js");
const Listing = require("../models/listing.js");
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn } = require("../middleware.js");

const handleCreateBooking = async (req, res) => {
  const { id } = req.params;
  const { checkIn, checkOut, guests } = req.body;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid listing ID." });
  }

  if (!checkIn || !checkOut) {
    return res.status(400).json({ error: "Please select valid check-in and check-out dates." });
  }

  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);

  if (isNaN(checkInDate.getTime()) || isNaN(checkOutDate.getTime())) {
    return res.status(400).json({ error: "Please select valid dates." });
  }

  if (checkOutDate <= checkInDate) {
    return res.status(400).json({ error: "Check-out date must be after check-in date." });
  }

  const guestsNum = Number(guests) || 1;
  if (guestsNum < 1) {
    return res.status(400).json({ error: "Guests must be at least 1." });
  }

  const listing = await Listing.findById(id);
  if (!listing) {
    return res.status(404).json({ error: "Listing not found." });
  }

  // Check for date overlap: existing.checkIn < new.checkOut AND existing.checkOut > new.checkIn
  const overlapping = await Booking.findOne({
    listing: id,
    checkIn: { $lt: checkOutDate },
    checkOut: { $gt: checkInDate }
  });

  if (overlapping) {
    return res.status(400).json({ error: "These dates are already booked for this property. Please choose different dates." });
  }

  // Calculate nights and server-enforced total price
  const diffTime = Math.abs(checkOutDate - checkInDate);
  const numberOfNights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const totalPrice = (listing.price || 0) * numberOfNights;

  const newBooking = new Booking({
    user: req.user._id,
    listing: id,
    checkIn: checkInDate,
    checkOut: checkOutDate,
    guests: guestsNum,
    totalPrice
  });

  await newBooking.save();
  req.flash("success", "Reservation confirmed successfully!");

  return res.status(201).json({
    success: true,
    message: "Reservation confirmed successfully!",
    booking: newBooking
  });
};

const handleGetBookings = async (req, res) => {
  const bookings = await Booking.find({ user: req.user._id })
    .populate("listing")
    .sort({ checkIn: -1 });

  return res.json({ success: true, bookings });
};

const handleDeleteBooking = async (req, res) => {
  const { id } = req.params;
  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ error: "Invalid booking ID." });
  }

  const booking = await Booking.findById(id);
  if (!booking) {
    return res.status(404).json({ error: "Booking not found." });
  }

  if (booking.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({ error: "You are not authorized to cancel this booking." });
  }

  await Booking.findByIdAndDelete(id);
  req.flash("success", "Reservation cancelled successfully.");

  return res.json({ success: true, message: "Reservation cancelled successfully." });
};

// Mount points for both root and /listings prefix
router.post("/listings/:id/book", isLoggedIn, wrapAsync(handleCreateBooking));
router.post("/:id/book", isLoggedIn, wrapAsync(handleCreateBooking));

router.get("/my-bookings", isLoggedIn, wrapAsync(handleGetBookings));
router.get("/my-trips", isLoggedIn, wrapAsync(handleGetBookings));

router.delete("/bookings/:id", isLoggedIn, wrapAsync(handleDeleteBooking));
router.delete("/:id", isLoggedIn, wrapAsync(handleDeleteBooking));

module.exports = router;
