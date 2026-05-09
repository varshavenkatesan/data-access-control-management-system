import express from 'express';
import mongoose from 'mongoose';
import { authMiddleware } from '../middleware/auth.js';
import { requireRole } from '../middleware/roleCheck.js';
import Dataset from '../models/Dataset.js';
import AccessMapping from '../models/AccessMapping.js';
import { serializeDataset } from '../utils/serializers.js';

const router = express.Router();

/**
 * POST /api/datasets
 * ADMIN only: Create a new dataset
 * Body: { name, description, category }
 */
router.post('/', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const { name, description, category } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Dataset name is required' });
    }

    const dataset = await Dataset.create({
      name,
      description: description || null,
      category: category || null,
      createdBy: req.user.id,
    });

    res.status(201).json({ message: 'Dataset created', dataset: serializeDataset(dataset) });
  } catch (err) {
    console.error('Create dataset error:', err);
    res.status(500).json({ error: 'Failed to create dataset' });
  }
});

/**
 * GET /api/datasets
 * ADMIN only: Get all datasets
 */
router.get('/', authMiddleware, requireRole('ADMIN'), async (req, res) => {
  try {
    const datasets = await Dataset.find().sort({ createdAt: -1 });
    res.json({ datasets: datasets.map((dataset) => serializeDataset(dataset)) });
  } catch (err) {
    console.error('Get datasets error:', err);
    res.status(500).json({ error: 'Failed to fetch datasets' });
  }
});

/**
 * GET /api/datasets/mine
 * USER only: Get datasets assigned to this user
 */
router.get('/mine', authMiddleware, requireRole('USER'), async (req, res) => {
  try {
    const mappings = await AccessMapping.find({ userId: req.user.id })
      .populate('datasetId')
      .sort({ assignedAt: -1 });

    const datasets = mappings
      .map((mapping) => mapping.datasetId)
      .filter(Boolean)
      .map((dataset) => serializeDataset(dataset))
      .sort((left, right) => new Date(right.created_at) - new Date(left.created_at));

    res.json({ datasets });
  } catch (err) {
    console.error('Get user datasets error:', err);
    res.status(500).json({ error: 'Failed to fetch datasets' });
  }
});

/**
 * GET /api/datasets/:id
 * Get dataset detail
 * USER: Must have access in access_mappings
 * ADMIN: Can access any dataset
 */
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    // Get dataset
    const dataset = await Dataset.findById(id);
    if (!dataset) {
      return res.status(404).json({ error: 'Dataset not found' });
    }

    // Check access control for USER
    if (req.user.role === 'USER') {
      const hasAccess = await AccessMapping.exists({ userId: req.user.id, datasetId: id });

      if (!hasAccess) {
        return res.status(403).json({ error: 'You do not have access to this dataset' });
      }
    }

    res.json({ dataset: serializeDataset(dataset) });
  } catch (err) {
    console.error('Get dataset detail error:', err);
    res.status(500).json({ error: 'Failed to fetch dataset' });
  }
});

export default router;
