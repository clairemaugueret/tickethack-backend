const mongoose = require('mongoose');

// A daily departure: the trips of a given day are built from it on demand
const scheduleSchema = mongoose.Schema({
    departure: String,
    arrival: String,
    time: String,
    price: Number
});

scheduleSchema.index({ departure: 1, arrival: 1 });

const Schedule = mongoose.model('schedules', scheduleSchema);

module.exports = Schedule;
