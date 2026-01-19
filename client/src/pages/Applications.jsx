import { useState, useEffect } from 'react';
import { ExternalLink, Filter } from 'lucide-react';
import toast from 'react-hot-toast';
import { applicationAPI } from '../services/api';

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    loadApplications();
  }, [page, statusFilter]);

  const loadApplications = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10 };
      if (statusFilter) params.status = statusFilter;

      const response = await applicationAPI.getApplications(params);
      setApplications(response.data.applications);
      setStats(response.data.stats);
      setTotalPages(response.data.pagination.pages);
    } catch (error) {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await applicationAPI.updateStatus(id, { status: newStatus });
      toast.success('Status updated');
      loadApplications();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'badge-warning',
      applied: 'badge-info',
      failed: 'badge-error',
      interviewing: 'bg-purple-100 text-purple-800',
      accepted: 'badge-success',
      rejected: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || 'badge-warning';
  };

  const statuses = ['pending', 'applied', 'interviewing', 'accepted', 'rejected', 'failed'];

  if (loading && applications.length === 0) {
    return (
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Applications</h1>
        <div className="text-center py-12 text-gray-500">Loading applications...</div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Applications</h1>
        <p className="text-gray-500 mt-2">Track all your job applications</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 mb-8">
        {stats.map((stat) => (
          <div key={stat._id} className="card text-center">
            <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
            <p className="text-sm text-gray-600 capitalize">{stat._id}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex items-center gap-4">
          <Filter size={20} className="text-gray-600" />
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="input"
          >
            <option value="">All Statuses</option>
            {statuses.map((status) => (
              <option key={status} value={status} className="capitalize">
                {status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Applications List */}
      {applications.length === 0 ? (
        <div className="card text-center py-12">
          <p className="text-gray-600">No applications found</p>
        </div>
      ) : (
        <>
          <div className="space-y-4">
            {applications.map((app) => (
              <div key={app._id} className="card hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-gray-900">{app.job?.title}</h3>
                    <p className="text-lg text-gray-700">{app.job?.company}</p>
                    <p className="text-sm text-gray-500 mt-1">{app.job?.location}</p>
                  </div>
                  <div className="text-right">
                    <select
                      value={app.status}
                      onChange={(e) => handleStatusUpdate(app._id, e.target.value)}
                      className={`badge ${getStatusColor(app.status)} border-none cursor-pointer`}
                    >
                      {statuses.map((status) => (
                        <option key={status} value={status} className="capitalize">
                          {status}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {app.matchScore && (
                  <div className="mb-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Match Score:</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2 max-w-xs">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${app.matchScore}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{app.matchScore}%</span>
                    </div>
                  </div>
                )}

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>
                    Applied: {app.appliedAt ? new Date(app.appliedAt).toLocaleDateString() : 'Not yet'}
                  </span>
                  {app.autoApplied && (
                    <span className="badge badge-info">Auto-applied</span>
                  )}
                  <a
                    href={app.job?.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1 ml-auto"
                  >
                    <ExternalLink size={14} />
                    View Job
                  </a>
                </div>

                {app.errorMessage && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                    Error: {app.errorMessage}
                  </div>
                )}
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

export default Applications;
