const express = require('express');
const mongoose = require('mongoose');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect } = require('../middleware/auth');
const { isEventUpcoming } = require('../utils/dateUtils');

const router = express.Router();

// GET /api/registrations/my — Current user's registrations
router.get('/my', protect, async (req, res, next) => {
  try {
    const registrations = await Registration.find({ user: req.user._id })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'name email' },
      })
      .sort({ createdAt: -1 });

    // Filter out any orphaned registrations whose event was deleted
    const valid = registrations.filter((r) => r.event !== null);
    res.json({ registrations: valid });
  } catch (err) {
    next(err);
  }
});

// POST /api/registrations/:eventId — Register atomically for an approved, upcoming event
router.post('/:eventId', protect, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.status !== 'approved') {
      return res.status(400).json({ message: 'Cannot register for an unapproved event' });
    }

    if (!isEventUpcoming(event.date, event.time)) {
      return res.status(400).json({ message: 'Cannot register for a past event' });
    }

    const alreadyRegistered = await Registration.exists({ user: req.user._id, event: eventId });
    if (alreadyRegistered) {
      return res.status(409).json({ message: 'You are already registered for this event' });
    }

    // Atomic capacity check & increment to prevent overbooking under concurrency
    const updatedEvent = await Event.findOneAndUpdate(
      {
        _id: eventId,
        status: 'approved',
        $expr: { $lt: ['$registeredCount', '$capacity'] },
      },
      { $inc: { registeredCount: 1 } },
      { new: true }
    );

    if (!updatedEvent) {
      return res.status(400).json({ message: 'Event is full' });
    }

    let registration;
    try {
      registration = await Registration.create({
        user: req.user._id,
        event: eventId,
      });
    } catch (err) {
      // Rollback seat count if duplicate registration raced past the pre-check
      await Event.findOneAndUpdate(
        { _id: eventId, registeredCount: { $gt: 0 } },
        { $inc: { registeredCount: -1 } }
      );
      if (err.code === 11000) {
        return res.status(409).json({ message: 'You are already registered for this event' });
      }
      throw err;
    }

    res.status(201).json({
      message: 'Successfully registered for event',
      registration,
      event: updatedEvent,
    });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/registrations/:eventId — Cancel registration and free a seat
router.delete('/:eventId', protect, async (req, res, next) => {
  try {
    const { eventId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(400).json({ message: 'Invalid event ID' });
    }

    const deleted = await Registration.findOneAndDelete({
      user: req.user._id,
      event: eventId,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Registration not found' });
    }

    const updatedEvent = await Event.findOneAndUpdate(
      { _id: eventId, registeredCount: { $gt: 0 } },
      { $inc: { registeredCount: -1 } },
      { new: true }
    );

    res.json({
      message: 'Registration cancelled successfully',
      event: updatedEvent,
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
