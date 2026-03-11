const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const leaveRoutes = require('./routes/leave.routes');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/leaves', leaveRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'LeaveMate API is running' });
});

// Serve frontend in production (Single-Service Deployment)
const path = require('path');
app.use(express.static(path.join(__dirname, '../../frontend/dist')));

// Any unhandled generic route gets the Vue frontend app
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../../frontend/dist/index.html'));
});

// 404 API handler (only hits if it was an /api route that didn't match)
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API Route not found' });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

module.exports = app;
