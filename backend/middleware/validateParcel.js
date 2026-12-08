const mongoose = require('mongoose');

/**
 * Validate parcel booking payload before hitting the database.
 */
const validateParcel = (req, res, next) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  if (!originHubId || !mongoose.Types.ObjectId.isValid(originHubId)) {
    return res.status(400).json({
      success: false,
      message: 'Valid originHubId is required',
    });
  }

  if (typeof destinationCity !== 'string' || destinationCity.trim().length === 0) {
    return res.status(400).json({
      success: false,
      message: 'destinationCity is required and must be a non-empty string',
    });
  }

  const parsedWeight = Number(weightKg);
  if (
    weightKg === undefined ||
    weightKg === null ||
    weightKg === '' ||
    typeof weightKg === 'boolean' ||
    Number.isNaN(parsedWeight) ||
    parsedWeight < 0.1 ||
    parsedWeight > 30
  ) {
    return res.status(400).json({
      success: false,
      message: 'weightKg must be a number between 0.1 and 30',
    });
  }

  const selectedService = serviceType === undefined ? 'standard' : serviceType;
  if (!['standard', 'express'].includes(selectedService)) {
    return res.status(400).json({
      success: false,
      message: "serviceType must be either 'standard' or 'express'",
    });
  }

  return next();
};

module.exports = validateParcel;
