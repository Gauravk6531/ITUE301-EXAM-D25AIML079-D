const mongoose = require('mongoose');
const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const parcelEvents = require('../events/parcelEvents');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

/**
 * Generate a unique tracking ID with prefix SP + timestamp + 4 random digits.
 */
const generateTrackingId = () => {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `SP${Date.now()}${randomDigits}`;
};

/**
 * POST /api/v1/parcels
 * Book a new parcel (customer only).
 */
const bookParcel = async (req, res, next) => {
  try {
    const { originHubId, destinationCity, weightKg, serviceType } = req.body;

    const hub = await Hub.findById(originHubId);
    if (!hub || !hub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is currently not operational',
      });
    }

    const numericWeight = Number(weightKg);
    const selectedService = serviceType || 'standard';
    const charge = Math.round(
      (50 + 20 * numericWeight) * (selectedService === 'express' ? 1.5 : 1)
    );

    const parcel = await Parcel.create({
      trackingId: generateTrackingId(),
      customerId: req.user.id,
      originHubId: hub._id,
      destinationCity: destinationCity.trim(),
      weightKg: numericWeight,
      serviceType: selectedService,
      charge,
      status: 'booked',
    });

    const customer = await Customer.findById(req.user.id).select('email');
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer ? customer.email : 'unknown',
    });

    return res.status(201).json({
      success: true,
      message: 'Parcel booked successfully',
      trackingId: parcel.trackingId,
      data: parcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/parcels
 * Fetch all parcels for delivery agents, newest first.
 */
const getAllParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/v1/parcels/my
 * Fetch all parcels belonging to the authenticated customer, newest first.
 */
const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      count: parcels.length,
      data: parcels,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/cancel
 * Cancel a parcel (owner only, only while status is 'booked').
 */
const cancelParcel = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID',
      });
    }

    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied: you are not the owner of this parcel',
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel parcel with status '${parcel.status}'`,
      });
    }

    parcel.status = 'cancelled';
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: 'Parcel cancelled successfully',
      data: parcel,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/parcels/:id/status
 * Advance parcel status to the immediate next stage (agent only).
 */
const updateParcelStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid parcel ID',
      });
    }

    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'New status is required',
      });
    }

    const parcel = await Parcel.findById(id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found',
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const newIndex = FLOW.indexOf(status);

    if (currentIndex === -1 || newIndex !== currentIndex + 1) {
      const expectedNext = currentIndex !== -1 ? FLOW[currentIndex + 1] : null;
      return res.status(400).json({
        success: false,
        message: expectedNext
          ? `Invalid status transition from '${parcel.status}' to '${status}'. Expected '${expectedNext}'`
          : `Parcel with status '${parcel.status}' cannot be updated further`,
      });
    }

    parcel.status = status;
    await parcel.save();

    return res.status(200).json({
      success: true,
      message: 'Parcel status updated successfully',
      data: parcel,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  bookParcel,
  getAllParcels,
  getMyParcels,
  cancelParcel,
  updateParcelStatus,
};
