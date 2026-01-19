import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, CheckCircle, Clock, XCircle, TrendingUp } from 'lucide-react';
import { applicationAPI } from '../services/api';
import useAuthStore from '../store/authStore';

function Dashboard() {
  const { user, fetchProfile } = useAuthStore();
  const [stats, setStats] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const response = await applicationAPI.getApplications({ limit: 5 });
      setRecentApplications(response.data.applications);
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      applied: 'bg-blue-100 text-blue-800',
      failed: 'bg-red-100 text-red-800',
      interviewing: 'bg-purple-100 text-purple-800',
      accepted: 'bg-green-100 text-green-800',
      rejected: 'bg-gray-100 text-gray-800'
    };
    return colors[status] || colors.pending;
  };

  const statCards = [
    {
      title: 'Total Applications',
      value: stats.reduce((acc, s) => acc + s.count, 0),
      icon: Briefcase,
      color: 'bg-blue-500'
    },
    {
      title: 'Applied',
      value: stats.find(s => s._id === 'applied')?.count || 0,
      icon: CheckCircle,
      color: 'bg-green-500'
    },
    {
      title: 'Pending',
      value: stats.find(s => s._id === 'pending')?.count || 0,
      icon: Clock,
      color: 'bg-yellow-500'
    },
    {
      title: 'Interviewing',
      value: stats.find(s => s._id === 'interviewing')?.count || 0,
      icon: TrendingUp,
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-2">Welcome back, {user?.firstName}!</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => (
          <div key={index} className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg`}>
                <stat.icon size={24} className="text-white" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link to="/matches" className="btn btn-primary text-center">
            View Job Matches
          </Link>
          <Link to="/applications" className="btn btn-secondary text-center">
            All Applications
          </Link>
          <Link to="/preferences" className="btn btn-secondary text-center">
            Update Preferences
          </Link>
        </div>
      </div>

      {/* Recent Applications */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Recent Applications</h2>
          <Link to="/applications" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
            View All
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-gray-500">Loading...</div>
        ) : recentApplications.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Briefcase size={48} className="mx-auto mb-4 text-gray-400" />
            <p>No applications yet</p>
            <Link to="/matches" className="text-blue-600 hover:text-blue-700 text-sm mt-2 inline-block">
              Find job matches
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {recentApplications.map((app) => (
              <div key={app._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{app.job?.title}</h3>
                    <p className="text-gray-600">{app.job?.company}</p>
                    <p className="text-sm text-gray-500 mt-1">{app.job?.location}</p>
                  </div>
                  <span className={`badge ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </div>
                {app.matchScore && (
                  <div className="mt-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-600">Match Score:</span>
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${app.matchScore}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{app.matchScore}%</span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Dashboard;
