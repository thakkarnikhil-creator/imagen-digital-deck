import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  firstName: {
    type: String,
    required: true
  },
  lastName: {
    type: String,
    required: true
  },
  phone: String,
  linkedinEmail: String,
  linkedinPassword: String,
  resume: {
    filename: String,
    path: String,
    uploadedAt: Date
  },
  profile: {
    title: String,
    summary: String,
    skills: [String],
    experience: [{
      company: String,
      title: String,
      startDate: Date,
      endDate: Date,
      description: String
    }],
    education: [{
      school: String,
      degree: String,
      field: String,
      startDate: Date,
      endDate: Date
    }]
  },
  preferences: {
    jobTitles: [String],
    locations: [String],
    remoteOnly: {
      type: Boolean,
      default: false
    },
    experienceLevels: [String], // Entry, Mid, Senior, Executive
    employmentTypes: [String], // Full-time, Part-time, Contract, Internship
    minimumSalary: Number,
    keywords: [String],
    excludeKeywords: [String],
    autoApply: {
      type: Boolean,
      default: false
    },
    dailyApplicationLimit: {
      type: Number,
      default: 10
    }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
