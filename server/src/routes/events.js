const express = require('express');
const { body } = require('express-validator');
const Event = require('../models/Event');
const Registration = require('../models/Registration');
const { protect, optionalAuth } = require('../middleware/auth');
const { handleValidation } = require('../utils/validate');

const router = express.Router();

const eventValidation = [
  body('title').trim().isLength({ min: 3, max: 160 }).withMessage('Title must be between 3 and 160 characters'),
  body('description').trim().isLength({ min: 10, max: 5000 }).withMessage('Description must be at least 10 characters'),
  body('date').isISO8601().withMessage('Valid event date is required'),
  body('time').trim().notEmpty().withMessage('Event time is required'),
  body('location').trim().isLength({ min: 2, max: 200 }).withMessage('Location must be between 2 and 200 characters'),
  body('capacity').isInt({ min: 1 }).withMessage('Capacity must be an integer of at least 1').toInt(),
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// GET /api/events — List approved events with search, date range, and location filters
router.get('/', async (req, res, next) => {
  try {
    const { search, location, startDate, endDate } = req.query;
    const filter = { status: 'approved' };

    if (search && String(search).trim()) {
      filter.title = { $regex: escapeRegex(String(search).trim()), $options: 'i' };
    }

    if (location && String(location).trim() && String(location).toLowerCase() !== 'all') {
      filter.location = { $regex: escapeRegex(String(location).trim()), $options: 'i' };
    }

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        if (!Number.isNaN(start.getTime())) {
          start.setUTCHours(0, 0, 0, 0);
          filter.date.$gte = start;
        }
      }
      if (endDate) {
        const end = new Date(endDate);
        if (!Number.isNaN(end.getTime())) {
          end.setUTCHours(23, 59, 59, 999);
          filter.date.$lte = end;
        }
      }
      if (Object.keys(filter.date).length === 0) {
        delete filter.date;
      }
    }

    const events = await Event.find(filter)
      .populate('organizer', 'name email')
      .sort({ date: 1, createdAt: -1 });

    res.json({ events });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/my — Authenticated user's own events
router.get('/my', protect, async (req, res, next) => {
  try {
    const events = await Event.find({ organizer: req.user._id })
      .populate('organizer', 'name email')
      .sort({ createdAt: -1 });

    res.json({ events });
  } catch (err) {
    next(err);
  }
});

// GET /api/events/:id — Event details (unapproved visible only to owner or admin)
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id).populate('organizer', 'name email');
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (event.status !== 'approved') {
      const isOwner = req.user && event.organizer && event.organizer._id.equals(req.user._id);
      const isAdmin = req.user && req.user.role === 'admin';
      if (!isOwner && !isAdmin) {
        return res.status(403).json({ message: 'You do not have permission to view this event' });
      }
    }

    let isRegistered = false;
    if (req.user) {
      const existingReg = await Registration.exists({ user: req.user._id, event: event._id });
      isRegistered = Boolean(existingReg);
    }

    res.json({ event, isRegistered });
  } catch (err) {
    next(err);
  }
});

// POST /api/events — Create a new event (always starts as pending)
router.post('/', protect, eventValidation, handleValidation, async (req, res, next) => {
  try {
    const { title, description, date, time, location, capacity } = req.body;
    const event = await Event.create({
      title,
      description,
      date: new Date(date),
      time,
      location,
      capacity,
      organizer: req.user._id,
      status: 'pending',
    });

    await event.populate('organizer', 'name email');
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
});

// PUT /api/events/:id — Update event (owner or admin; non-admin edits reset status to pending)
router.put('/:id', protect, eventValidation, handleValidation, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const isOwner = event.organizer.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the event organizer or an admin can edit this event' });
    }

    const { title, description, date, time, location, capacity } = req.body;
    if (capacity < event.registeredCount) {
      return res.status(400).json({
        message: `Capacity cannot be set below current registrations (${event.registeredCount})`,
      });
    }

    event.title = title;
    event.description = description;
    event.date = new Date(date);
    event.time = time;
    event.location = location;
    event.capacity = capacity;

    if (!isAdmin) {
      event.status = 'pending';
    }

    await event.save();
    await event.populate('organizer', 'name email');
    res.json({ event });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/events/:id — Delete event (owner or admin)
router.delete('/:id', protect, async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    const isOwner = event.organizer.equals(req.user._id);
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Only the event organizer or an admin can delete this event' });
    }

    await Registration.deleteMany({ event: event._id });
    await event.deleteOne();

    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
