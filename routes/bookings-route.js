const express = require("express");
const router = express.Router();
const validateToken = require('../middlewares/validate-token');
const sendEmail = require("../helpers/send-email")
const BookingModel = require("../models/booking-model");
const EventModel = require("../models/event-model");
const UserModel = require('../models/user-model');
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);


router.post("/create-booking", validateToken, async (req, res) => {
  try {
    req.body.user = req.user.id;

    // 1. Find the event
    const event = await EventModel.findById(req.body.event);




    // create booking
    const booking = await BookingModel.create(req.body);

    // update event tickets
    // const event = await EventModel.findById(req.body.event);
    const ticketTypes = event.ticketTypes;

    const updatedTicketTypes = ticketTypes.map((ticketType) => {
      if (ticketType.name === req.body.ticketType) {
        ticketType.booked =
          Number(ticketType.booked ?? 0) + Number(req.body.ticketsCount);

        ticketType.available =
          Number(ticketType.available ?? ticketType.limit) -
          Number(req.body.ticketsCount);
      }

      return ticketType;
    });

    await EventModel.findByIdAndUpdate(
      req.body.event,
      { ticketTypes: updatedTicketTypes }
    );


    // Sending Booking Confirmation
    const userObj = await UserModel.findById(req.user.id);
    console.log(userObj)
    const emailPayload = {
      email: userObj.email,
      subject: "Booking Confirmation - ShowTime",
      text: `You have successfully booked ${req.body.ticketsCount} ticket(s) for ${event.eventName}.`,
      html: ""
    }

    await sendEmail(emailPayload);

    // -------

    res.status(201).json({
      success: true,
      message: "Booking created successfully",
      data: booking,
    })

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Something went wrong",
      error: error.message,
    });
  }
});



router.get("/get-user-bookings", validateToken, async (req, res) => {
  try {

    const bookings = await BookingModel.find({ user: req.user.id }).populate("event");
    return res.status(200).json({ data: bookings });
  } catch (error) {
    return res.status(500).json({ message: error.message })
  }
});

router.get("/get-all-bookings", validateToken, async (req, res) => {
  try {
    const bookings = await BookingModel.find().populate("event").populate("user").sort({ createdAt: -1 });
    return res.status(200).json({ data: bookings });
  }
  catch (error) {

    return res.status(500).json({ message: error.message });

  }
})


router.post("/cancel-booking", validateToken, async (req, res) => {
  try {
    const { eventId, paymentId, bookingId, ticketsCount, ticketTypeName } =
      req.body;

    const refund = await stripe.refunds.create({
      payment_intent: paymentId,
    });

    if (refund.status === "succeeded") {
      await BookingModel.findByIdAndUpdate(bookingId, { status: "cancelled" });

      // update event tickets
      const event = await EventModel.findById(eventId);
      const ticketTypes = event.ticketTypes;
      const updatedTicketTypes = ticketTypes.map((ticketType) => {
        if (ticketType.name === ticketTypeName) {
          ticketType.booked =
            Number(ticketType.booked ?? 0) - Number(ticketsCount);
          ticketType.available =
            Number(ticketType.available ?? ticketType.limit) +
            Number(ticketsCount);
        }
        return ticketType;
      });

      await EventModel.findByIdAndUpdate(eventId, {
        ticketTypes: updatedTicketTypes,
      });


      const userObj = await UserModel.findById(req.user.id);
      const emailPayload = {
        email: userObj.email,
        subject: "Booking Cancellation - ShowTime",
        text: `You have successfully cancelled your booking for ${event.eventName}.`,
        html: ``,
      };

      await sendEmail(emailPayload);

      res.status(200).json({
        success: true,
        message: "Booking cancelled successfully",
      });
    }
  } catch (error) {
    res.status(500).json({
      error: error.message,
    });
  }
});


module.exports = router;
