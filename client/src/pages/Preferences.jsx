import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Save, Play } from 'lucide-react';
import { userAPI, jobAPI } from '../services/api';
import useAuthStore from '../store/authStore';

function Preferences() {
  const { user, fetchProfile } = useAuthStore();
  const [searching, setSearching] = useState(false);
  const { register, handleSubmit, setValue, watch } = useForm();

  const autoApply = watch('autoApply');

  useEffect(() => {
    if (user?.preferences) {
      const prefs = user.preferences;
      setValue('jobTitles', prefs.jobTitles?.join(', ') || '');
      setValue('locations', prefs.locations?.join(', ') || '');
      setValue('remoteOnly', prefs.remoteOnly || false);
      setValue('experienceLevels', prefs.experienceLevels || []);
      setValue('employmentTypes', prefs.employmentTypes || []);
      setValue('keywords', prefs.keywords?.join(', ') || '');
      setValue('excludeKeywords', prefs.excludeKeywords?.join(', ') || '');
      setValue('autoApply', prefs.autoApply || false);
      setValue('dailyApplicationLimit', prefs.dailyApplicationLimit || 10);
      setValue('minimumSalary', prefs.minimumSalary || '');
    }
  }, [user, setValue]);

  const onSubmit = async (data) => {
    try {
      const preferences = {
        jobTitles: data.jobTitles.split(',').map(s => s.trim()).filter(Boolean),
        locations: data.locations.split(',').map(s => s.trim()).filter(Boolean),
        remoteOnly: data.remoteOnly,
        experienceLevels: data.experienceLevels,
        employmentTypes: data.employmentTypes,
        keywords: data.keywords.split(',').map(s => s.trim()).filter(Boolean),
        excludeKeywords: data.excludeKeywords.split(',').map(s => s.trim()).filter(Boolean),
        autoApply: data.autoApply,
        dailyApplicationLimit: parseInt(data.dailyApplicationLimit) || 10,
        minimumSalary: parseInt(data.minimumSalary) || undefined
      };

      await userAPI.updatePreferences(preferences);
      toast.success('Preferences saved successfully');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to save preferences');
    }
  };

  const handleManualSearch = async () => {
    setSearching(true);
    try {
      const data = watch();
      await jobAPI.searchJobs({
        keywords: data.jobTitles,
        location: data.locations?.split(',')[0]?.trim() || '',
        remote: data.remoteOnly,
        experienceLevel: data.experienceLevels?.[0] || '',
        employmentType: data.employmentTypes?.[0] || ''
      });
      toast.success('Job search started! Check back in a few minutes.');
    } catch (error) {
      toast.error('Failed to start job search');
    } finally {
      setSearching(false);
    }
  };

  const experienceLevels = ['Entry level', 'Associate', 'Mid-Senior level', 'Director', 'Executive'];
  const employmentTypes = ['Full-time', 'Part-time', 'Contract', 'Temporary', 'Internship'];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Job Preferences</h1>
        <p className="text-gray-500 mt-2">Configure your job search criteria</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Job Titles */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Desired Positions</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Job Titles (comma-separated)
              </label>
              <input
                {...register('jobTitles')}
                className="input"
                placeholder="Software Engineer, Full Stack Developer, Backend Engineer"
              />
              <p className="text-sm text-gray-500 mt-1">
                Enter job titles you're interested in
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Locations (comma-separated)
              </label>
              <input
                {...register('locations')}
                className="input"
                placeholder="San Francisco, New York, Remote"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register('remoteOnly')}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label className="text-sm font-medium text-gray-700">
                Remote positions only
              </label>
            </div>
          </div>
        </div>

        {/* Experience & Employment */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Experience & Employment Type</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Levels
              </label>
              <div className="space-y-2">
                {experienceLevels.map((level) => (
                  <label key={level} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      value={level}
                      {...register('experienceLevels')}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm">{level}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Employment Types
              </label>
              <div className="space-y-2">
                {employmentTypes.map((type) => (
                  <label key={type} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      value={type}
                      {...register('employmentTypes')}
                      className="w-4 h-4 text-blue-600 rounded"
                    />
                    <span className="text-sm">{type}</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Minimum Salary (optional)
              </label>
              <input
                type="number"
                {...register('minimumSalary')}
                className="input"
                placeholder="80000"
              />
            </div>
          </div>
        </div>

        {/* Keywords */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Keywords</h2>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Required Keywords (comma-separated)
              </label>
              <input
                {...register('keywords')}
                className="input"
                placeholder="React, Node.js, AWS, Docker"
              />
              <p className="text-sm text-gray-500 mt-1">
                Jobs must contain these keywords to match
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Excluded Keywords (comma-separated)
              </label>
              <input
                {...register('excludeKeywords')}
                className="input"
                placeholder="PHP, WordPress, Senior Management"
              />
              <p className="text-sm text-gray-500 mt-1">
                Jobs containing these keywords will be rejected
              </p>
            </div>
          </div>
        </div>

        {/* Auto-Apply Settings */}
        <div className="card">
          <h2 className="text-xl font-bold mb-4">Auto-Apply Settings</h2>

          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                {...register('autoApply')}
                className="w-4 h-4 text-blue-600 rounded"
              />
              <label className="text-sm font-medium text-gray-700">
                Enable automatic job applications
              </label>
            </div>

            {autoApply && (
              <div className="ml-6 space-y-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Daily Application Limit
                  </label>
                  <input
                    type="number"
                    {...register('dailyApplicationLimit')}
                    className="input"
                    min="1"
                    max="50"
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Maximum number of applications per day (1-50)
                  </p>
                </div>

                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Auto-apply only works for "Easy Apply" jobs on LinkedIn.
                    Make sure your LinkedIn credentials are configured in your profile.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button type="submit" className="btn btn-primary flex items-center gap-2">
            <Save size={18} />
            Save Preferences
          </button>

          <button
            type="button"
            onClick={handleManualSearch}
            disabled={searching}
            className="btn btn-secondary flex items-center gap-2"
          >
            <Play size={18} />
            {searching ? 'Searching...' : 'Search Now'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default Preferences;
