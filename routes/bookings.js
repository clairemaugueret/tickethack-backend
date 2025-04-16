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

            let tripsHours = [];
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
    
              const formattedDate = `${formattedHours}:${formattedMin}`
              tripsHours.push(formattedDate)
            }

            res.json({ result: true, myBooking: data, hours: tripsHours })
        } else {
            res.json({ result: false, error: "No tickets in your bookings" })
        }
    });
 })



module.exports = router;