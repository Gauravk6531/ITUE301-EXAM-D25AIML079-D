const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

/**
 * Format safe customer fields (never include password).
 */
const toSafeCustomer = (customer) => ({
  id: customer._id,
  name: customer.name,
  email: customer.email,
  phone: customer.phone,
  role: customer.role,
});

/**
 * POST /api/v1/auth/register
 * Register a new customer account (always assigns role: 'customer').
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, phone, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existingCustomer = await Customer.findOne({ email: normalizedEmail });
    if (existingCustomer) {
      return res.status(409).json({
        success: false,
        message: 'Email is already registered',
      });
    }

    const hashedPassword = await bcrypt.hash(String(password), 10);

    const assignedRole = role === 'agent' ? 'agent' : 'customer';

    const customer = await Customer.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone ? String(phone).trim() : undefined,
      role: assignedRole,
    });

    return res.status(201).json({
      success: true,
      message: 'Customer registered successfully',
      data: toSafeCustomer(customer),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/v1/auth/login
 * Authenticate a customer and return a signed JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    // Explicitly select password because Customer schema sets select: false
    const customer = await Customer.findOne({ email: normalizedEmail }).select('+password');
    if (!customer) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const isPasswordMatch = await bcrypt.compare(String(password), customer.password);
    if (!isPasswordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = jwt.sign(
      { id: customer._id, role: customer.role },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      data: toSafeCustomer(customer),
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  register,
  login,
};
