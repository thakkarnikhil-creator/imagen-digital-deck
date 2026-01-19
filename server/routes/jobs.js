import express from 'express';
import { protect } from '../middleware/auth.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import { jobSearchQueue } from '../services/jobQueue.js';

const router = express.Router();

// Trigger job search
router.post('/search', protect, async (req, res) => {
  try {
    const { keywords, location, remote, experienceLevel, employmentType } = req.body;

    // Add job to search queue
    const job = await jobSearchQueue.add({
      userId: req.user._id,
      searchParams: {
        keywords,
        location,
        remote,
        experienceLevel,
        employmentType
      }
    });

    res.json({
      success: true,
      message: 'Job search started',
      jobId: job.id
    });
  } catch (error) {
    res.status(500).json({ message: 'Error starting job search', error: error.message });
  }
});

// Get all jobs
router.get('/', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = { isActive: true };

    // Add filters
    if (req.query.title) {
      query.$text = { $search: req.query.title };
    }
    if (req.query.company) {
      query.company = new RegExp(req.query.company, 'i');
    }
    if (req.query.remote) {
      query.remote = req.query.remote === 'true';
    }

    const jobs = await Job.find(query)
      .sort({ postedDate: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Job.countDocuments(query);

    res.json({
      success: true,
      jobs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching jobs', error: error.message });
  }
});

// Get job by ID
router.get('/:id', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user has applied
    const application = await Application.findOne({
      user: req.user._id,
      job: job._id
    });

    res.json({
      success: true,
      job,
      application
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching job', error: error.message });
  }
});

// Get matched jobs for user
router.get('/matches/me', protect, async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const applications = await Application.find({
      user: req.user._id,
      matchScore: { $gte: 60 }
    })
      .populate('job')
      .sort({ matchScore: -1, createdAt: -1 })
      .limit(limit)
      .skip(skip);

    const total = await Application.countDocuments({
      user: req.user._id,
      matchScore: { $gte: 60 }
    });

    res.json({
      success: true,
      matches: applications,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching matches', error: error.message });
  }
});

export default router;
