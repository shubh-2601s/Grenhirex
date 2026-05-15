import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import ApplyModal from '../components/ApplyModal';
import './Common.css';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ location: '', experienceLevel: '' });
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [isRecommended, setIsRecommended] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [targetJob, setTargetJob] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    fetchJobs();
    fetchMyApplications();
    fetchCurrentUser();
  }, []);

  const fetchCurrentUser = async () => {
    try {
      const res = await api.get('/users/profile');
      setCurrentUser(res.data);
    } catch (err) {}
  };

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const { location, experienceLevel } = filters;
      // Use recommended endpoint if no filters are applied and it's a seeker
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const isSearch = location || experienceLevel;
      setIsRecommended(!isSearch);
      const endpoint = (!isSearch && (user.role === 'SEEKER' || user.role === 'user' || user.role === 'seeker')) 
                       ? '/jobs/recommended' 
                       : '/jobs';
      
      const res = await api.get(endpoint, { params: { location, experienceLevel } });
      setJobs(res.data);
    } catch (err) {
      console.error('Fetch error:', err);
      // alert(`Error fetching jobs: ${err.response?.status || err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchMyApplications = async () => {
    try {
      const res = await api.get('/applications/mine');
      const appliedIds = new Set(res.data.map(app => app.job.id));
      setAppliedJobs(appliedIds);
    } catch (err) {}
  };

  const handleApplyClick = (job) => {
    setTargetJob(job);
    setShowApplyModal(true);
  };

  const handleApplySuccess = (jobId) => {
    setAppliedJobs(new Set([...appliedJobs, jobId]));
  };

  return (
    <div className="fade-in">
      <header className="page-header">
        <h1 className="page-title">{isRecommended ? "Recommended for You" : "Explore Jobs"}</h1>
        <p className="page-subtitle">{isRecommended ? "Jobs picked based on your profile skills." : "Find your next career move with smart insights."}</p>
      </header>

      {/* Filters */}
      <div className="section-card glass" style={{ display: 'flex', gap: '1rem', alignItems: 'flex-end', padding: '1.25rem' }}>
        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
          <label>Location</label>
          <input 
            placeholder="e.g. Remote, New York" 
            value={filters.location}
            onChange={(e) => setFilters({...filters, location: e.target.value})}
          />
        </div>
        <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
          <label>Experience Level</label>
          <select 
            value={filters.experienceLevel}
            onChange={(e) => setFilters({...filters, experienceLevel: e.target.value})}
          >
            <option value="">All Levels</option>
            <option value="Entry">Entry Level</option>
            <option value="Mid">Mid Level</option>
            <option value="Senior">Senior Level</option>
          </select>
        </div>
        <button className="btn btn-primary" onClick={fetchJobs}>Search</button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem', marginTop: '2rem' }}>
        {loading ? (
          <p>Loading jobs...</p>
        ) : jobs.length > 0 ? jobs.map(job => (
          <div key={job.id} className="section-card glass" style={{ display: 'flex', flexDirection: 'column', margin: 0 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700 }}>{job.title}</h3>
                <p style={{ color: 'var(--primary)', fontWeight: 600, fontSize: '0.875rem' }}>{job.employer?.name || 'Company Inc.'}</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.5rem' }}>
                <span className="badge badge-primary">{job.experienceLevel}</span>
                {job.matchScore > 0 && (
                  <span className="badge badge-success" style={{ fontSize: '0.7rem' }}>{Math.round(job.matchScore)}% Match</span>
                )}
              </div>
            </div>
            
            <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem', minHeight: '3em' }}>
              {(job.description || '').substring(0, 100)}...
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
              {(job.skillsRequired || []).map((skill, i) => (
                <span key={i} style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem', background: 'rgba(255,255,255,0.05)', borderRadius: '4px' }}>{skill}</span>
              ))}
            </div>

            <div style={{ marginTop: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: '1rem' }}>{job.salary || 'Competitive'}</span>
              {appliedJobs.has(job.id) ? (
                <button className="btn btn-outline" disabled>Applied ✓</button>
              ) : (
                <button className="btn btn-primary" onClick={() => handleApplyClick(job)}>Apply Now</button>
              )}
            </div>
          </div>
        )) : <p>No jobs found matching your criteria.</p>}
      </div>

      {showApplyModal && (
        <ApplyModal 
          job={targetJob} 
          user={currentUser} 
          onClose={() => setShowApplyModal(false)} 
          onApplySuccess={handleApplySuccess} 
        />
      )}
    </div>
  );
};

export default Jobs;
