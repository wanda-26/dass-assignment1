const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  
  name: { type: String, required: true },
  description: { type: String, required: true },
  type: { 
    type: String, 
    enum: ['Normal', 'Merchandise'], 
    required: true 
  },
  eligibility: { 
    type: String, 
    enum: ['IIIT', 'Non-IIIT', 'All'], 
    default: 'All' 
  },
  
  registrationDeadline: { type: Date, required: true },
  eventStartDate: { type: Date, required: true }, 
  eventEndDate: { type: Date, required: true }, 
  registrationLimit: { type: Number, default: 0 }, 
  
  status: { 
    type: String, 
    enum: ['Draft', 'Published', 'Ongoing', 'Closed'], 
    default: 'Draft' 
  },

  
  organizer: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  
  
  registrationFee: { type: Number, default: 0 },
  tags: [{ type: String }],
  formFields: [{
    label: String,
    fieldType: { type: String, enum: ['text', 'number', 'dropdown', 'checkbox'] },
    options: [String], 
    required: { type: Boolean, default: false }
  }],

  
  merchItems: [{
    itemName: String,
    price: Number,
    stock: Number,
    purchaseLimitPerUser: { type: Number, default: 1 } 
  }]
}, { timestamps: true });

module.exports = mongoose.model('Event', eventSchema);