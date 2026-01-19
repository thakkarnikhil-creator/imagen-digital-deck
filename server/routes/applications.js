import express from 'express';
import { protect } from '../middleware/auth.js';
import Application from '../models/Application.js';
import Job from '../models/Job.js';
import { jobApplicationQueue } from '../services/jobQueue.js';

const router = express.Router();

// Get user's applications
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = { user: req.user._id };

    // Filter by status
    if (req.query.status) {
      query.status = req.query.status;
    }

    const applications = await Application.find(query)
      .populate('job')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Application.countDocuments(query);

    // Get statistics
    const stats = await Application.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      applications,
      stats,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching applications', error: error.message });
  }
});

// Get application by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findOne({
      _id: req.params.id,
      user: req.user._id
    }).populate('job');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching application', error: error.message });
  }
});

// Manually apply to a job
router.post('/:jobId/apply', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      user: req.user._id,
      job: job._id
    });

    if (existingApplication) {
      return res.status(400).json({ message: 'Already applied to this job' });
    }

    // Create application
    const application = await Application.create({
      user: req.user._id,
      job: job._id,
      status: 'pending',
      autoApplied: false
    });

    // Add to application queue
    await jobApplicationQueue.add({
      userId: req.user._id,
      jobId: job._id,
      applicationId: application._id
    });

    res.json({
      success: true,
      message: 'Application submitted',
      application
    });
  } catch (error) {
    res.status(500).json({ message: 'Error applying to job', error: error.message });
  }
});

// Update application status
router.put('/:id/status', protect, async (req, res) => {
  try {
    const { status, notes } = req.body;

    const application = await Application.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { $set: { status, notes } },
      { new: true }
    ).populate('job');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ success: true, application });
  } catch (error) {
    res.status(500).json({ message: 'Error updating application', error: error.message });
  }
});

// Delete application
router.delete('/:id', protect, async (req, res) => {
  try {
    const application = await Application.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    res.json({ success: true, message: 'Application deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting application', error: error.message });
  }
});

export default router;
