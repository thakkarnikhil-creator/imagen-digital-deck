import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { Upload, Key } from 'lucide-react';
import { userAPI } from '../services/api';
import useAuthStore from '../store/authStore';

function Profile() {
  const { user, fetchProfile } = useAuthStore();
  const [uploading, setUploading] = useState(false);
  const [showCredentials, setShowCredentials] = useState(false);
  const { register, handleSubmit, setValue, formState: { errors } } = useForm();
  const { register: registerCreds, handleSubmit: handleCredSubmit } = useForm();

  useEffect(() => {
    if (user) {
      setValue('firstName', user.firstName);
      setValue('lastName', user.lastName);
      setValue('email', user.email);
      setValue('phone', user.phone || '');
      setValue('profile.title', user.profile?.title || '');
      setValue('profile.summary', user.profile?.summary || '');
    }
  }, [user, setValue]);

  const onSubmit = async (data) => {
    try {
      await userAPI.updateProfile(data);
      toast.success('Profile updated successfully');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size must be less than 5MB');
      return;
    }

    setUploading(true);
    try {
      await userAPI.uploadResume(file);
      toast.success('Resume uploaded successfully');
      fetchProfile();
    } catch (error) {
      toast.error('Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const onCredentialsSubmit = async (data) => {
    try {
      await userAPI.updateLinkedInCredentials(data);
      toast.success('LinkedIn credentials updated');
      setShowCredentials(false);
      fetchProfile();
    } catch (error) {
      toast.error('Failed to update credentials');
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Profile</h1>
        <p className="text-gray-500 mt-2">Manage your personal information</p>
      </div>

      {/* Basic Information */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-6">Basic Information</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                First Name
              </label>
              <input
                {...register('firstName', { required: 'First name is required' })}
                className="input"
              />
              {errors.firstName && (
                <p className="text-red-500 text-sm mt-1">{errors.firstName.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Last Name
              </label>
              <input
                {...register('lastName', { required: 'Last name is required' })}
                className="input"
              />
              {errors.lastName && (
                <p className="text-red-500 text-sm mt-1">{errors.lastName.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              {...register('email', { required: 'Email is required' })}
              className="input"
              disabled
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Phone
            </label>
            <input
              {...register('phone')}
              className="input"
              placeholder="+1 (555) 123-4567"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Title
            </label>
            <input
              {...register('profile.title')}
              className="input"
              placeholder="Senior Software Engineer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Professional Summary
            </label>
            <textarea
              {...register('profile.summary')}
              className="input"
              rows={4}
              placeholder="Brief summary of your professional background..."
            />
          </div>

          <button type="submit" className="btn btn-primary">
            Save Changes
          </button>
        </form>
      </div>

      {/* Resume Upload */}
      <div className="card mb-6">
        <h2 className="text-xl font-bold mb-4">Resume</h2>
        {user?.resume ? (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <p className="text-green-800 font-medium">Resume uploaded</p>
            <p className="text-sm text-green-600 mt-1">
              {user.resume.filename} - Uploaded {new Date(user.resume.uploadedAt).toLocaleDateString()}
            </p>
          </div>
        ) : (
          <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-yellow-800">No resume uploaded yet</p>
          </div>
        )}

        <label className="btn btn-secondary cursor-pointer inline-flex items-center gap-2">
          <Upload size={18} />
          {uploading ? 'Uploading...' : 'Upload Resume'}
          <input
            type="file"
            accept=".pdf,.doc,.docx"
            onChange={handleResumeUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
        <p className="text-sm text-gray-500 mt-2">
          Accepted formats: PDF, DOC, DOCX (Max 5MB)
        </p>
      </div>

      {/* LinkedIn Credentials */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">LinkedIn Credentials</h2>
          <button
            onClick={() => setShowCredentials(!showCredentials)}
            className="btn btn-secondary flex items-center gap-2"
          >
            <Key size={18} />
            {showCredentials ? 'Hide' : 'Update'} Credentials
          </button>
        </div>

        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg mb-4">
          <p className="text-blue-800 text-sm">
            <strong>Note:</strong> Your LinkedIn credentials are used to automatically search and apply to jobs.
            They are stored securely and only used for automation purposes.
          </p>
        </div>

        {showCredentials && (
          <form onSubmit={handleCredSubmit(onCredentialsSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn Email
              </label>
              <input
                type="email"
                {...registerCreds('linkedinEmail')}
                className="input"
                placeholder="your-linkedin@email.com"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                LinkedIn Password
              </label>
              <input
                type="password"
                {...registerCreds('linkedinPassword')}
                className="input"
                placeholder="••••••••"
              />
            </div>

            <button type="submit" className="btn btn-primary">
              Save Credentials
            </button>
          </form>
        )}

        {!showCredentials && (user?.linkedinEmail ? (
          <p className="text-green-600">✓ LinkedIn credentials configured</p>
        ) : (
          <p className="text-yellow-600">⚠ LinkedIn credentials not configured</p>
        ))}
      </div>
    </div>
  );
}

export default Profile;
