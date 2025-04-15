var express = require("express");
var router = express.Router();

const Booking = require('../models/booking');
const Cart = require("../models/cart");

router.post('/:id', (req, res) => {
    Cart.findById(req.params.id).then(cart => {
        const newBooking = new Booking({
            departure: cart.departure,
            arrival: cart.arrival,
            date: cart.date,
            price: cart.price
        })
    
        newBooking.save().then(() => {
            Booking.find().then(data => {
                if (data) {
                    res.json({ myBooking: data })
                } else {
                    res.json({ myBooking: "No tickets in your booking" })
                }
            });
        })
    })
})

module.exports = router;