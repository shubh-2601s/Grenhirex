import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';
import './Common.css';

const EmployerPanel = () => {
  const navigate = useNavigate();
  const [myJobs, setMyJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showPostingForm, setShowPostingForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [newJob, setNewJob] = useState({
    title: '',
    description: '',
    skillsRequired: '',
    salary: '',
    location: '',
    experienceLevel: 'Entry',
    deadline: '',
    locked: false,
    id: null
  });
  const [sortBy, setSortBy] = useState('ATS'); // 'ATS' or 'INTERVIEW'

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const res = await api.get('/jobs/employer/mine');
      setMyJobs(res.data);
      if (res.data.length > 0) handleJobSelect(res.data[0]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleJobSelect = async (job) => {
    setSelectedJob(job);
    try {
      const res = await api.get(`/applications/job/${job.id}`);
      setApplicants(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    try {
      const formattedJob = {
        ...newJob,
        skillsRequired: newJob.skillsRequired && typeof newJob.skillsRequired === 'string' ? newJob.skillsRequired.split(',').map(s => s.trim()) : newJob.skillsRequired
      };
      if (isEditing) {
        await api.put(`/jobs/${newJob.id}`, formattedJob);
      } else {
        await api.post('/jobs', formattedJob);
      }
      setShowPostingForm(false);
      setIsEditing(false);
      fetchMyJobs();
      setNewJob({ title: '', description: '', skillsRequired: '', salary: '', location: '', experienceLevel: 'Entry', deadline: '', locked: false, id: null });
    } catch (err) {
      alert('Failed to save job');
    }
  };

  const handleEditJob = (job) => {
    setNewJob({
      ...job,
      skillsRequired: job.skillsRequired?.join(', ') || ''
    });
    setIsEditing(true);
    setShowPostingForm(true);
  };

  const handleDeleteJob = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Delete this job permanently?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      if (selectedJob?.id === id) setSelectedJob(null);
      fetchMyJobs();
    } catch (err) {
      alert('Failed to delete job');
    }
  };

  const handleToggleLock = async () => {
    if (!selectedJob) return;
    try {
      await api.put(`/jobs/${selectedJob.id}`, { ...selectedJob, locked: !selectedJob.locked });
      // Refresh current job status
      const updatedJobs = await api.get('/jobs/employer/mine');
      setMyJobs(updatedJobs.data);
      setSelectedJob(updatedJobs.data.find(j => j.id === selectedJob.id));
    } catch (err) {
      alert('Failed to toggle lock status');
    }
  };

  const handleStatusUpdate = async (appId, status) => {
    try {
      await api.patch(`/applications/${appId}/status`, { status });
      handleJobSelect(selectedJob); // refresh
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div className="fade-in">
      <header className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 className="page-title">Employer Dashboard</h1>
          <p className="page-subtitle">Manage your job postings and applicants.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowPostingForm(true)}>Post New Job</button>
      </header>

      {showPostingForm && (
        <div className="section-card glass" style={{ marginBottom: '2rem' }}>
          <h3 className="section-title">Fill Job Details</h3>
          <form className="auth-form" onSubmit={handlePostJob} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
            <div className="form-group">
              <label>Job Title</label>
              <input value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} required placeholder="e.g. Senior Java Developer" />
            </div>
            <div className="form-group">
              <label>Salary Range</label>
              <input value={newJob.salary} onChange={e => setNewJob({...newJob, salary: e.target.value})} placeholder="e.g. $120k - $150k" />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Description</label>
              <textarea rows="3" value={newJob.description} onChange={e => setNewJob({...newJob, description: e.target.value})} placeholder="Job responsibilities..." />
            </div>
            <div className="form-group" style={{ gridColumn: 'span 2' }}>
              <label>Required Skills (Comma separated)</label>
              <input value={newJob.skillsRequired} onChange={e => setNewJob({...newJob, skillsRequired: e.target.value})} placeholder="Java, Spring Boot, MySQL" required />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} placeholder="e.g. Remote" />
            </div>
            <div className="form-group">
              <label>Experience Level</label>
              <select value={newJob.experienceLevel} onChange={e => setNewJob({...newJob, experienceLevel: e.target.value})}>
                <option value="Entry">Entry</option>
                <option value="Mid">Mid</option>
                <option value="Senior">Senior</option>
              </select>
            </div>
            <div className="form-group">
              <label>Deadline Date</label>
              <input type="date" value={newJob.deadline || ''} onChange={e => setNewJob({...newJob, deadline: e.target.value})} />
            </div>
            <div style={{ gridColumn: 'span 2', display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline" onClick={() => {setShowPostingForm(false); setIsEditing(false); setNewJob({ title: '', description: '', skillsRequired: '', salary: '', location: '', experienceLevel: 'Entry', deadline: '', locked: false, id: null });}}>Cancel</button>
              <button type="submit" className="btn btn-primary">{isEditing ? 'Save Changes' : 'Publish Job'}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '2rem' }}>
        {/* Left: Job List */}
        <div className="section-card glass" style={{ padding: '1rem' }}>
          <h3 style={{ padding: '1rem', borderBottom: '1px solid var(--border)' }}>My Postings</h3>
          <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
            {myJobs.map(job => (
              <div 
                key={job.id} 
                className={`nav-item ${selectedJob?.id === job.id ? 'active' : ''}`}
                style={{ cursor: 'pointer', margin: '0.5rem', borderRadius: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                onClick={() => handleJobSelect(job)}
              >
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{job.title}</span>
                    {job.locked && <span style={{ fontSize: '0.65rem' }}>🔒</span>}
                  </div>
                  <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{job.location} | {job.experienceLevel}</span>
                </div>
                <div style={{ display: 'flex', gap: '0.25rem' }}>
                  <button onClick={(e) => { e.stopPropagation(); handleEditJob(job); }} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.875rem' }}>✏️</button>
                  <button onClick={(e) => handleDeleteJob(job.id, e)} style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '0.875rem', color: 'var(--error)' }}>🗑️</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Applicants */}
        <div className="section-card glass" style={{ padding: 0 }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <h3 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                Applicants for {selectedJob?.title}
                {selectedJob?.locked && <span className="badge badge-error">Locked</span>}
              </h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                Deadline: {selectedJob?.deadline || 'None'} 
                <button onClick={handleToggleLock} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', marginLeft: '1rem', textDecoration: 'underline' }}>
                  {selectedJob?.locked ? 'Unlock Applications' : 'Lock Applications Now'}
                </button>
              </p>
            </div>
            <select 
              className="btn btn-outline" 
              style={{ padding: '0.5rem' }}
              value={sortBy} 
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="ATS">Sort by ATS Match Score</option>
              <option value="INTERVIEW">Sort by AI Interview Score</option>
            </select>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Candidate Details</th>
                <th>Background</th>
                <th>Scores</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {applicants.length > 0 ? applicants.sort((a,b) => {
                if (sortBy === 'ATS') return b.matchScore - a.matchScore;
                return (b.interviewScore || 0) - (a.interviewScore || 0);
              }).map(app => (
                <tr key={app.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{app.user.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.user.email}</div>
                    {app.interviewScore > 70 && app.status === 'APPLIED' && (
                      <span className="badge badge-success" style={{ marginTop: '0.5rem', display: 'inline-block', fontSize: '0.65rem' }}>
                        ✨ AI Suggests Shortlist
                      </span>
                    )}
                  </td>
                  <td>
                    <div style={{ fontSize: '0.875rem' }}>
                      <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', marginRight: '0.5rem' }}>
                        {app.user.userType || 'N/A'}
                      </span>
                      {app.user.userType === 'STUDENT' ? (
                        <span style={{ fontSize: '0.75rem' }}>Colg: {app.user.collegeMarks}% | 12th: {app.user.marks12th}%</span>
                      ) : (
                        <span style={{ fontSize: '0.75rem' }}>Exp: {app.user.yearsOfExperience} yrs | {app.user.currentRole}</span>
                      )}
                    </div>
                  </td>
                  <td>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <div>ATS: <span className={`badge ${app.matchScore > 75 ? 'badge-success' : 'badge-primary'}`}>{app.matchScore}%</span></div>
                      {app.interviewScore !== undefined && app.interviewScore !== null && (
                        <div>Int: <span className="badge badge-outline">{app.interviewScore}%</span></div>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${app.status === 'SHORTLISTED' ? 'badge-success' : (app.status === 'REJECTED' ? 'badge-error' : 'badge-primary')}`}>
                      {app.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn btn-outline" style={{ padding: '0.4rem' }} onClick={() => handleStatusUpdate(app.id, 'SHORTLISTED')}>✓</button>
                      <button className="btn btn-outline" style={{ padding: '0.4rem', color: 'var(--error)' }} onClick={() => handleStatusUpdate(app.id, 'REJECTED')}>✗</button>
                      <button className="btn btn-outline" style={{ padding: '0.4rem', color: 'var(--accent)' }} onClick={() => navigate(`/dashboard/messages?userId=${app.user.id}`)}>💬</button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>No applicants yet for this position.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployerPanel;
