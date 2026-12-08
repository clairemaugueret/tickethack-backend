/**
 * Fills the schedules collection with the daily departures of every route.
 * Safe to run again: the collection is replaced, never appended to.
 *   yarn seed
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Schedule = require('../models/schedules');

// Base fare per city pair, the same in both directions
const ROUTES = [
  { cities: ['Paris', 'Lyon'], fare: 45 },
  { cities: ['Paris', 'Marseille'], fare: 75 },
  { cities: ['Paris', 'Bruxelles'], fare: 55 },
  { cities: ['Lyon', 'Marseille'], fare: 35 },
  { cities: ['Lyon', 'Bruxelles'], fare: 80 },
  { cities: ['Marseille', 'Bruxelles'], fare: 110 },
];

const DEPARTURES = ['06:10', '07:40', '09:25', '11:50', '14:15', '17:05', '18:35', '20:50'];

// Rush hours cost more, first and last trains less
const fareFactor = (hour) => {
  if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 19)) return 1.25;
  if (hour < 7 || hour >= 20) return 0.8;
  return 1;
};

// Shifts each route's timetable a little so they do not all leave together
const shiftTime = (time, minutes) => {
  const [hours, mins] = time.split(':').map(Number);
  const total = hours * 60 + mins + minutes;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
};

const buildSchedules = () =>
  ROUTES.flatMap(({ cities, fare }, routeIndex) =>
    [cities, [...cities].reverse()].flatMap(([departure, arrival], direction) =>
      DEPARTURES.map((base) => {
        const time = shiftTime(base, (routeIndex * 2 + direction) * 3);
        const price = Math.round(fare * fareFactor(Number(time.slice(0, 2))));
        return { departure, arrival, time, price };
      }),
    ),
  );

const seed = async () => {
  await mongoose.connect(process.env.CONNECTION_STRING, { connectTimeoutMS: 8000 });
  const schedules = buildSchedules();
  await Schedule.deleteMany({});
  await Schedule.insertMany(schedules);
  console.log(`${schedules.length} schedules inserted`);
  await mongoose.disconnect();
};

seed().catch((error) => {
  console.error('Seed error:', error.message);
  process.exit(1);
});
