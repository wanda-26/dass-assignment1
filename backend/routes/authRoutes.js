const express = require('express');
const router = express.Router();
const { registerUser, loginUser, createOrganizer, getUserProfile, updateUserProfile, getOrganizers, requestPasswordReset, getResetRequests,  getClubs, toggleFollowClub, changePassword, getSystemStats, deleteOrganizer, toggleOrganizerStatus, handleResetRequest} = require('../controllers/authController');
const { protect, admin } = require('../middleware/authMiddleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/create-organizer', protect, admin, createOrganizer); // Protected Route
// Profile routes (Protected so only logged-in users can access them)

router.get('/stats', protect, admin, getSystemStats);
router.delete('/organizers/:id', protect, admin, deleteOrganizer);

router.put('/organizers/:id/status', protect, admin, toggleOrganizerStatus);
router.get('/organizers', protect, getOrganizers);
router.get('/profile', protect, getUserProfile);
router.put('/profile', protect, updateUserProfile);

// Password Reset Routes
router.post('/request-reset', protect, requestPasswordReset); // Any logged-in user
router.get('/reset-requests', protect,admin, getResetRequests);     // Admin only
router.put('/reset-handle', protect,admin, handleResetRequest);     // Admin only
router.put('/change-password', protect, changePassword);
// Participant Routes
router.get('/clubs', protect, getClubs);
router.post('/clubs/:id/follow', protect, toggleFollowClub);
module.exports = router;

