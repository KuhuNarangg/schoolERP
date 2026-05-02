const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  domain: {
    type: String,
    unique: true,
    sparse: true, // Some tenants might not have custom domains immediately
  },
  subscriptionStatus: {
    type: String,
    enum: ['active', 'trial', 'suspended'],
    default: 'trial',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  }
});

module.exports = mongoose.model('Tenant', tenantSchema);
