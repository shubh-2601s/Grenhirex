import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import './Common.css';

const ResumeAnalyzer = () => {
  const [apps, setApps] = useState([]);
  const [allJobs, setAllJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApp, setSelectedApp] = useState(null);
  const [adHocResult, setAdHocResult] = useState(null);

  useEffect(() => {
    fetchData();
    fetchAllJobs();
  }, []);

  const fetchData = async () => {
    try {
      const res = await api.get('/applications/mine');
      setApps(res.data);
      if (res.data.length > 0) setSelectedApp(res.data[0]);
    } catch (err) {} finally { setLoading(false); }
  };

  const fetchAllJobs = async () => {
    try {
      const res = await api.get('/jobs');
      setAllJobs(res.data);
    } catch (err) {}
  };

  const getChartData = (score) => [
    { name: 'Match', value: score },
    { name: 'Gap', value: 100 - score }
  ];

  const COLORS = ['#6366f1', 'rgba(255,255,255,0.05)'];

  const AdHocAnalyzer = () => {
    const [file, setFile] = useState(null);
    const [jobId, setJobId] = useState('');
    const [mockMode, setMockMode] = useState(false);
    const [customDesc, setCustomDesc] = useState('');
    const [scanning, setScanning] = useState(false);

    const presets = [
      { name: 'Java Backend', desc: 'Looking for a Java Developer with Spring Boot, MySQL, and Docker experience.' },
      { name: 'React Frontend', desc: 'React Developer proficient in JavaScript, Redux, and CSS/HTML.' },
      { name: 'Data Scientist', desc: 'Python developer with experience in TensorFlow, Machine Learning, and SQL.' }
    ];

    const handleScan = async () => {
      if (!file || (!mockMode && !jobId) || (mockMode && !customDesc)) return;
      setScanning(true);
      const formData = new FormData();
      formData.append('file', file);
      if (mockMode) {
        formData.append('jobDescription', customDesc);
      } else {
        formData.append('jobId', jobId);
      }

      try {
        const res = await api.post('/applications/analyze', formData);
        setAdHocResult(res.data);
        setSelectedApp({
          id: 'adhoc',
          matchScore: res.data.score,
          job: {
            title: res.data.jobTitle,
            skillsRequired: res.data.skillsRequired
          }
        });
      } catch (err) {
        alert("Scan failed: " + (err.response?.data?.error || "Unknown error"));
      } finally {
        setScanning(false);
      }
    };

    return (
      <div className="section-card glass" style={{ borderTop: '4px solid var(--primary)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h3 style={{ margin: 0 }}>ATS Scouter</h3>
          <div style={{ display: 'flex', background: 'rgba(255,255,255,0.05)', borderRadius: '2rem', padding: '0.25rem' }}>
            <button 
              onClick={() => setMockMode(false)}
              style={{ padding: '0.4rem 1rem', borderRadius: '2rem', border: 'none', background: !mockMode ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
            >Job Match</button>
            <button 
              onClick={() => setMockMode(true)}
              style={{ padding: '0.4rem 1rem', borderRadius: '2rem', border: 'none', background: mockMode ? 'var(--primary)' : 'transparent', color: '#fff', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer' }}
            >Mock Test</button>
          </div>
        </div>
        
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
          {mockMode ? "Enter a custom job description or use a preset to test your resume." : "Test your resume against any job without applying formally."}
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {mockMode ? (
            <>
              <textarea 
                placeholder="Paste Job Description here..." 
                rows={4}
                value={customDesc}
                onChange={e => setCustomDesc(e.target.value)}
                style={{ fontSize: '0.85rem' }}
              />
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                {presets.map(p => (
                  <button 
                    key={p.name} 
                    className="btn btn-outline" 
                    style={{ fontSize: '0.7rem', padding: '0.25rem 0.75rem' }}
                    onClick={() => setCustomDesc(p.desc)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <select 
              style={{ width: '100%' }} 
              value={jobId} 
              onChange={e => setJobId(e.target.value)}
            >
              <option value="">Select a target job...</option>
              {allJobs.map(j => (
                <option key={j.id} value={j.id}>{j.title} ({j.employer?.name})</option>
              ))}
            </select>
          )}

          <input 
            type="file" 
            accept=".pdf"
            onChange={e => setFile(e.target.files[0])}
            style={{ fontSize: '0.8rem' }}
          />
          <button 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '0.5rem' }}
            onClick={handleScan}
            disabled={!file || (!mockMode && !jobId) || (mockMode && !customDesc) || scanning}
          >
            {scanning ? 'Scaling Power Level...' : 'Run Mock ATS Analysis'}
          </button>
        </div>
      </div>
    );
  };

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading analysis...</div>;

  return (
    <div className="fade-in">
      <header className="page-header">
        <h1 className="page-title">Resume & ATS Analyzer</h1>
        <p className="page-subtitle">See how your resume stacks up against job requirements.</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 1fr) 2fr', gap: '2rem' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          {apps.length > 0 && (
            <div className="section-card glass" style={{ padding: '1rem' }}>
              <h3 style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontSize: '1rem' }}>Your Applications</h3>
              <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                {apps.map(app => (
                  <div 
                    key={app.id} 
                    className={`nav-item ${selectedApp?.id === app.id ? 'active' : ''}`}
                    style={{ cursor: 'pointer', margin: '0.5rem', borderRadius: '0.5rem' }}
                    onClick={() => { setSelectedApp(app); setAdHocResult(null); }}
                  >
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                      <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{app.job.title}</span>
                      <span style={{ fontSize: '0.75rem', opacity: 0.8 }}>{app.matchScore}% Score</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          <AdHocAnalyzer />
        </div>

        {selectedApp ? (
          <div className="section-card glass">
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
              <div style={{ textAlign: 'center' }}>
                <h3 style={{ marginBottom: '1.5rem' }}>ATS Match Score</h3>
                <div style={{ height: '200px', width: '100%', position: 'relative' }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getChartData(selectedApp.matchScore)}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={0}
                        dataKey="value"
                      >
                        {getChartData(selectedApp.matchScore).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)', fontSize: '1.75rem', fontWeight: 800 }}>
                    {Math.round(selectedApp.matchScore)}%
                  </div>
                </div>
                <div className={`badge ${selectedApp.matchScore > 70 ? 'badge-success' : 'badge-warning'}`} style={{ marginTop: '1rem' }}>
                  {selectedApp.matchScore > 70 ? 'High Match' : 'Potential Gap'}
                </div>
              </div>

              <div>
                <h3 style={{ marginBottom: '1rem' }}>Job Requirements</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '2rem' }}>
                  {(selectedApp.job.skillsRequired || []).map((skill, i) => (
                    <span key={i} className="badge badge-outline" style={{ border: '1px solid var(--border)', background: 'transparent' }}>{skill}</span>
                  ))}
                </div>

                <h3 style={{ marginBottom: '1rem' }}>Improvement Tips</h3>
                <ul style={{ color: 'var(--text-muted)', fontSize: '0.875rem', paddingLeft: '1.25rem', lineHeight: '1.6' }}>
                  <li>Ensure all relevant skills identified in the job description are present in your resume.</li>
                  <li>Use standard job titles and clear headings to help parsing algorithms.</li>
                  <li>The calculated score is based on AI-powered skill detection.</li>
                  {selectedApp.matchScore < 60 && <li>Consider tailoring your resume specifically for this role.</li>}
                </ul>
              </div>
            </div>
          </div>
        ) : (
          <div className="section-card glass" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '4rem' }}>
            <div>
              <span style={{ fontSize: '3rem' }}>🔍</span>
              <h2 style={{ marginTop: '1rem' }}>Select an Analysis</h2>
              <p style={{ color: 'var(--text-muted)' }}>Choose one of your applications or use the Instant Scan to see results.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResumeAnalyzer;
