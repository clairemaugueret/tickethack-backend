var express = require("express");
var router = express.Router();

const Booking = require("../models/bookings");
const Cart = require("../models/cart");

// Route to add a trip to the bookings and delete it from the cart
router.post("/:id", (req, res) => {
  Cart.findById(req.params.id).then((cart) => {
    const newBooking = new Booking({
      departure: cart.departure,
      arrival: cart.arrival,
      date: cart.date,
      price: cart.price,
    });

    newBooking.save().then(() => {
      Cart.deleteOne({ _id: req.params.id }).then((data) => {
        if (data.deletedCount > 0) {
          Cart.find().then((data) => {
            res.json({ result: "Travel pourchased and deleted from cart" });
          });
        } else {
          res.json({ error: "No tickets found in cart" });
        }
      });
    });
  });
});


// Route to display all the trips in the bookings
router.get("/", (req, res) => {
  Booking.find().then((data) => {
    if (data.length !== 0) {
      let tripsHours = [];
      data.sort((a, b) => new Date(a.date) - new Date(b.date));
      for (let trip of data) {
        const hours = new Date(trip.date).getHours();
        const minutes = new Date(trip.date).getMinutes();
        let formattedHours = "";
        let formattedMin = "";

        if (hours < 10) {
          formattedHours = `0${hours}`;
        } else {
          formattedHours = `${hours}`;
        }

        if (minutes < 10) {
          formattedMin = `0${minutes}`;
        } else {
          formattedMin = `${minutes}`;
        }

        const formattedDate = `${formattedHours}:${formattedMin}`;
        tripsHours.push(formattedDate);
      }

      res.json({ result: true, myBooking: data, hours: tripsHours });
    } else {
      res.json({ result: false, error: "No tickets in your bookings" });
    }
  });
});

module.exports = router;
