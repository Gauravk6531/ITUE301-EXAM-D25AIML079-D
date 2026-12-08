const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');

/**
 * GET /api/v1/admin/overview
 * Return system summary counts for the admin dashboard.
 */
const getOverview = async (req, res, next) => {
  try {
    const [totalCustomers, totalHubs, totalParcels] = await Promise.all([
      Customer.countDocuments(),
      Hub.countDocuments(),
      Parcel.countDocuments(),
    ]);

    return res.status(200).json({
      success: true,
      data: {
        totalCustomers,
        totalHubs,
        totalParcels,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/v1/admin/users/:id/role
 * Allow an admin to update a user's role (customer | agent | admin).
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    if (!['customer', 'agent', 'admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "role must be 'customer', 'agent', or 'admin'",
      });
    }

    const user = await Customer.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User role updated',
      data: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getOverview,
  updateUserRole,
};
