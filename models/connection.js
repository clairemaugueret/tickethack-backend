const mongoose = require('mongoose');

const connectionString = process.env.CONNECTION_STRING;

// A cold Vercel start can take a few seconds to reach Atlas: 2 s was too short.
// Kept under Vercel's 10 s limit so a failure returns an error, not a timeout.
mongoose.connect(connectionString, { connectTimeoutMS: 8000, serverSelectionTimeoutMS: 8000 })
 .then(() => console.log('Database connected'))
 .catch (error => console.error(error));