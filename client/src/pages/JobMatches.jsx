import { useState, useEffect } from 'react';
import { ExternalLink, MapPin, Briefcase, DollarSign } from 'lucide-react';
import toast from 'react-hot-toast';
import { jobAPI, applicationAPI } from '../services/api';

function JobMatches() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [applying, setApplying] = useState(null);

  useEffect(() => {
    loadMatches();
  }, [page]);

  const loadMatches = async () => {
    setLoading(true);
    try {
      const response = await jobAPI.getMatches({ page, limit: 10 });
      setMatches(response.data.matches);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      toast.error('Failed to load job matches');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId) => {
    setApplying(jobId);
    try {
      await applicationAPI.applyToJob(jobId);
      toast.success('Application submitted!');
      loadMatches();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(null);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Job Matches</h1>
        <div className="text-center py-12 text-gray-500">Loading matches...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Job Matches</h1>
        <p className="text-gray-500 mt-2">Jobs that match your preferences</p>
      </div>

      {matches.length === 0 ? (
        <div className="card text-center py-12">
          <Briefcase size={48} className="mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 mb-2">No job matches found</p>
          <p className="text-sm text-gray-500">Update your preferences or wait for new jobs to be discovered</p>
        </div>
      ) : (
        <>
          <div className="space-y-6">
            {matches.map((match) => (
              <div key={match._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {match.job?.title}
                    </h2>
                    <p className="text-xl text-gray-700 mb-3">{match.job?.company}</p>

                    <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <MapPin size={16} />
                        <span>{match.job?.location || 'Not specified'}</span>
                      </div>
                      {match.job?.employmentType && (
                        <div className="flex items-center gap-1">
                          <Briefcase size={16} />
                          <span>{match.job.employmentType}</span>
                        </div>
                      )}
                      {match.job?.remote && (
                        <span className="badge badge-info">Remote</span>
                      )}
                      {match.job?.easyApply && (
                        <span className="badge badge-success">Easy Apply</span>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="mb-2">
                      <span className="text-sm text-gray-600">Match Score</span>
                      <div className="text-3xl font-bold text-blue-600">
                        {match.matchScore}%
                      </div>
                    </div>
                  </div>
                </div>

                {match.job?.description && (
                  <div className="mb-4">
                    <p className="text-gray-700 line-clamp-3">{match.job.description}</p>
                  </div>
                )}

                {match.matchReasons && match.matchReasons.length > 0 && (
                  <div className="mb-4">
                    <p className="text-sm font-semibold text-gray-700 mb-2">Why this matches:</p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {match.matchReasons.map((reason, idx) => (
                        <li key={idx}>• {reason}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="flex items-center gap-3 pt-4 border-t border-gray-200">
                  <a
                    href={match.job?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary flex items-center gap-2"
                  >
                    <ExternalLink size={16} />
                    View on LinkedIn
                  </a>

                  {match.status === 'pending' ? (
                    <button
                      onClick={() => handleApply(match.job._id)}
                      disabled={applying === match.job._id}
                      className="btn btn-primary"
                    >
                      {applying === match.job._id ? 'Applying...' : 'Apply Now'}
                    </button>
                  ) : (
                    <span className={`badge ${
                      match.status === 'applied' ? 'badge-success' : 'badge-warning'
                    }`}>
                      {match.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-8">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                className="btn btn-secondary"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-700">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="btn btn-secondary"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default JobMatches;
