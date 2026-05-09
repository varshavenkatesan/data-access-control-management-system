import express from 'express';
import mongoose from 'mongoose';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';
import User from '../models/User.js';
import Dataset from '../models/Dataset.js';
import AccessMapping from '../models/AccessMapping.js';
import { serializeAccessMapping, serializeUser } from '../utils/serializers.js';

const router = express.Router();

/**
 * POST /api/access/assign
 * ADMIN only: Assign a dataset to a user
 * Body: { userId, datasetId }
 */
router.post('/assign', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const { userId, datasetId } = req.body;

    if (!userId || !datasetId) {
      return res.status(400).json({ error: 'userId and datasetId are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(datasetId)) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user exists
    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if dataset exists
    const dataset = await Dataset.findById(datasetId);
    if (!dataset) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    // Insert access mapping (UNIQUE constraint prevents duplicates)
    try {
      const mapping = await AccessMapping.create({ userId, datasetId });
      const populatedMapping = await mapping.populate([
        { path: 'userId', select: 'name email' },
        { path: 'datasetId', select: 'name' },
      ]);

      res.status(201).json({ message: 'Access assigned', mapping: serializeAccessMapping(populatedMapping) });
    } catch (error) {
      if (error.code === 11000) {
        return res.status(409).json({ error: 'Access mapping already exists' });
      }

      throw error;
    }
  } catch (err) {
    console.error('Assign access error:', err);
    res.status(500).json({ error: 'Failed to assign access' });
  }
});

/**
 * DELETE /api/access/revoke
 * ADMIN only: Revoke a dataset from a user
 * Body: { userId, datasetId }
 */
router.delete('/revoke', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const { userId, datasetId } = req.body;

    if (!userId || !datasetId) {
      return res.status(400).json({ error: 'userId and datasetId are required' });
    }

    if (!mongoose.Types.ObjectId.isValid(userId) || !mongoose.Types.ObjectId.isValid(datasetId)) {
      return res.status(404).json({ error: 'Access mapping not found' });
    }

    const mapping = await AccessMapping.findOneAndDelete({ userId, datasetId })
      .populate([
        { path: 'userId', select: 'name email' },
        { path: 'datasetId', select: 'name' },
      ]);

    if (!mapping) {
      return res.status(404).json({ error: 'Access mapping not found' });
    }

    res.json({ message: 'Access revoked', mapping: serializeAccessMapping(mapping) });
  } catch (err) {
    console.error('Revoke access error:', err);
    res.status(500).json({ error: 'Failed to revoke access' });
  }
});

/**
 * GET /api/access/all
 * ADMIN only: View all access mappings
 */
router.get('/all', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const mappings = await AccessMapping.find()
      .populate('userId', 'name email')
      .populate('datasetId', 'name')
      .sort({ assignedAt: -1 });

    res.json({ mappings: mappings.map((mapping) => serializeAccessMapping(mapping)) });
  } catch (err) {
    console.error('Get access mappings error:', err);
    res.status(500).json({ error: 'Failed to fetch access mappings' });
  }
});

/**
 * GET /api/access/users
 * ADMIN only: List all users
 */
router.get('/users', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json({ users: users.map((user) => serializeUser(user)) });
  } catch (err) {
    console.error('Get users error:', err);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

export default router;
