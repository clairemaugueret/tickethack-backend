var express = require("express");
var router = express.Router();

const Cart = require('../models/cart');
const Trip = require("../models/trips");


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
                    res.json({ result: "Travel purchased" })
                } else {
                    res.json({ result: "No tickets in your cart" })
                }
            });
        })
    })
    
})


router.get('/', (req, res) => {
    Cart.find().then(data => {
        if (data.length !== 0) {
            res.json({ result: true, myCart: data })
        } else {
            res.json({ result: false, error: "No tickets in your cart" })
        }
    });
 })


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