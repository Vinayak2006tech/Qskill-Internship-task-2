const express = require('express');
const Event = require('../models/Event');
const { protect, requireAdmin } = require('../middleware/auth');

const router = express.Router();

router.use(protect, requireAdmin);

// GET /api/admin/events/pending — List pending events for moderation
router.get('/events/pending', async (req, res, next) => {
  try {
    const { search } = req.query;
    let events = await Event.find({ status: 'pending' })
      .populate('organizer', 'name email')
      .sort({ createdAt: 1 });

    if (search && String(search).trim()) {
      const q = String(search).trim().toLowerCase();
      events = events.filter(
        (ev) =>
          ev.title.toLowerCase().includes(q) ||
          (ev.organizer && ev.organizer.name.toLowerCase().includes(q)) ||
          ev.location.toLowerCase().includes(q)
      );
    }

    res.json({ events });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/stats — Dashboard counts for admin panel
router.get('/stats', async (_req, res, next) => {
  try {
    const [pendingEvents, approvedCount, rejectedCount] = await Promise.all([
      Event.find({ status: 'pending' }).select('capacity'),
      Event.countDocuments({ status: 'approved' }),
      Event.countDocuments({ status: 'rejected' }),
    ]);

    const pendingCount = pendingEvents.length;
    const queuedCapacity = pendingEvents.reduce((sum, ev) => sum + (ev.capacity || 0), 0);

    res.json({
      stats: {
        pendingCount,
        approvedCount,
        rejectedCount,
        queuedCapacity,
      },
    });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/events/:id/approve — Approve a pending event
router.patch('/events/:id/approve', async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status: 'approved' },
      { new: true }
    ).populate('organizer', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event approved', event });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/admin/events/:id/reject — Reject a pending event
router.patch('/events/:id/reject', async (req, res, next) => {
  try {
    const event = await Event.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    ).populate('organizer', 'name email');

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    res.json({ message: 'Event rejected', event });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
