var express = require("express");
var router = express.Router();

const Schedule = require('../models/schedules');
const { toParisDate, isValidDay, formatHour } = require('../modules/time');

const formatCity = (city = '') => {
  const trimmed = String(city).trim().toLowerCase();
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
};

// Route to display the trips of the day searched by the user
router.post("/search", async (req, res) => {
  const { departure, arrival, date } = req.body;

  if (!departure || !arrival || !isValidDay(date)) {
    return res.status(400).json({ result: false, error: "Missing or invalid fields" });
  }

  try {
    const schedules = await Schedule.find({
      departure: formatCity(departure),
      arrival: formatCity(arrival),
    });

    // Trips that already left today are not offered
    const now = new Date();
    const trips = schedules
      .map((schedule) => ({
        scheduleId: schedule._id,
        departure: schedule.departure,
        arrival: schedule.arrival,
        date: toParisDate(date, schedule.time),
        price: schedule.price,
      }))
      .filter((trip) => trip.date > now)
      .sort((a, b) => a.date - b.date);

    if (trips.length === 0) {
      return res.json({ result: false, error: "No trip found" });
    }

    res.json({ result: true, trips, hours: trips.map((trip) => formatHour(trip.date)) });
  } catch (error) {
    console.error('Trip search error:', error);
    res.status(500).json({ result: false, error: "Server error" });
  }
});

module.exports = router;
