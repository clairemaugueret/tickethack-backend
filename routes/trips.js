var express = require("express");
var router = express.Router();

const Trip = require('../models/trips');


router.post("/search", (req, res) => {
  const nextDay = Number(req.body.date.substr(8)) + 1
  const nextDate = req.body.date.substr(0, 8) + nextDay
    Trip.find({
      departure: req.body.departure,
      arrival: req.body.arrival,
      date: {"$gte": req.body.date, "$lt": nextDate}
    }).then(data => {
      if (data) {
        res.json({ result: true, trips: data });
        console.log(data.length)
      } else {
        res.json({ result: false, error: "No trip found" });
      }
    });
  });


module.exports = router;