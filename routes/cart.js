var express = require("express");
var router = express.Router();
const mongoose = require('mongoose');

const Cart = require('../models/cart');
const Schedule = require('../models/schedules');
const { toParisDate, isValidDay, formatHour } = require('../modules/time');

// Route to add a trip to the cart: date and price are rebuilt from the schedule
router.post('/', async (req, res) => {
    const { scheduleId, date } = req.body;

    if (!mongoose.isValidObjectId(scheduleId) || !isValidDay(date)) {
        return res.status(400).json({ result: false, error: "Missing or invalid fields" });
    }

    try {
        const schedule = await Schedule.findById(scheduleId);
        if (!schedule) {
            return res.status(404).json({ result: false, error: "Trip not found" });
        }

        const tripDate = toParisDate(date, schedule.time);
        if (tripDate <= new Date()) {
            return res.status(400).json({ result: false, error: "This trip has already left" });
        }

        await new Cart({
            departure: schedule.departure,
            arrival: schedule.arrival,
            date: tripDate,
            price: schedule.price
        }).save();

        res.json({ result: true });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ result: false, error: "Server error" });
    }
});

// Route to display all the trips in cart
router.get('/', async (req, res) => {
    try {
        const data = await Cart.find().sort({ date: 1 });
        if (data.length === 0) {
            return res.json({ result: false, error: "No tickets in your cart" });
        }
        res.json({ result: true, myCart: data, hours: data.map((trip) => formatHour(trip.date)) });
    } catch (error) {
        console.error('Cart error:', error);
        res.status(500).json({ result: false, error: "Server error" });
    }
});

// Route to delete a trip from the cart
router.delete('/:id', async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ result: false, error: "Invalid id" });
    }

    try {
        const { deletedCount } = await Cart.deleteOne({ _id: req.params.id });
        if (deletedCount === 0) {
            return res.json({ result: false, error: "Trip not found" });
        }
        res.json({ result: true, myCart: await Cart.find() });
    } catch (error) {
        console.error('Cart delete error:', error);
        res.status(500).json({ result: false, error: "Server error" });
    }
});

module.exports = router;
