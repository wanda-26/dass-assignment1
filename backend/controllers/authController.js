const User = require('../models/User');
const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');


const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '30d' });
};



const registerUser = async (req, res) => {
  try {
    
    let { firstName, lastName, email, password, participantType, college } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    
    if (participantType === 'IIIT') {
      const iiitEmailRegex = /^[a-zA-Z0-9._%+-]+@([a-zA-Z0-9-]+\.)?iiit\.ac\.in$/;
      if (!iiitEmailRegex.test(email)) {
        return res.status(400).json({ message: 'IIIT Participants must use a valid IIIT email address.' });
      }
      
      college = 'IIIT Hyderabad';
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password,
      role: 'Participant',
      participantType: participantType || 'Non-IIIT',
      college: college || '' 
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        firstName: user.firstName,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    if (user && (await bcrypt.compare(password, user.password))) {

      if (user.isActive === false) {
        return res.status(403).json({ message: 'Your account has been disabled/archived by the Admin.' });
      }

      res.json({
        _id: user.id,
        name: user.role === 'Organizer' && user.organizerFields?.organizerName 
                ? user.organizerFields.organizerName 
                : `${user.firstName} ${user.lastName}`,
        email: user.email,
        role: user.role,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createOrganizer = async (req, res) => {
  try {
    const { organizerName, category } = req.body;

    const emailPrefix = organizerName.toLowerCase().replace(/[^a-z0-9]/g, ''); 
    const generatedEmail = `${emailPrefix}@felicity.iiit.ac.in`;

    const userExists = await User.findOne({ email: generatedEmail });
    if (userExists) {
      return res.status(400).json({ message: `A club with the handle '${emailPrefix}' already exists. Please choose a different name.` });
    }

    const generatedPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8);

    const organizer = await User.create({
      firstName: organizerName,
      lastName: '(Club)',
      email: generatedEmail,
      password: generatedPassword, 
      role: 'Organizer',
      category: category || 'Other',
      participantType: 'NA',
      organizerFields: {
        organizerName: organizerName,
        category: category || 'Other'
      }
    });

    res.status(201).json({ 
      message: 'Organizer created successfully!', 
      credentials: { 
        email: generatedEmail, 
        password: generatedPassword 
      } 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const deleteOrganizer = async (req, res) => {
  try {
    const organizerId = req.params.id;
    const organizer = await User.findById(organizerId);

    if (!organizer) {
      return res.status(404).json({ message: 'Organizer not found' });
    }

   
    if (organizer.role !== 'Organizer') {
      return res.status(400).json({ message: 'Can only delete Organizers.' });
    }

    
    const events = await Event.find({ organizer: organizerId });
    const eventIds = events.map(e => e._id);

    
    await Ticket.deleteMany({ event: { $in: eventIds } });
    await Event.deleteMany({ organizer: organizerId });
    await User.updateMany(
      { following: organizerId },
      { $pull: { following: organizerId } }
    );

    await User.findByIdAndDelete(organizerId);

    res.json({ message: 'Organizer and all associated data deleted successfully.' });
  } catch (error) {
    console.error("Delete Error:", error);
    res.status(500).json({ message: error.message });
  }
};


const getUserProfile = async (req, res) => {
  try {
    
    const user = await User.findById(req.user.id)
      .select('-password')
      .populate('following', 'firstName lastName category'); // <-- ADD THIS LINE

    if (user) {
      res.json(user);
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (user) {
      
      user.firstName = req.body.firstName || user.firstName;
      user.lastName = req.body.lastName || user.lastName;
      user.contactNumber = req.body.contactNumber || user.contactNumber;
      user.college = req.body.college || user.college;
      user.interests = req.body.interests || user.interests;

      
      if (user.role === 'Organizer' && req.body.organizerFields) {
        user.organizerFields = {
          ...user.organizerFields,
          ...req.body.organizerFields
        };
        
        if (req.body.organizerFields.category) {
          user.category = req.body.organizerFields.category;
        }
      }

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        firstName: updatedUser.firstName,
        lastName: updatedUser.lastName,
        email: updatedUser.email,
        role: updatedUser.role,
        message: 'Profile updated successfully!'
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getOrganizers = async (req, res) => {
  try {
    
    const organizers = await User.find({ role: 'Organizer' }).select('-password');
    res.json(organizers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const requestPasswordReset = async (req, res) => {
  try {
    const { reason } = req.body;
    const user = await User.findById(req.user.id);
    
    if (!user) return res.status(404).json({ message: 'User not found' });

    const pendingRequest = user.passwordResetRequests.find(r => r.status === 'Pending');
    if (pendingRequest) {
      return res.status(400).json({ message: 'You already have a pending request.' });
    }

    user.passwordResetRequests.push({
      status: 'Pending',
      reason: reason || 'No reason provided',
      requestDate: new Date()
    });

    await user.save();
    res.json({ message: 'Password reset requested successfully.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getResetRequests = async (req, res) => {
  try {
    
    const users = await User.find({ 
      'passwordResetRequests.status': 'Pending' 
    }).select('firstName lastName email organizerFields passwordResetRequests');

    const formattedRequests = users.map(user => {
      
      const request = user.passwordResetRequests.find(r => r.status === 'Pending');
      return {
        userId: user._id,
        organizerName: user.organizerFields?.organizerName || user.firstName,
        email: user.email,
        requestId: request._id,
        reason: request.reason,
        date: request.requestDate
      };
    });

    res.json(formattedRequests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const handleResetRequest = async (req, res) => {
  try {
    const { userId, action, adminComments } = req.body; 
    
    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const request = user.passwordResetRequests.find(r => r.status === 'Pending');
    if (!request) return res.status(400).json({ message: 'No pending request found for this user.' });

    request.status = action;
    request.adminComments = adminComments || '';
    request.resolvedAt = new Date();

    let responseMessage = '';
    let tempPassword = null;

    if (action === 'Approved') {
      
      tempPassword = Math.random().toString(36).slice(-8);
      user.password = tempPassword; 
      responseMessage = 'Request Approved. New password generated.';
    } else {
      responseMessage = 'Request Rejected.';
    }

    await user.save();
    
    res.json({ 
      message: responseMessage, 
      tempPassword: tempPassword 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getClubs = async (req, res) => {
  try {
   
    const clubs = await User.find({ role: 'Organizer' }).select('-password');
    res.json(clubs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const toggleFollowClub = async (req, res) => {
  try {
    const participant = await User.findById(req.user.id);
    const clubId = req.params.id;

    if (!participant) {
      return res.status(404).json({ message: 'User not found' });
    }

    
    const isFollowing = participant.following.some(id => id.toString() === clubId);

    if (isFollowing) {
      
      participant.following = participant.following.filter(id => id.toString() !== clubId);
    } else {
      
      participant.following.push(clubId);
    }

    await participant.save();
    
    res.json({ 
      message: isFollowing ? 'Unfollowed successfully' : 'Followed successfully', 
      following: participant.following 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) return res.status(404).json({ message: 'User not found' });

 
    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Incorrect old password' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const getSystemStats = async (req, res) => {
  try {
    const participantCount = await User.countDocuments({ role: 'Participant' });
    const organizerCount = await User.countDocuments({ role: 'Organizer' });
    const eventCount = await Event.countDocuments({ status: 'Published'});
    
    res.json({
      participants: participantCount,
      organizers: organizerCount,
      events: eventCount
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const toggleOrganizerStatus = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({ 
      message: `Organizer ${user.isActive ? 'activated' : 'disabled/archived'} successfully.`,
      isActive: user.isActive 
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


module.exports = { registerUser, loginUser, createOrganizer, getUserProfile, updateUserProfile, getOrganizers,requestPasswordReset,
  getResetRequests, handleResetRequest, getClubs, toggleFollowClub, changePassword, getSystemStats, deleteOrganizer, toggleOrganizerStatus };

