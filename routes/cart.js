var express = require("express");
var router = express.Router();

const Cart = require('../models/cart');
const Trip = require("../models/trips");

// Route to add a trip to the cart
router.post('/:id', (req, res) => {
    Trip.findById(req.params.id).then(trip => {
        const newCart = new Cart({
            departure: trip.departure,
            arrival: trip.arrival,
            date: trip.date,
            price: trip.price
        })
    
        newCart.save().then(() => {
            Cart.find().then(data => {
                if (data) {
                    res.json({ result: "Travel added to your cart" })
                } else {
                    res.json({ result: "No tickets in your cart" })
                }
            });
        })
    })
    
})

// Route to display all the trips in cart
router.get('/', (req, res) => {
    Cart.find().then(data => {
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


            res.json({ result: true, myCart: data, hours: tripsHours })
        } else {
            res.json({ result: false, error: "No tickets in your cart" })
        }
    });
 })

 // Route to delete a trip from the cart
 router.delete('/:id', (req, res) => {
    Cart.deleteOne({_id: req.params.id}).then(data => {
        if (data.deletedCount > 0) {
            Cart.find().then(data => {
                res.json({ result: true, myCart: data });
              });
            } else {
              res.json({ result: false, error: "Trip not found" });
            }
    });
 })

module.exports = router;