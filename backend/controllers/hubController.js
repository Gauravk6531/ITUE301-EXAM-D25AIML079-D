const Hub = require('../models/Hub');
const cache = require('../config/cache');

const HUBS_CACHE_KEY = 'hubs:all';

/**
 * GET /api/v1/hubs
 * List all hubs with 60s node-cache caching and X-Cache header.
 */
const getHubs = async (req, res, next) => {
  try {
    const cachedHubs = cache.get(HUBS_CACHE_KEY);
    if (cachedHubs) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        count: cachedHubs.length,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ city: 1 }).lean();
    cache.set(HUBS_CACHE_KEY, hubs);

    res.set('X-Cache', 'MISS');
    return res.status(200).json({
      success: true,
      count: hubs.length,
      data: hubs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/hubs/:id
 * Toggle a hub's isOperational status (agent only) and invalidate hubs cache.
 */
const toggleHubStatus = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found',
      });
    }

    hub.isOperational = !hub.isOperational;
    await hub.save();

    cache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      message: 'Hub operational status updated',
      data: hub,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getHubs,
  toggleHubStatus,
};
