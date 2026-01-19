import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'applied', 'failed', 'viewed', 'interviewing', 'rejected', 'accepted'],
    default: 'pending'
  },
  appliedAt: Date,
  autoApplied: {
    type: Boolean,
    default: false
  },
  matchScore: {
    type: Number,
    min: 0,
    max: 100
  },
  matchReasons: [String],
  coverLetter: String,
  notes: String,
  errorMessage: String,
  responses: [{
    question: String,
    answer: String
  }]
}, { timestamps: true });

// Indexes
applicationSchema.index({ user: 1, job: 1 }, { unique: true });
applicationSchema.index({ user: 1, status: 1 });
applicationSchema.index({ appliedAt: -1 });

export default mongoose.model('Application', applicationSchema);
