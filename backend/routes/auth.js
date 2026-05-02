const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Tenant = require('../models/Tenant');
const router = express.Router();

// Mock Setup Route to initialize data quickly
router.post('/setup', async (req, res) => {
  try {
    let tenant = await Tenant.findOne({ name: 'Default School' });
    if (!tenant) {
      tenant = new Tenant({ name: 'Default School', domain: 'default.edu' });
      await tenant.save();
    }

    const roles = ['Admin', 'Teacher', 'Student'];
    const usersCreated = [];

    for (let role of roles) {
      const email = `${role.toLowerCase()}@school.com`;
      const existing = await User.findOne({ email });
      if (!existing) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);
        const user = new User({
          tenantId: tenant._id,
          name: `Test ${role}`,
          email,
          password: hashedPassword,
          role
        });
        await user.save();
        usersCreated.push(user.email);
      }
    }
    res.json({ message: 'Setup complete', usersCreated, tenantId: tenant._id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    let tenant = await Tenant.findOne({ name: 'Default School' });
    if (!tenant) {
      tenant = new Tenant({ name: 'Default School', domain: 'default.edu' });
      await tenant.save();
    }

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: 'Email already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    
    const user = new User({
      tenantId: tenant._id,
      name,
      email,
      password: hashedPassword,
      role
    });
    
    await user.save();
    
    const token = jwt.sign(
      { _id: user._id, role: user.role, tenantId: user.tenantId, name: user.name }, 
      process.env.JWT_SECRET || 'fallback_secret_key', 
      { expiresIn: '1d' }
    );
    res.json({ token, user: { _id: user._id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid email or password' });

    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) return res.status(400).json({ error: 'Invalid email or password' });

    const token = jwt.sign(
      { _id: user._id, role: user.role, tenantId: user.tenantId, name: user.name }, 
      process.env.JWT_SECRET || 'fallback_secret_key', 
      { expiresIn: '1d' }
    );
    res.json({ token, user: { _id: user._id, name: user.name, role: user.role, email: user.email } });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
