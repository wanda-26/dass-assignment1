const express = require('express');
const router = express.Router();
// MAKE SURE registerForEvent IS IN THIS LIST:
const { createEvent, getEvents, registerForEvent, getEventById, getMyEvents, getOrganizerEvents, getMyTickets, updateEvent, deleteEvent} = require('../controllers/eventController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', getEvents);
router.post('/', protect, createEvent);

router.get('/my-events', protect, getMyEvents);
router.get('/organizer-events', protect, getOrganizerEvents);
router.get('/my-tickets', protect, getMyTickets);
// THESE TWO LINES MUST BE AT THE BOTTOM:
router.get('/:id', getEventById);
router.post('/:id/register', protect, registerForEvent);
router.put('/:id', protect, updateEvent);
router.delete('/:id', protect, deleteEvent);
module.exports = router;