var express = require("express");
var router = express.Router();

const Booking = require('../models/bookings');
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
                if (data.length !== 0) {
                    res.json({ result: "Travel booked"})
                } else {
                    res.json({ result: "No tickets in your booking" })
                }
            })
        });
    })
})


router.get('/', (req, res) => {
    Booking.find().then(data => {
        if (data.length !== 0) {
            res.json({ result: true, myBooking: data })
        } else {
            res.json({ result: false, error: "No tickets in your bookings" })
        }
    });
 })



module.exports = router;