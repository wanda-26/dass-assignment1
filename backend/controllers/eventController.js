const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const qrcode = require('qrcode');
const sgMail = require('@sendgrid/mail');
const crypto = require('crypto');

if (process.env.SENDGRID_API_KEY) {
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
}

const createEvent = async (req, res) => {
  try {
    const { 
      name, description, type, eligibility, 
      registrationDeadline, eventStartDate, eventEndDate, 
      registrationLimit, registrationFee, tags,
      formFields, merchItems, status 
    } = req.body;

    const event = await Event.create({
      name, description, type, eligibility,
      registrationDeadline, eventStartDate, eventEndDate,
      registrationLimit: registrationLimit || 0,
      registrationFee: registrationFee || 0,
      tags: tags || [],
      status: status || 'Draft',
      organizer: req.user.id,
      formFields: type === 'Normal' ? formFields : [],
      merchItems: type === 'Merchandise' ? merchItems : []
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getEvents = async (req, res) => {
  try {

    const events = await Event.find({ status: { $in: ['Published', 'Ongoing'] } })
      .populate('organizer', 'firstName lastName category');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const registerForEvent = async (req, res) => {
  try {
    
    const { itemId, quantity = 1, formResponses } = req.body;
    
    const event = await Event.findById(req.params.id);
    const user = await User.findById(req.user.id);

    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }

    if (!event.participants) event.participants = [];

    
    if (new Date() > new Date(event.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed.' });
    }

    
    if (event.participants.includes(req.user.id)) {
      return res.status(400).json({ message: 'You are already registered for this event!' });
    }

    
    if (event.registrationLimit > 0 && event.participants.length >= event.registrationLimit) {
      return res.status(400).json({ message: 'Sorry, this event is completely full.' });
    }

    
    if (event.eligibility === 'IIIT' && user.participantType !== 'IIIT') {
      return res.status(403).json({ message: 'This event is restricted to IIIT students only.' });
    }
    if (event.eligibility === 'Non-IIIT' && user.participantType !== 'Non-IIIT') {
      return res.status(403).json({ message: 'This event is restricted to Non-IIIT participants only.' });
    }

    
    if (event.status === 'Draft' || event.status === 'Closed') {
      return res.status(400).json({ message: 'Registration is not open for this event.' });
    }

    
    if (event.type === 'Merchandise') {
      if (itemId) {
        const item = event.merchItems.id(itemId);
        if (!item || item.stock < quantity) {
          return res.status(400).json({ message: 'This item is out of stock!' });
        }
        item.stock -= quantity; 
      } else if (event.merchItems && event.merchItems.length > 0) {
        
        if (event.merchItems[0].stock <= 0) {
          return res.status(400).json({ message: 'Merchandise out of stock!' });
        }
        event.merchItems[0].stock -= 1;
      }
    }

    
    event.participants.push(req.user.id);
    await event.save();

    
    const ticketId = `FEL-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    const qrData = JSON.stringify({ ticketId, eventId: event._id, userId: user._id });
    const qrCodeBase64 = await qrcode.toDataURL(qrData); 

    const ticket = await Ticket.create({
      ticketId,
      user: user._id,
      event: event._id,
      qrCode: qrCodeBase64,
      formResponses: formResponses || [] 
    });

    
    if (process.env.SENDGRID_API_KEY) {
      const msg = {
        to: user.email,
        from: process.env.SENDGRID_FROM_EMAIL || 'noreply@felicity.com', 
        subject: `Ticket Confirmation: ${event.name}`,
        html: `
          <h2>Registration Successful!</h2>
          <p>Hi ${user.firstName}, your registration is confirmed for <strong>${event.name}</strong>.</p>
          <p><strong>Ticket ID:</strong> ${ticketId}</p>
          <p>Please find your QR code attached.</p>
        `,
        attachments: [
          {
            content: qrCodeBase64.split("base64,")[1],
            filename: `ticket-${ticketId}.png`,
            type: 'image/png',
            disposition: 'attachment',
          },
        ],
      };
      sgMail.send(msg).catch(err => console.error("SendGrid Error:", err));
    }

    res.status(200).json({ message: 'Registration Successful! Ticket generated.', ticketId });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ message: error.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('organizer', 'firstName lastName category')
      
      .populate('participants', 'firstName lastName email contactNumber college participantType');
      
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ message: 'Event not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ participants: req.user.id })
      .populate('organizer', 'firstName lastName category');
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getOrganizerEvents = async (req, res) => {
  try {
    
    const events = await Event.find({ organizer: req.user.id }).sort({ eventStartDate: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyTickets = async (req, res) => {
  try {
    const Ticket = require('../models/Ticket'); 
    const tickets = await Ticket.find({ user: req.user.id })
      .populate({
        path: 'event',
        populate: { path: 'organizer', select: 'firstName lastName' }
      })
      .sort({ createdAt: -1 });
      
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);

    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized to edit this event' });
    }

    const { status, description, registrationDeadline, registrationLimit, formFields, ...otherUpdates } = req.body;
    
    
    
    if (event.status === 'Ongoing' || event.status === 'Closed') {
      if (status && status !== event.status) {
        event.status = status; 
        await event.save();
        return res.json(event);
      }
      return res.status(400).json({ message: 'Cannot edit an Ongoing or Closed event.' });
    }

    
    
    if (event.status === 'Published') {
      
      if (status === 'Closed') event.status = 'Closed';
      
      
      if (description) event.description = description;
      if (registrationDeadline) event.registrationDeadline = registrationDeadline;
      if (registrationLimit !== undefined) {
        
        if (registrationLimit !== 0 && registrationLimit < event.participants.length) {
           return res.status(400).json({ message: `Cannot set limit lower than current participants (${event.participants.length}).` });
        }
        event.registrationLimit = registrationLimit;
      }

      
      
      if (event.participants.length === 0 && formFields) {
        event.formFields = formFields;
      } else if (event.participants.length > 0 && formFields) {
         
         return res.status(400).json({ message: 'Cannot edit Form Fields. Participants have already registered.' });
      }

      await event.save();
      return res.json(event);
    }

    
    
    if (event.status === 'Draft') {
      
      Object.assign(event, req.body);
      await event.save();
      return res.json(event);
    }

    res.status(400).json({ message: 'Invalid Event Status Update' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    if (event.organizer.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    
    if (event.participants.length > 0) {
      return res.status(400).json({ message: 'Cannot delete event with registered participants. Cancel it instead.' });
    }

    await event.remove();
    res.json({ message: 'Event removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
module.exports = { createEvent, getEvents, registerForEvent, getEventById, getMyEvents, getOrganizerEvents, getMyTickets, updateEvent, deleteEvent };