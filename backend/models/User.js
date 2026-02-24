const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const userSchema = new mongoose.Schema({
  
  firstName: { type: String, required: true },
  lastName: { type: String }, 
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['Participant', 'Organizer', 'Admin'], default: 'Participant' },
  
  isActive: { type: Boolean, default: true },
  category: { type: String, default: 'None' }, 
  participantType: { type: String, enum: ['IIIT', 'Non-IIIT', 'NA'], default: 'NA' },

  contactNumber: { type: String, default: '' },
  college: { type: String, default: '' },
  interests: [{ type: String }],
  following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
 

  
  organizerFields: {
    organizerName: { type: String }, 
    category: { type: String },
    contactNumber: { type: String },
    description: { type: String },
    collegeOrOrgName: { type: String },
    discordWebhook: { type: String } 
  },
  passwordResetRequests: [{
    status: { type: String, enum: ['Pending', 'Approved', 'Rejected'], default: 'Pending' },
    requestDate: { type: Date, default: Date.now },
    reason: { type: String },        
    adminComments: { type: String }, 
    resolvedAt: { type: Date }
  }]
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('User', userSchema);