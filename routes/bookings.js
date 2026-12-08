var express = require("express");
var router = express.Router();
const mongoose = require('mongoose');

const Booking = require("../models/bookings");
const Cart = require("../models/cart");
const { formatHour } = require('../modules/time');

// Route to add a trip to the bookings and delete it from the cart
router.post("/:id", async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ result: false, error: "Invalid id" });
  }

  try {
    const cart = await Cart.findById(req.params.id);
    if (!cart) {
      return res.status(404).json({ result: false, error: "No tickets found in cart" });
    }

    await new Booking({
      departure: cart.departure,
      arrival: cart.arrival,
      date: cart.date,
      price: cart.price,
    }).save();
    await Cart.deleteOne({ _id: req.params.id });

    res.json({ result: true });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ result: false, error: "Server error" });
  }
});

// Route to display all the trips in the bookings
router.get("/", async (req, res) => {
  try {
    const data = await Booking.find().sort({ date: 1 });
    if (data.length === 0) {
      return res.json({ result: false, error: "No tickets in your bookings" });
    }
    res.json({ result: true, myBooking: data, hours: data.map((trip) => formatHour(trip.date)) });
  } catch (error) {
    console.error('Bookings error:', error);
    res.status(500).json({ result: false, error: "Server error" });
  }
});

module.exports = router;
