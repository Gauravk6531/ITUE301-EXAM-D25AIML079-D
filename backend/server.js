const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const authRoutes = require('./routes/authRoutes');
const hubRoutes = require('./routes/hubRoutes');
const parcelRoutes = require('./routes/parcelRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Register event listeners once at server startup
require('./listeners/notificationListener');

// Load environment variables from backend/.env
dotenv.config({ path: path.resolve(__dirname, '.env') });

const app = express();

// 1. Global request logger middleware
app.use(requestLogger);

// 2. Parse incoming JSON request bodies
app.use(express.json());

// 3. Enable Cross-Origin Resource Sharing (CORS)
app.use(cors());

// 4. Health check route for server testing
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'SwiftParcel API server is healthy',
  });
});

// 5. Mount API v1 routers
const apiV1Router = express.Router();
apiV1Router.use('/auth', authRoutes);
apiV1Router.use('/hubs', hubRoutes);
apiV1Router.use('/parcels', parcelRoutes);
apiV1Router.use('/admin', adminRoutes);
app.use('/api/v1', apiV1Router);

// 6. 404 Not Found handler for unmatched routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// 7. Global error handler (must be registered last)
app.use((err, req, res, next) => {
  console.error(err.message);

  if (err.name === 'ValidationError') {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: errors[0] || 'Validation error',
      errors,
    });
  }

  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    return res.status(409).json({
      success: false,
      message: `${field} already exists`,
    });
  }

  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid ${err.path || 'ID'} format`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500 ? 'Internal Server Error' : err.message || 'Request failed';

  return res.status(statusCode).json({
    success: false,
    message,
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

if (require.main === module) {
  startServer();
}

module.exports = app;
