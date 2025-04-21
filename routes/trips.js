var express = require("express");
var router = express.Router();

const Trip = require('../models/trips');

// Route to display all the trips searched by the user
router.post("/search", (req, res) => {
  let startDate;
  let endDate;
  const previousDay = Number(req.body.date.substr(8)) - 1;
  const previousDate = req.body.date.substr(0, 8) + previousDay;

  if (req.body.date <= req.body.actualDate) {
    startDate = req.body.actualDate;
    endDate = `${req.body.date.substr(0, 10)}T22:00:00.000Z`;
  } else {
    startDate = `${previousDate}T22:00:00.000Z`;
    endDate = `${req.body.date}T22:00:00.000Z`;
  }

  const formattedDeparture = req.body.departure.charAt(0).toUpperCase() + req.body.departure.substring(1)
  const formattedArrival = req.body.arrival.charAt(0).toUpperCase() + req.body.arrival.substring(1)

    Trip.find({
      departure: formattedDeparture,
      arrival: formattedArrival,
      date: {"$gte": startDate, "$lt": endDate}
    }).then(data => {
      if (data.length !== 0) {
        data.sort((a, b) => new Date(a.date) - new Date(b.date));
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
        res.json({ result: true, trips: data, hours: tripsHours});

      } else {
        res.json({ result: false, error: "No trip found" });
      }
    });
  });


module.exports = router;