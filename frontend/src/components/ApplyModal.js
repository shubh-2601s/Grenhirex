import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import '../pages/Common.css';

const ApplyModal = ({ job, user, onClose, onApplySuccess }) => {
  const [profile, setProfile] = useState({
    userType: user.userType || 'STUDENT',
    marks10th: user.marks10th ?? '',
    marks12th: user.marks12th ?? '',
    collegeMarks: user.collegeMarks ?? '',
    yearsOfExperience: user.yearsOfExperience ?? '',
    currentRole: user.currentRole || '',
  });
  const [resume, setResume] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    try {
      await api.post('/users/resume', formData);
      alert('Resume updated successfully!');
      // We don't necessarily need to reload user here as the application will use the latest profile anyway
    } catch (err) {
      alert('Failed to upload resume');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // 1. Sync profile details first
      await api.put('/users/profile', profile);
      
      // 2. Submit application
      await api.post('/applications', { jobId: job.id });
      
      onApplySuccess(job.id);
      onClose();
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to apply');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.8)', display: 'flex', justifyContent: 'center',
      alignItems: 'center', zIndex: 1000, backdropFilter: 'blur(8px)'
    }}>
      <div className="section-card glass" style={{ width: '100%', maxWidth: '600px', padding: '2rem', margin: '1rem' }}>
        <h2 className="section-title">Apply for {job.title}</h2>
        <p className="page-subtitle">Please confirm your details before applying.</p>

        <form onSubmit={handleSubmit} style={{ marginTop: '1.5rem' }}>
          {/* Resume Section */}
          <div className="form-group" style={{ marginBottom: '1.5rem', padding: '1rem', background: 'rgba(255,255,255,0.05)', borderRadius: '0.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Resume</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.875rem' }}>
                {user.resumePath ? '✅ Resume Uploaded' : '❌ No Resume Found'}
              </span>
              <input type="file" id="resume-upload" hidden onChange={handleResumeUpload} accept=".pdf,.doc,.docx" />
              <label htmlFor="resume-upload" className="btn btn-outline" style={{ padding: '0.4rem 0.8rem', fontSize: '0.75rem', cursor: 'pointer' }}>
                {uploading ? 'Uploading...' : 'Update Resume'}
              </label>
            </div>
          </div>

          {/* Core Info */}
          <div className="form-group">
            <label>I am a...</label>
            <select value={profile.userType} onChange={e => setProfile({...profile, userType: e.target.value})} required>
              <option value="STUDENT">Student</option>
              <option value="PROFESSIONAL">Working Professional</option>
            </select>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem' }}>
            {profile.userType === 'STUDENT' ? (
              <>
                <div className="form-group">
                  <label>10th Marks (%)</label>
                  <input type="number" step="0.1" value={profile.marks10th ?? ''} onChange={e => setProfile({...profile, marks10th: e.target.value === '' ? null : Number(e.target.value)})} placeholder="e.g. 92.5" required />
                </div>
                <div className="form-group">
                  <label>12th Marks (%)</label>
                  <input type="number" step="0.1" value={profile.marks12th ?? ''} onChange={e => setProfile({...profile, marks12th: e.target.value === '' ? null : Number(e.target.value)})} placeholder="e.g. 88.0" required />
                </div>
                <div className="form-group" style={{ gridColumn: 'span 2' }}>
                  <label>College Marks (CGPA / %)</label>
                  <input type="number" step="0.1" value={profile.collegeMarks ?? ''} onChange={e => setProfile({...profile, collegeMarks: e.target.value === '' ? null : Number(e.target.value)})} placeholder="e.g. 8.5" required />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Years of Experience</label>
                  <input type="number" value={profile.yearsOfExperience ?? ''} onChange={e => setProfile({...profile, yearsOfExperience: e.target.value === '' ? null : Number(e.target.value)})} placeholder="e.g. 3" required />
                </div>
                <div className="form-group">
                  <label>Current Role</label>
                  <input value={profile.currentRole || ''} onChange={e => setProfile({...profile, currentRole: e.target.value})} placeholder="e.g. Software Engineer" required />
                </div>
              </>
            )}
          </div>

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting || uploading}>
              {submitting ? 'Applying...' : 'Confirm & Apply'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyModal;
