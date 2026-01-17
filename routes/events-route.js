const express = require('express');
const router = express.Router();
const validateToken = require('../middlewares/validate-token');
const EventModel = require('../models/event-model');


router.post('/create-event', validateToken, async (req, res) => {
    try {
        const event = await EventModel.create(req.body);
        return res.status(201).json({ message: 'Event created successfully', event });
    } catch (error) {
        console.error("Mongoose Validation Error:", error); // ADD THIS LINE
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

router.put('/edit-event/:id', validateToken, async (req, res) => {
    try {
        const event = await EventModel.findByIdAndUpdate(req.params.id, req.body, { new: true });
        return res.status(200).json({ message: 'Event updated successfully', event });
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

router.delete('/delete-event/:id', validateToken, async (req, res) => {
    try {
        await EventModel.findByIdAndDelete(req.params.id);
        return res.status(200).json({ message: 'Event deleted successfully' });
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

router.get('/get-events', validateToken, async (req, res) => {
    try {

      
        const events = await EventModel.find().sort({ createdAt: -1 });
        return res.status(200).json({ data: events });
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

router.get('/get-event/:id', validateToken, async (req, res) => {
    try {
        const event = await EventModel.findById(req.params.id);
        return res.status(200).json({ data: event });
    } catch (error) {
        return res.status(500).json({ message: 'Internal Server Error', error: error.message });
    }
});

module.exports = router;