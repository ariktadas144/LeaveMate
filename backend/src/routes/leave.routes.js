const express = require('express');
const router = express.Router();
const {
    applyLeave,
    getMyLeaves,
    getAllLeaves,
    getLeaveById,
    reviewLeave,
    getStats,
} = require('../controllers/leave.controller');
const { protect, authorize } = require('../middleware/auth.middleware');

// All routes require authentication
router.use(protect);

// Employee: apply for leave
router.post('/', authorize('employee'), applyLeave);

// Employee: view their own leaves
router.get('/my', authorize('employee'), getMyLeaves);

// Employer: dashboard stats
router.get('/stats', authorize('employer'), getStats);

// Employer: view all leaves (with optional ?status=Pending|Approved|Rejected&employeeId=)
router.get('/', authorize('employer'), getAllLeaves);

// Both: get single leave by ID (RBAC enforced in controller)
router.get('/:id', getLeaveById);

// Employer: approve or reject a leave
router.patch('/:id/review', authorize('employer'), reviewLeave);

module.exports = router;
