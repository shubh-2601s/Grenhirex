import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';
import { BriefcaseIcon, DocumentIcon, CpuIcon } from '../components/Icons';
import './Common.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    jobsCount: 0,
    appsCount: 0,
    interviewsCount: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentActivity, setRecentActivity] = useState([]);
  const [profileScore, setProfileScore] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  useEffect(() => {
    const fetchDashboardData = async () => {
      const roleUpper = user.role?.toUpperCase();
      const isSeeker = roleUpper === 'SEEKER' || roleUpper === 'USER';
      const isEmployer = roleUpper === 'EMPLOYER' || roleUpper === 'ADMIN';

      try {
        const jobsRes = await api.get('/jobs');
        setStats(s => ({ ...s, jobsCount: jobsRes.data.length }));
      } catch (_) {}

      if (isSeeker) {
        try {
          const scoreRes = await api.get('/api/users/profile/score');
          setProfileScore(scoreRes.data);
        } catch (_) {}

        try {
          const recRes = await api.get('/api/jobs/recommended');
          // Only show jobs with match score >= 70% as "Wild Encounters"
          setRecommendations(recRes.data.filter(j => j.matchScore >= 70).slice(0, 3));
        } catch (_) {}

        try {
          const appsRes = await api.get('/applications/mine');
          setStats(s => ({ ...s, appsCount: appsRes.data.length }));
          
          const activity = appsRes.data
            .filter(app => app.status !== 'APPLIED')
            .map(app => ({
              id: `app-${app.id}`,
              type: 'STATUS_UPDATE',
              title: app.status === 'SHORTLISTED' ? 'Application Shortlisted!' : 'Application Update',
              desc: `Your application for ${app.job.title} was ${app.status.toLowerCase()}.`,
              time: app.updatedAt,
              status: app.status
            }));
          setRecentActivity(activity.sort((a,b) => new Date(b.time) - new Date(a.time)).slice(0, 5));
        } catch (_) {}
        
        try {
          const intRes = await api.get('/interviews/mine');
          setStats(s => ({ ...s, interviewsCount: intRes.data.length }));
        } catch (_) {}
      } else if (isEmployer) {
        try {
          const myJobsRes = await api.get('/jobs/employer/mine');
          setStats(s => ({ ...s, appsCount: myJobsRes.data.length }));
        } catch (_) {}
      }

      setLoading(false);
    };

    fetchDashboardData();
  }, [user.role]);

  return (
    <div className="fade-in">
      <header className="page-header">
        <h1 className="page-title">Welcome back, {user.name}!</h1>
        <p className="page-subtitle">Here's what's happening with your account today.</p>
      </header>

      <div className="stats-grid">
        <div className="stat-card glass">
          <div className="stat-icon" style={{ color: 'var(--primary)' }}><BriefcaseIcon size={28} /></div>
          <div className="stat-info">
            <h3>Available Jobs</h3>
            <div className="stat-value">{stats.jobsCount}</div>
          </div>
        </div>

        <div className="stat-card glass">
          <div className="stat-icon" style={{ color: 'var(--secondary)' }}><DocumentIcon size={28} /></div>
          <div className="stat-info">
            <h3>{(user.role?.toUpperCase() === 'SEEKER' || user.role?.toUpperCase() === 'USER') ? 'My Applications' : 'Total Postings'}</h3>
            <div className="stat-value">{stats.appsCount}</div>
          </div>
        </div>

        <div className="stat-card glass">
          <div className="stat-icon" style={{ color: 'var(--accent)' }}><CpuIcon size={28} /></div>
          <div className="stat-info">
            <h3>{(user.role?.toUpperCase() === 'SEEKER' || user.role?.toUpperCase() === 'USER') ? 'AI Interviews' : 'Pending Tasks'}</h3>
            <div className="stat-value">{stats.interviewsCount}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginBottom: '2.5rem' }}>
        {/* Trainer Progress Card */}
        {profileScore && (user.role?.toUpperCase() === 'SEEKER' || user.role?.toUpperCase() === 'USER') && (
          <div className="section-card glass" style={{ borderTop: '4px solid var(--secondary)' }}>
            <div className="section-header">
              <h2 className="section-title">Trainer Progress</h2>
              <span className="badge badge-warning">Lvl {profileScore.level} Trainer</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '2rem', marginTop: '1rem' }}>
              <div style={{ position: 'relative', width: '100px', height: '100px' }}>
                <svg width="100" height="100" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="var(--secondary)" strokeWidth="8" 
                    strokeDasharray={`${profileScore.score * 2.82}, 282`} strokeLinecap="round" transform="rotate(-90 50 50)" />
                </svg>
                <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontWeight: 900, fontSize: '1.25rem' }}>
                  {profileScore.score}%
                </div>
              </div>
              <div style={{ flex: 1 }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
                  Complete your profile and win battles (interviews) to reach the next level!
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  {profileScore.badges.map(badge => (
                    <span key={badge} className="badge badge-primary" style={{ fontSize: '0.65rem' }}>
                      {badge.replace('_', ' ')}
                    </span>
                  ))}
                  {profileScore.badges.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No badges earned yet.</span>}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Wild Encounters (Recommended Jobs) */}
        {(user.role?.toUpperCase() === 'SEEKER' || user.role?.toUpperCase() === 'USER') && (
          <div className="section-card glass" style={{ borderTop: '4px solid var(--accent)' }}>
            <div className="section-header">
              <h2 className="section-title">Wild Encounters</h2>
              <span style={{ fontSize: '0.8rem', color: 'var(--accent)', fontWeight: 800 }}>⚡ High Match</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.5rem' }}>
              {recommendations.length > 0 ? recommendations.map(job => (
                <div key={job.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(6, 182, 212, 0.05)', borderRadius: '0.75rem', border: '1px solid rgba(6, 182, 212, 0.1)' }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{job.title}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{job.employer?.name || 'Company'} • {job.location}</div>
                  </div>
                  <div className="badge badge-success">{Math.round(job.matchScore)}%</div>
                </div>
              )) : (
                <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem', fontSize: '0.9rem' }}>
                  No high-match encounters found. Try updating your skills!
                </p>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="section-card glass">
        <div className="section-header">
          <h2 className="section-title">Recent Activity</h2>
          <button className="btn btn-outline" onClick={() => window.location.href='/dashboard/applications'}>View All</button>
        </div>
        <div style={{ padding: '1rem' }}>
          {loading ? (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center' }}>Loading activity...</p>
          ) : recentActivity.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {recentActivity.map(act => (
                <div key={act.id} style={{ display: 'flex', alignItems: 'center', gap: '1.25rem', padding: '1rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                  <div style={{ 
                    width: '40px', height: '40px', borderRadius: '50%', 
                    background: act.status === 'SHORTLISTED' ? 'rgba(16, 185, 129, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', color: act.status === 'SHORTLISTED' ? '#6ee7b7' : '#fca5a5'
                  }}>
                    {act.status === 'SHORTLISTED' ? '🏆' : '📧'}
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 800, fontSize: '0.95rem' }}>{act.title}</div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{act.desc}</div>
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {act.time ? new Date(act.time).toLocaleDateString() : 'Recent'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '1rem' }}>No recent status updates found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
