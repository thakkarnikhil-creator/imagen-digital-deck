import Queue from 'bull';
import LinkedInScraper from './linkedinScraper.js';
import JobMatcher from './jobMatcher.js';
import Job from '../models/Job.js';
import Application from '../models/Application.js';
import User from '../models/User.js';

// Create job queues
export const jobSearchQueue = new Queue('job-search', process.env.REDIS_URL || 'redis://127.0.0.1:6379');
export const jobApplicationQueue = new Queue('job-application', process.env.REDIS_URL || 'redis://127.0.0.1:6379');

// Process job search queue
jobSearchQueue.process(async (job) => {
  const { userId, searchParams } = job.data;
  console.log(`🔍 Processing job search for user ${userId}`);

  try {
    const user = await User.findById(userId);
    if (!user || !user.preferences.autoApply) {
      return { success: false, message: 'User not found or auto-apply disabled' };
    }

    const scraper = new LinkedInScraper();
    await scraper.initialize();
    await scraper.login(user.linkedinEmail || process.env.LINKEDIN_EMAIL, user.linkedinPassword || process.env.LINKEDIN_PASSWORD);

    const jobs = await scraper.searchJobs(searchParams);
    let savedCount = 0;
    let matchedCount = 0;

    for (const jobData of jobs) {
      try {
        // Check if job already exists
        const existingJob = await Job.findOne({ url: jobData.url });
        if (existingJob) continue;

        // Get detailed job information
        const jobDetails = await scraper.getJobDetails(jobData.url);

        // Create job in database
        const newJob = await Job.create({
          ...jobData,
          ...jobDetails,
          postedDate: new Date()
        });

        savedCount++;

        // Calculate match score
        const matchResult = JobMatcher.calculateMatch(newJob, user.preferences);

        if (matchResult.isMatch) {
          matchedCount++;

          // Create application record
          const application = await Application.create({
            user: userId,
            job: newJob._id,
            status: 'pending',
            matchScore: matchResult.score,
            matchReasons: matchResult.reasons,
            autoApplied: false
          });

          // Add to application queue if easy apply and user wants auto-apply
          if (newJob.easyApply && user.preferences.autoApply) {
            await jobApplicationQueue.add({
              userId,
              jobId: newJob._id,
              applicationId: application._id
            }, {
              delay: Math.random() * 60000, // Random delay 0-60 seconds
              attempts: 3
            });
          }
        }

        // Small delay between job detail fetches
        await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 2000));

      } catch (error) {
        console.error(`Error processing job ${jobData.url}:`, error.message);
      }
    }

    await scraper.close();

    return {
      success: true,
      message: `Searched ${jobs.length} jobs, saved ${savedCount} new jobs, found ${matchedCount} matches`
    };

  } catch (error) {
    console.error('Job search error:', error);
    throw error;
  }
});

// Process job application queue
jobApplicationQueue.process(async (job) => {
  const { userId, jobId, applicationId } = job.data;
  console.log(`📝 Processing job application ${applicationId}`);

  try {
    const user = await User.findById(userId);
    const jobDoc = await Job.findById(jobId);
    const application = await Application.findById(applicationId);

    if (!user || !jobDoc || !application) {
      throw new Error('User, job, or application not found');
    }

    // Check daily application limit
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayApplications = await Application.countDocuments({
      user: userId,
      appliedAt: { $gte: today },
      status: 'applied'
    });

    if (todayApplications >= user.preferences.dailyApplicationLimit) {
      application.status = 'pending';
      application.errorMessage = 'Daily application limit reached';
      await application.save();
      return { success: false, message: 'Daily limit reached' };
    }

    // Apply to job
    const scraper = new LinkedInScraper();
    await scraper.initialize();
    await scraper.login(user.linkedinEmail || process.env.LINKEDIN_EMAIL, user.linkedinPassword || process.env.LINKEDIN_PASSWORD);

    const result = await scraper.applyToJob(jobDoc.url, user.resume?.path);

    if (result.success) {
      application.status = 'applied';
      application.appliedAt = new Date();
      application.autoApplied = true;
    } else {
      application.status = 'failed';
      application.errorMessage = result.message;
    }

    await application.save();
    await scraper.close();

    return result;

  } catch (error) {
    console.error('Job application error:', error);

    const application = await Application.findById(applicationId);
    if (application) {
      application.status = 'failed';
      application.errorMessage = error.message;
      await application.save();
    }

    throw error;
  }
});

// Queue event listeners
jobSearchQueue.on('completed', (job, result) => {
  console.log(`✅ Job search completed: ${result.message}`);
});

jobSearchQueue.on('failed', (job, err) => {
  console.error(`❌ Job search failed: ${err.message}`);
});

jobApplicationQueue.on('completed', (job, result) => {
  console.log(`✅ Application completed: ${result.message}`);
});

jobApplicationQueue.on('failed', (job, err) => {
  console.error(`❌ Application failed: ${err.message}`);
});
