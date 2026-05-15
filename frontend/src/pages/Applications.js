import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import './Common.css';

const Applications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/mine');
      setApplications(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshApplication = async (appId) => {
    try {
      setLoading(true);
      await api.put(`/applications/${appId}/refresh`);
      await fetchApplications();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to refresh application');
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'SHORTLISTED': return <span className="badge badge-success" style={{ gap: '0.4rem' }}>🏆 Shortlisted</span>;
      case 'REJECTED': return <span className="badge badge-error" style={{ gap: '0.4rem' }}>❌ Rejected</span>;
      default: return <span className="badge badge-primary" style={{ gap: '0.4rem' }}>📧 Applied</span>;
    }
  };

  return (
    <div className="fade-in">
      <header className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-subtitle">Track the status of your job applications.</p>
      </header>

      <div className="section-card glass" style={{ padding: 0, overflow: 'hidden' }}>
        <table className="data-table">
          <thead>
            <tr>
              <th>Job Title</th>
              <th>Company</th>
              <th>Status</th>
              <th>ATS Score</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="5" style={{ textAlign: 'center' }}>Loading...</td></tr>
            ) : applications.length > 0 ? applications.map(app => (
              <tr key={app.id}>
                <td style={{ fontWeight: 600 }}>{app.job.title}</td>
                <td>{app.job.employer?.name || 'Company Inc.'}</td>
                <td>
                  {getStatusBadge(app.status)}
                  {app.updatedAt && app.status !== 'APPLIED' && (
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '0.3rem', fontWeight: 600 }}>
                      Updated: {new Date(app.updatedAt).toLocaleDateString()}
                    </div>
                  )}
                </td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ width: '100px', height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden' }}>
                      <div style={{ width: `${app.matchScore}%`, height: '100%', background: 'var(--primary)' }}></div>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700 }}>{app.matchScore}%</span>
                  </div>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button className="btn btn-outline" style={{ padding: '0.4rem 0.8rem' }}>Details</button>
                    {(!app.job.locked && (!app.job.deadline || new Date() <= new Date(app.job.deadline))) ? (
                      <button 
                        className="btn btn-primary" 
                        style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem' }} 
                        onClick={() => handleRefreshApplication(app.id)}
                      >
                        Refresh ATS
                      </button>
                    ) : (
                      <span className="badge badge-error" style={{ display: 'flex', alignItems: 'center' }}>🔒 Locked</span>
                    )}
                  </div>
                </td>
              </tr>
            )) : (
              <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>You haven't applied to any jobs yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Applications;
