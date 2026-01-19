import mongoose from 'mongoose';

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  company: {
    type: String,
    required: true
  },
  location: String,
  description: String,
  requirements: String,
  salary: {
    min: Number,
    max: Number,
    currency: String
  },
  employmentType: String, // Full-time, Part-time, Contract, etc.
  experienceLevel: String, // Entry, Mid, Senior, Executive
  remote: {
    type: Boolean,
    default: false
  },
  url: {
    type: String,
    required: true,
    unique: true
  },
  linkedinJobId: String,
  postedDate: Date,
  scrapedAt: {
    type: Date,
    default: Date.now
  },
  isActive: {
    type: Boolean,
    default: true
  },
  easyApply: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Index for faster queries
jobSchema.index({ title: 'text', company: 'text', description: 'text' });
jobSchema.index({ linkedinJobId: 1 });
jobSchema.index({ postedDate: -1 });

export default mongoose.model('Job', jobSchema);
