const express = require('express');

const { connectMongoDB } = require('./config/db-config');
const cookieParser = require('cookie-parser');

require('dotenv').config();
const app = express();

// Middleware to parse JSON
app.use(express.json());
app.use(cookieParser());
connectMongoDB();

// Routes
app.use('/api/users', require('./routes/users-route'));
app.use('/api/events', require('./routes/events-route'));
app.use('/api/payments', require("./routes/payments-route"))
app.use('/api/bookings', require("./routes/bookings-route"));
app.use("/api/reports", require("./routes/reports-route"));

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Node + Express server is running on port ${PORT}`);
});

