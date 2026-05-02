const express = require('express');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');
const User = require('../models/User');
const Grade = require('../models/Grade');
const Attendance = require('../models/Attendance');
const router = express.Router();

router.use(authMiddleware);

// Admin Route
router.get('/admin/stats', roleMiddleware(['Admin']), async (req, res) => {
  try {
    const userCount = await User.countDocuments({ tenantId: req.user.tenantId });
    const users = await User.find({ tenantId: req.user.tenantId }).select('-password');
    res.json({ totalUsers: userCount, users, message: 'Welcome Admin' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Teacher Routes
router.get('/teacher/students', roleMiddleware(['Teacher', 'Admin']), async (req, res) => {
  try {
    const students = await User.find({ tenantId: req.user.tenantId, role: 'Student' }).select('-password');
    res.json({ students });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/teacher/grade', roleMiddleware(['Teacher']), async (req, res) => {
  try {
    const { studentId, subject, score } = req.body;
    const grade = new Grade({
      tenantId: req.user.tenantId,
      studentId,
      teacherId: req.user._id,
      subject,
      score
    });
    await grade.save();
    res.json({ message: 'Grade added successfully', grade });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/teacher/attendance', roleMiddleware(['Teacher']), async (req, res) => {
  try {
    const { studentId, status, date } = req.body;
    const attendance = new Attendance({
      tenantId: req.user.tenantId,
      studentId,
      status,
      date: date || new Date()
    });
    await attendance.save();
    res.json({ message: 'Attendance recorded successfully', attendance });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Student Route
router.get('/student/info', roleMiddleware(['Student']), async (req, res) => {
  try {
    const grades = await Grade.find({ studentId: req.user._id }).sort({ date: -1 });
    const attendanceRecords = await Attendance.find({ studentId: req.user._id });
    
    const presentCount = attendanceRecords.filter(a => a.status === 'Present').length;
    const attendancePercentage = attendanceRecords.length > 0 
      ? Math.round((presentCount / attendanceRecords.length) * 100) + '%'
      : 'No Records Yet';

    res.json({ 
      grades,
      attendance: attendancePercentage,
      attendanceRecords
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get Current User Profile
router.get('/me', async (req, res) => {
  const user = await User.findById(req.user._id).select('-password');
  res.json(user);
});

module.exports = router;
