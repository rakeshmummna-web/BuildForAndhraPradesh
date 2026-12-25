const express = require('express');
const EventConfig = require('../models/EventConfig');

const router = express.Router();

// GET /api/event - Returns official event config, timeline, phases, benefits & guidelines
router.get('/', async (_req, res, next) => {
  try {
    const config = await EventConfig.findOne({ slug: 'build-for-andhra-pradesh-e1' }).lean();
    if (!config) {
      return res.status(404).json({
        success: false,
        message: 'Event configuration not found. Run seed script.',
      });
    }
    return res.json({ success: true, source: 'mongodb', data: config });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
