import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import './Common.css';

const Profile = () => {
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    education: '',
    experience: '',
    skills: [],
    userType: 'STUDENT',
    marks10th: '',
    marks12th: '',
    collegeMarks: '',
    yearsOfExperience: '',
    currentRole: ''
  });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/profile');
      setProfile({
        ...res.data,
        userType: res.data.userType || 'STUDENT'
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });
    try {
      const dataToUpdate = { ...profile, userType: profile.userType || 'STUDENT' };
      const res = await api.put('/users/profile', dataToUpdate);
      setProfile({
        ...res.data,
        userType: res.data.userType || 'STUDENT'
      });
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      setIsEditing(false);
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setMessage({ type: 'info', text: 'Uploading and parsing resume...' });

    try {
      const res = await api.post('/users/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile({
        ...res.data,
        userType: res.data.userType || 'STUDENT'
      });
      setMessage({ type: 'success', text: 'Resume processed! Skills have been extracted.' });
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to process resume.' });
    } finally {
      setUploading(false);
    }
  };

  const handleViewResume = async () => {
    try {
      const res = await api.get('/users/resume', { responseType: 'blob' });
      const fileURL = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      window.open(fileURL, '_blank');
    } catch (err) {
      console.error(err);
      setMessage({ type: 'error', text: 'Failed to securely fetch resume PDF.' });
    }
  };

  if (loading) return <div>Loading profile...</div>;

  return (
    <div className="fade-in">
      <header className="page-header">
        <h1 className="page-title">My Profile</h1>
        <p className="page-subtitle">Manage your professional information and resume.</p>
      </header>

      {message.text && (
        <div className={`error-message ${message.type === 'success' ? 'badge-success' : 'badge-error'}`} 
             style={{ background: message.type === 'success' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: message.type === 'success' ? 'var(--success)' : 'var(--error)', border: '1px solid currentColor' }}>
          {message.text}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 1.5fr', gap: '2rem' }}>
        {/* Left Side: Photo & Resume */}
        <div className="section-card glass">
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '100px', height: '100px', background: 'var(--accent)', borderRadius: '50%', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2.5rem', fontWeight: 700, color: '#fff' }}>
              {profile.name?.[0]}
            </div>
            <h2 className="section-title">{profile.name}</h2>
            <p className="page-subtitle">{profile.email}</p>
          </div>

          <div className="form-group" style={{ marginTop: '2rem' }}>
            <label>Resume Configuration</label>
            {isEditing && (
              <div style={{ position: 'relative' }}>
                <div style={{ 
                  border: '2px dashed var(--secondary)', 
                  borderRadius: '1rem', 
                  padding: '2.5rem', 
                  textAlign: 'center', 
                  cursor: 'pointer', 
                  background: 'rgba(99, 102, 241, 0.03)', 
                  marginTop: '0.5rem',
                  transition: 'all 0.3s ease'
                }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🤖</div>
                  <div style={{ fontWeight: 800, color: 'var(--secondary)' }}>Pokedex Scanner</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    {uploading ? 'Analyzing Resume...' : 'Click to Auto-fill Skills via AI'}
                  </div>
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={handleResumeUpload}
                    style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }}
                    disabled={uploading}
                  />
                </div>
                {uploading && (
                  <div className="loading-bar" style={{ position: 'absolute', bottom: '-5px', left: 0, width: '100%', height: '4px', background: 'var(--secondary)', borderRadius: '2px', animation: 'pulse 1.5s infinite' }}></div>
                )}
              </div>
            )}
            
            {profile.resumePath ? (
              <div style={{ marginTop: '1rem', padding: '1rem', background: 'rgba(34, 197, 94, 0.05)', border: '1px solid rgba(34, 197, 94, 0.2)', borderRadius: '0.5rem', textAlign: 'center' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--success)', fontWeight: 600, marginBottom: '0.5rem' }}>✓ System securely retains your resume</p>
                <button type="button" onClick={handleViewResume} className="btn btn-outline" style={{ display: 'block', width: '100%', fontSize: '0.85rem' }}>
                  View Resume Securely
                </button>
              </div>
            ) : (
              !isEditing && <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No resume uploaded. Click "Edit Profile" to add one.</p>
            )}
          </div>

          <div style={{ marginTop: '2rem' }}>
            <label style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-muted)' }}>Extracted Skills</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.75rem' }}>
              {profile.skills.length > 0 ? profile.skills.map((skill, index) => (
                <span key={index} className="badge badge-primary">{skill}</span>
              )) : <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>No skills currently extracted.</span>}
            </div>
          </div>
        </div>

        {/* Right Side: Edit Info */}
        <form className="section-card glass" onSubmit={handleUpdate}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-main)' }}>Account Details</h3>
            {!isEditing && (
               <button type="button" onClick={() => setIsEditing(true)} className="btn btn-outline" style={{ fontSize: '0.8rem', padding: '0.5rem 1rem' }}>
                 Edit Profile
               </button>
            )}
          </div>

          <div className="auth-form" style={{ gap: '1.25rem', opacity: isEditing ? 1 : 0.7 }}>
            <div className="form-group">
              <label>Name</label>
              <input disabled={!isEditing} value={profile.name || ''} onChange={e => setProfile({...profile, name: e.target.value})} placeholder="Full Name" />
            </div>
            
            <div className="form-group">
              <label>Education</label>
              <input disabled={!isEditing} value={profile.education || ''} onChange={e => setProfile({...profile, education: e.target.value})} placeholder="e.g. B.Tech in Computer Science" />
            </div>

            <div className="form-group">
              <label>Professional Summary or Experience details</label>
              <textarea disabled={!isEditing} value={profile.experience || ''} onChange={e => setProfile({...profile, experience: e.target.value})} placeholder="Describe your experience..." rows={3} style={{ resize: 'vertical' }} />
            </div>

            <div className="form-group">
              <label>I am a...</label>
              <select disabled={!isEditing} value={profile.userType || 'STUDENT'} onChange={e => setProfile({...profile, userType: e.target.value})}>
                <option value="STUDENT">Student</option>
                <option value="PROFESSIONAL">Working Professional</option>
              </select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              {(profile.userType || 'STUDENT') === 'STUDENT' ? (
                <>
                  <div className="form-group">
                    <label>10th Marks (%)</label>
                    <input disabled={!isEditing} type="number" step="0.1" value={profile.marks10th ?? ''} onChange={e => setProfile({...profile, marks10th: e.target.value === '' ? null : Number(e.target.value)})} placeholder="92.5" />
                  </div>
                  <div className="form-group">
                    <label>12th Marks (%)</label>
                    <input disabled={!isEditing} type="number" step="0.1" value={profile.marks12th ?? ''} onChange={e => setProfile({...profile, marks12th: e.target.value === '' ? null : Number(e.target.value)})} placeholder="88.0" />
                  </div>
                  <div className="form-group" style={{ gridColumn: 'span 2' }}>
                    <label>College Marks (CGPA / %)</label>
                    <input disabled={!isEditing} type="number" step="0.1" value={profile.collegeMarks ?? ''} onChange={e => setProfile({...profile, collegeMarks: e.target.value === '' ? null : Number(e.target.value)})} placeholder="8.5" />
                  </div>
                </>
              ) : (
                <>
                  <div className="form-group">
                    <label>Years of Experience</label>
                    <input disabled={!isEditing} type="number" value={profile.yearsOfExperience ?? ''} onChange={e => setProfile({...profile, yearsOfExperience: e.target.value === '' ? null : Number(e.target.value)})} placeholder="3" />
                  </div>
                  <div className="form-group">
                    <label>Current Role</label>
                    <input disabled={!isEditing} value={profile.currentRole || ''} onChange={e => setProfile({...profile, currentRole: e.target.value})} placeholder="Software Engineer" />
                  </div>
                </>
              )}
            </div>

            {isEditing && (
               <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
                 <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                   Save Profile Changes
                 </button>
                 <button type="button" onClick={() => { setIsEditing(false); fetchProfile(); }} className="btn btn-outline" style={{ flex: 1 }}>
                   Cancel
                 </button>
               </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default Profile;
