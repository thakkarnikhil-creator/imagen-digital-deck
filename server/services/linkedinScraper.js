import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import Job from '../models/Job.js';

puppeteer.use(StealthPlugin());

class LinkedInScraper {
  constructor() {
    this.browser = null;
    this.page = null;
    this.isLoggedIn = false;
  }

  async initialize() {
    try {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-accelerated-2d-canvas',
          '--disable-gpu',
          '--window-size=1920x1080'
        ]
      });
      this.page = await this.browser.newPage();
      await this.page.setViewport({ width: 1920, height: 1080 });
      await this.page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
      console.log('✅ Puppeteer initialized');
    } catch (error) {
      console.error('❌ Failed to initialize Puppeteer:', error);
      throw error;
    }
  }

  async login(email, password) {
    try {
      if (!email || !password) {
        throw new Error('LinkedIn credentials not provided');
      }

      console.log('🔐 Attempting LinkedIn login...');
      await this.page.goto('https://www.linkedin.com/login', { waitUntil: 'networkidle2' });

      // Fill in credentials
      await this.page.type('#username', email, { delay: 100 });
      await this.page.type('#password', password, { delay: 100 });

      // Click login button
      await Promise.all([
        this.page.click('button[type="submit"]'),
        this.page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 })
      ]);

      // Check if login was successful
      const currentUrl = this.page.url();
      if (currentUrl.includes('/feed') || currentUrl.includes('/mynetwork')) {
        this.isLoggedIn = true;
        console.log('✅ LinkedIn login successful');
        return true;
      } else {
        throw new Error('Login failed - check credentials or handle CAPTCHA manually');
      }
    } catch (error) {
      console.error('❌ LinkedIn login failed:', error.message);
      throw error;
    }
  }

  async searchJobs(searchParams) {
    try {
      if (!this.isLoggedIn) {
        throw new Error('Not logged in to LinkedIn');
      }

      const {
        keywords = '',
        location = '',
        remote = false,
        experienceLevel = '',
        employmentType = ''
      } = searchParams;

      // Build search URL
      let searchUrl = 'https://www.linkedin.com/jobs/search/?';
      if (keywords) searchUrl += `keywords=${encodeURIComponent(keywords)}&`;
      if (location) searchUrl += `location=${encodeURIComponent(location)}&`;
      if (remote) searchUrl += `f_WT=2&`; // Remote filter
      if (experienceLevel) searchUrl += `f_E=${this.getExperienceLevelCode(experienceLevel)}&`;
      if (employmentType) searchUrl += `f_JT=${this.getEmploymentTypeCode(employmentType)}&`;

      console.log(`🔍 Searching jobs: ${searchUrl}`);
      await this.page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 });

      // Wait for job cards to load
      await this.page.waitForSelector('.jobs-search__results-list', { timeout: 10000 });

      // Scroll to load more jobs
      await this.autoScroll();

      // Extract job listings
      const jobs = await this.page.evaluate(() => {
        const jobCards = document.querySelectorAll('.job-card-container');
        const jobList = [];

        jobCards.forEach(card => {
          try {
            const titleElement = card.querySelector('.job-card-list__title');
            const companyElement = card.querySelector('.job-card-container__company-name');
            const locationElement = card.querySelector('.job-card-container__metadata-item');
            const linkElement = card.querySelector('a.job-card-list__title');
            const easyApplyBadge = card.querySelector('.job-card-container__apply-method');

            if (titleElement && companyElement && linkElement) {
              jobList.push({
                title: titleElement.innerText.trim(),
                company: companyElement.innerText.trim(),
                location: locationElement ? locationElement.innerText.trim() : 'Not specified',
                url: linkElement.href,
                linkedinJobId: linkElement.href.match(/jobs\/view\/(\d+)/)?.[1] || '',
                easyApply: easyApplyBadge ? easyApplyBadge.innerText.includes('Easy Apply') : false
              });
            }
          } catch (err) {
            console.error('Error parsing job card:', err);
          }
        });

        return jobList;
      });

      console.log(`✅ Found ${jobs.length} jobs`);
      return jobs;
    } catch (error) {
      console.error('❌ Job search failed:', error.message);
      return [];
    }
  }

  async getJobDetails(jobUrl) {
    try {
      await this.page.goto(jobUrl, { waitUntil: 'networkidle2', timeout: 30000 });

      // Wait for job details to load
      await this.page.waitForSelector('.jobs-description', { timeout: 10000 });

      const jobDetails = await this.page.evaluate(() => {
        const getTextContent = (selector) => {
          const element = document.querySelector(selector);
          return element ? element.innerText.trim() : '';
        };

        return {
          description: getTextContent('.jobs-description__content'),
          employmentType: getTextContent('.jobs-unified-top-card__job-insight span'),
          experienceLevel: getTextContent('.jobs-unified-top-card__job-insight:nth-child(2)'),
        };
      });

      return jobDetails;
    } catch (error) {
      console.error('❌ Failed to get job details:', error.message);
      return null;
    }
  }

  async applyToJob(jobUrl, resumePath = null) {
    try {
      await this.page.goto(jobUrl, { waitUntil: 'networkidle2' });

      // Look for Easy Apply button
      const easyApplyButton = await this.page.$('button.jobs-apply-button');

      if (!easyApplyButton) {
        return { success: false, message: 'Easy Apply not available' };
      }

      await easyApplyButton.click();
      await this.page.waitForSelector('.jobs-easy-apply-content', { timeout: 5000 });

      // Handle multi-step application
      let step = 0;
      const maxSteps = 5;

      while (step < maxSteps) {
        // Check if there's a "Next" or "Submit" button
        const nextButton = await this.page.$('button[aria-label="Continue to next step"]');
        const submitButton = await this.page.$('button[aria-label="Submit application"]');

        // Fill in any text fields (basic auto-fill)
        const inputs = await this.page.$$('input[type="text"]:not([disabled])');
        for (const input of inputs) {
          const value = await input.evaluate(el => el.value);
          if (!value) {
            // Add logic to fill based on field name/label
            await input.type('Available', { delay: 50 });
          }
        }

        if (submitButton) {
          await submitButton.click();
          await this.page.waitForTimeout(2000);
          return { success: true, message: 'Application submitted successfully' };
        } else if (nextButton) {
          await nextButton.click();
          await this.page.waitForTimeout(1000);
          step++;
        } else {
          break;
        }
      }

      return { success: false, message: 'Application process incomplete' };
    } catch (error) {
      console.error('❌ Failed to apply to job:', error.message);
      return { success: false, message: error.message };
    }
  }

  async autoScroll() {
    await this.page.evaluate(async () => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight || totalHeight >= 3000) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
  }

  getExperienceLevelCode(level) {
    const codes = {
      'Internship': '1',
      'Entry level': '2',
      'Associate': '3',
      'Mid-Senior level': '4',
      'Director': '5',
      'Executive': '6'
    };
    return codes[level] || '';
  }

  getEmploymentTypeCode(type) {
    const codes = {
      'Full-time': 'F',
      'Part-time': 'P',
      'Contract': 'C',
      'Temporary': 'T',
      'Volunteer': 'V',
      'Internship': 'I'
    };
    return codes[type] || '';
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      console.log('🔒 Browser closed');
    }
  }
}

export default LinkedInScraper;
