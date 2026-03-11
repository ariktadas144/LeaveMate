const Leave = require('../models/leave.model');
const User = require('../models/user.model');

// POST /api/leaves — Employee applies for leave
const applyLeave = async (req, res) => {
    try {
        const { leaveType, startDate, endDate, reason } = req.body;

        // Basic validation
        if (!leaveType || !startDate || !endDate || !reason) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const start = new Date(startDate);
        const end = new Date(endDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (isNaN(start) || isNaN(end)) {
            return res.status(400).json({ success: false, message: 'Invalid date format' });
        }
        if (start < today) {
            return res.status(400).json({ success: false, message: 'Start date cannot be in the past' });
        }
        if (end < start) {
            return res.status(400).json({ success: false, message: 'End date must be on or after start date' });
        }
        if (reason.trim().length < 10) {
            return res.status(400).json({ success: false, message: 'Reason must be at least 10 characters' });
        }

        const leave = await Leave.create({
            employee: req.user.id,
            leaveType,
            startDate: start,
            endDate: end,
            reason: reason.trim(),
        });

        await leave.populate('employee', 'name email department');

        res.status(201).json({
            success: true,
            message: 'Leave application submitted successfully',
            leave,
        });
    } catch (error) {
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((e) => e.message);
            return res.status(400).json({ success: false, message: messages.join('. ') });
        }
        res.status(500).json({ success: false, message: 'Server error while applying for leave' });
    }
};

// GET /api/leaves/my — Employee views their own leaves
const getMyLeaves = async (req, res) => {
    try {
        const leaves = await Leave.find({ employee: req.user.id })
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: leaves.length, leaves });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching leaves' });
    }
};

// GET /api/leaves — Employer views all leaves
const getAllLeaves = async (req, res) => {
    try {
        const { status, employeeId } = req.query;
        const filter = {};

        if (status && ['Pending', 'Approved', 'Rejected'].includes(status)) {
            filter.status = status;
        }
        if (employeeId) {
            filter.employee = employeeId;
        }

        const leaves = await Leave.find(filter)
            .populate('employee', 'name email department')
            .populate('reviewedBy', 'name email')
            .sort({ createdAt: -1 });

        res.json({ success: true, count: leaves.length, leaves });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching leaves' });
    }
};

// GET /api/leaves/:id — Get single leave
const getLeaveById = async (req, res) => {
    try {
        const leave = await Leave.findById(req.params.id)
            .populate('employee', 'name email department')
            .populate('reviewedBy', 'name email');

        if (!leave) {
            return res.status(404).json({ success: false, message: 'Leave application not found' });
        }

        // Employees can only see their own
        if (req.user.role === 'employee' && leave.employee._id.toString() !== req.user.id) {
            return res.status(403).json({ success: false, message: 'Access denied' });
        }

        res.json({ success: true, leave });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching leave' });
    }
};

// PATCH /api/leaves/:id/review — Employer approves or rejects
const reviewLeave = async (req, res) => {
    try {
        const { status, reviewNote } = req.body;

        if (!status || !['Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ success: false, message: 'Status must be Approved or Rejected' });
        }

        const leave = await Leave.findById(req.params.id);
        if (!leave) {
            return res.status(404).json({ success: false, message: 'Leave application not found' });
        }

        if (leave.status !== 'Pending') {
            return res.status(400).json({ success: false, message: 'Only pending leave applications can be reviewed' });
        }

        leave.status = status;
        leave.reviewedBy = req.user.id;
        leave.reviewNote = reviewNote ? reviewNote.trim() : '';
        await leave.save();

        await leave.populate('employee', 'name email department');
        await leave.populate('reviewedBy', 'name email');

        res.json({
            success: true,
            message: `Leave application ${status.toLowerCase()} successfully`,
            leave,
        });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error reviewing leave' });
    }
};

// GET /api/leaves/stats — Employer dashboard stats
const getStats = async (req, res) => {
    try {
        const [total, pending, approved, rejected, employeeCount] = await Promise.all([
            Leave.countDocuments(),
            Leave.countDocuments({ status: 'Pending' }),
            Leave.countDocuments({ status: 'Approved' }),
            Leave.countDocuments({ status: 'Rejected' }),
            User.countDocuments({ role: 'employee' }),
        ]);

        res.json({ success: true, stats: { total, pending, approved, rejected, employeeCount } });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error fetching stats' });
    }
};

module.exports = { applyLeave, getMyLeaves, getAllLeaves, getLeaveById, reviewLeave, getStats };
