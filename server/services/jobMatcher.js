class JobMatcher {
  /**
   * Calculate match score between a job and user preferences
   * @param {Object} job - Job object
   * @param {Object} userPreferences - User preferences object
   * @returns {Object} - { score, reasons }
   */
  static calculateMatch(job, userPreferences) {
    let score = 0;
    const reasons = [];
    const maxScore = 100;

    // 1. Job Title Match (25 points)
    const titleScore = this.matchJobTitle(job.title, userPreferences.jobTitles);
    score += titleScore;
    if (titleScore > 0) {
      reasons.push(`Job title matches preferences (${titleScore} points)`);
    }

    // 2. Location Match (15 points)
    const locationScore = this.matchLocation(job.location, job.remote, userPreferences);
    score += locationScore;
    if (locationScore > 0) {
      reasons.push(`Location matches preferences (${locationScore} points)`);
    }

    // 3. Experience Level Match (15 points)
    const experienceScore = this.matchExperienceLevel(job.experienceLevel, userPreferences.experienceLevels);
    score += experienceScore;
    if (experienceScore > 0) {
      reasons.push(`Experience level matches (${experienceScore} points)`);
    }

    // 4. Employment Type Match (10 points)
    const employmentScore = this.matchEmploymentType(job.employmentType, userPreferences.employmentTypes);
    score += employmentScore;
    if (employmentScore > 0) {
      reasons.push(`Employment type matches (${employmentScore} points)`);
    }

    // 5. Keywords Match (25 points)
    const keywordScore = this.matchKeywords(job.description, userPreferences.keywords);
    score += keywordScore;
    if (keywordScore > 0) {
      reasons.push(`Keywords match in description (${keywordScore} points)`);
    }

    // 6. Exclude Keywords Check (-100 points if found)
    const hasExcludedKeywords = this.hasExcludedKeywords(job.description, userPreferences.excludeKeywords);
    if (hasExcludedKeywords) {
      score = 0;
      reasons.push('Contains excluded keywords - not a match');
      return { score: 0, reasons, isMatch: false };
    }

    // 7. Salary Match (10 points)
    const salaryScore = this.matchSalary(job.salary, userPreferences.minimumSalary);
    score += salaryScore;
    if (salaryScore > 0) {
      reasons.push(`Salary meets minimum requirement (${salaryScore} points)`);
    }

    // Normalize score to 0-100
    const normalizedScore = Math.min(Math.round(score), 100);

    // Consider it a match if score is 60% or higher
    const isMatch = normalizedScore >= 60;

    return {
      score: normalizedScore,
      reasons,
      isMatch
    };
  }

  static matchJobTitle(jobTitle, preferredTitles) {
    if (!preferredTitles || preferredTitles.length === 0) return 15;

    const jobTitleLower = jobTitle.toLowerCase();

    for (const preferredTitle of preferredTitles) {
      const preferredLower = preferredTitle.toLowerCase();

      // Exact match
      if (jobTitleLower === preferredLower) return 25;

      // Contains preferred title
      if (jobTitleLower.includes(preferredLower) || preferredLower.includes(jobTitleLower)) {
        return 20;
      }

      // Check for keyword overlap
      const jobWords = jobTitleLower.split(/\s+/);
      const prefWords = preferredLower.split(/\s+/);
      const overlap = jobWords.filter(word => prefWords.includes(word) && word.length > 3);

      if (overlap.length > 0) {
        return 15;
      }
    }

    return 0;
  }

  static matchLocation(jobLocation, isRemote, preferences) {
    if (!jobLocation) jobLocation = '';

    const jobLocationLower = jobLocation.toLowerCase();

    // Remote preference
    if (preferences.remoteOnly) {
      if (isRemote || jobLocationLower.includes('remote')) {
        return 15;
      }
      return 0; // User wants remote only, this job isn't remote
    }

    // If user specified locations
    if (preferences.locations && preferences.locations.length > 0) {
      for (const location of preferences.locations) {
        const locationLower = location.toLowerCase();
        if (jobLocationLower.includes(locationLower) || locationLower.includes(jobLocationLower)) {
          return 15;
        }
      }
      // Remote jobs are acceptable even if not in preferred locations
      if (isRemote || jobLocationLower.includes('remote')) {
        return 12;
      }
      return 5; // Job is in a different location
    }

    // No location preference, any location is fine
    return 10;
  }

  static matchExperienceLevel(jobLevel, preferredLevels) {
    if (!preferredLevels || preferredLevels.length === 0) return 10;
    if (!jobLevel) return 5;

    const jobLevelLower = jobLevel.toLowerCase();

    for (const level of preferredLevels) {
      const levelLower = level.toLowerCase();
      if (jobLevelLower.includes(levelLower) || levelLower.includes(jobLevelLower)) {
        return 15;
      }
    }

    return 0;
  }

  static matchEmploymentType(jobType, preferredTypes) {
    if (!preferredTypes || preferredTypes.length === 0) return 8;
    if (!jobType) return 5;

    const jobTypeLower = jobType.toLowerCase();

    for (const type of preferredTypes) {
      const typeLower = type.toLowerCase();
      if (jobTypeLower.includes(typeLower) || typeLower.includes(jobTypeLower)) {
        return 10;
      }
    }

    return 0;
  }

  static matchKeywords(description, keywords) {
    if (!keywords || keywords.length === 0) return 15;
    if (!description) return 0;

    const descriptionLower = description.toLowerCase();
    let matchedCount = 0;

    for (const keyword of keywords) {
      const keywordLower = keyword.toLowerCase();
      if (descriptionLower.includes(keywordLower)) {
        matchedCount++;
      }
    }

    // Score based on percentage of keywords matched
    const matchPercentage = matchedCount / keywords.length;
    return Math.round(matchPercentage * 25);
  }

  static hasExcludedKeywords(description, excludeKeywords) {
    if (!excludeKeywords || excludeKeywords.length === 0) return false;
    if (!description) return false;

    const descriptionLower = description.toLowerCase();

    for (const keyword of excludeKeywords) {
      const keywordLower = keyword.toLowerCase();
      if (descriptionLower.includes(keywordLower)) {
        return true;
      }
    }

    return false;
  }

  static matchSalary(jobSalary, minimumSalary) {
    if (!minimumSalary) return 8;
    if (!jobSalary || !jobSalary.min) return 5; // No salary info, neutral score

    if (jobSalary.min >= minimumSalary) {
      return 10;
    }

    return 0;
  }
}

export default JobMatcher;
