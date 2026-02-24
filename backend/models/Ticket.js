const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  ticketId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  qrCode: { type: String, required: true }, 
  status: { type: String, enum: ['Confirmed', 'Cancelled', 'Rejected'], default: 'Confirmed' },
  formResponses: [{ 
    label: String, 
    value: String 
  }]
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);