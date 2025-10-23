// backend/routes/contacts.js
import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import User from '../models/User.js';

const router = express.Router();

// --- GET ALL CONTACTS OF LOGGED-IN USER ---
router.get('/', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate(
      'contacts',
      'username email online lastSeen'
    );

    if (!user) return res.status(404).json({ msg: 'User not found' });

    res.json(user.contacts); // returns array of contacts
  } catch (err) {
    console.error('Get Contacts Error:', err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

// --- ADD NEW CONTACT BY EMAIL ---
router.post('/add', authMiddleware, async (req, res) => {
  const { username } = req.body;

  if (!username) return res.status(400).json({ msg: 'Username is required' });

  try {
    const currentUser = await User.findById(req.user.id);
    const newContact = await User.findOne({ username });

    if (!newContact) {
      return res.status(404).json({ msg: 'User with that email not found' });
    }

    if (currentUser._id.equals(newContact._id)) {
      return res.status(400).json({ msg: 'You cannot add yourself as contact' });
    }

    // Check if already added
    if (currentUser.contacts.includes(newContact._id)) {
      return res.status(400).json({ msg: 'User is already in your contacts' });
    }

    currentUser.contacts.push(newContact._id);
    await currentUser.save();

    const contactInfo = {
      _id: newContact._id,
      username: newContact.username,
      email: newContact.email,
      online: newContact.online,
      lastSeen: newContact.lastSeen,
    };

    res.status(200).json({ msg: 'Contact added successfully ✅', contact: contactInfo });
  } catch (err) {
    console.error('Add Contact Error:', err);
    res.status(500).json({ msg: 'Server Error' });
  }
});

export const contactsRoutes = router;
// import express from 'express';
// const router = express.Router();
// export const contactsRoutes = router;