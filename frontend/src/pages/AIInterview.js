import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { CpuIcon } from '../components/Icons';
import api from '../api/axios';
import '../pages/Common.css';

const AIInterview = () => {
  const [apps, setApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(-1);
  const [responses, setResponses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [history, setHistory] = useState([]);
  const [result, setResult] = useState(null);

  const [isFreeMode, setIsFreeMode] = useState(false);
  const [freeRole, setFreeRole] = useState('Software Engineer');
  const [freeLevel, setFreeLevel] = useState('Mid-level');
  
  useEffect(() => {
    fetchApplications();
    fetchHistory();
  }, []);

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/mine');
      setApps(res.data);
    } catch (err) {}
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/interviews/mine');
      setHistory(res.data);
    } catch (err) {}
  };

  const startInterview = async () => {
    setLoading(true);
    setResult(null);
    try {
      if (isFreeMode) {
        if (!freeRole.trim()) { alert("Enter a role title"); setLoading(false); return; }
        const res = await api.post('/interviews/start-free', { roleTitle: freeRole, experienceLevel: freeLevel });
        setQuestions(res.data.questions);
      } else {
        if (!selectedApp) { setLoading(false); return; }
        const res = await api.post('/interviews/start', { jobId: selectedApp.job.id });
        setQuestions(res.data.questions);
      }
      setCurrentIdx(0);
      setResponses([]);
    } catch (err) {
      alert('Failed to start interview: ' + (err.response?.data?.error || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const submitAnswer = async () => {
    if (!currentAnswer.trim()) return;
    setLoading(true);
    
    try {
      let resData;
      if (isFreeMode) {
        const res = await api.post('/interviews/submit-free', {
          question: questions[currentIdx],
          answer: currentAnswer
        });
        resData = res.data;
      } else {
        const res = await api.post('/interviews/submit', {
          jobId: selectedApp.job.id,
          question: questions[currentIdx],
          answer: currentAnswer
        });
        resData = res.data;
      }
      
      const newResponses = [...responses, resData];
      setResponses(newResponses);
      setCurrentAnswer('');

      if (currentIdx < questions.length - 1) {
        setCurrentIdx(currentIdx + 1);
      } else {
        // Interview finished
        calculateFinalResult(newResponses);
        setCurrentIdx(-2); // End state
        if (!isFreeMode) fetchHistory();
      }
    } catch (err) {
      alert('Failed to submit: ' + (err.response?.data?.error || 'Unknown error'));
    } finally {
      setLoading(false);
    }
  };

  const calculateFinalResult = (allResponses) => {
    if (!allResponses || allResponses.length === 0) {
      setResult({ score: 0, feedback: "No answers were submitted." });
      return;
    }
    const avgScore = allResponses.reduce((acc, curr) => acc + (curr.score || 0), 0) / allResponses.length;
    setResult({
      score: Math.round(avgScore),
      feedback: "You've completed the interview! Your performance was evaluated across all responses."
    });
  };

  return (
    <div className="fade-in">
      <header className="page-header" style={{ position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <h1 className="page-title">Professor's Mock Interview</h1>
          <p className="page-subtitle">"Let's see if your skills are super effective in the professional world!"</p>
        </div>
        <div style={{ position: 'absolute', right: '0', top: '-20px', opacity: 0.1, zIndex: 0 }}>
          <CpuIcon size={120} />
        </div>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 400px) 1fr', gap: '2rem' }}>
        {/* Sidebar: Configuration & History */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="section-card glass">
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1rem' }}>
              <button 
                onClick={() => setIsFreeMode(false)}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.875rem', borderColor: !isFreeMode ? 'var(--primary)' : 'var(--border)', color: !isFreeMode ? 'var(--primary)' : 'var(--text-muted)' }}
                disabled={currentIdx >= 0}
              >App-Specific</button>
              <button 
                onClick={() => setIsFreeMode(true)}
                className="btn btn-outline"
                style={{ flex: 1, padding: '0.5rem', fontSize: '0.875rem', borderColor: isFreeMode ? 'var(--primary)' : 'var(--border)', color: isFreeMode ? 'var(--primary)' : 'var(--text-muted)' }}
                disabled={currentIdx >= 0}
              >Free Practice</button>
            </div>
            
            {!isFreeMode ? (
              <>
                <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>Select Job to Practice</h3>
                <select 
                  style={{ width: '100%', marginBottom: '1rem' }}
                  value={selectedApp?.id || ''}
                  onChange={(e) => setSelectedApp(apps.find(a => a.id === parseInt(e.target.value)))}
                  disabled={currentIdx >= 0}
                >
                  <option value="">Choose an application...</option>
                  {apps.map(app => (
                    <option key={app.id} value={app.id}>{app.job.title}</option>
                  ))}
                </select>
              </>
            ) : (
              <>
                <h3 style={{ marginBottom: '1rem', fontSize: '0.875rem' }}>Practice Parameters</h3>
                <input 
                  placeholder="Role (e.g. Frontend Developer)"
                  style={{ width: '100%', marginBottom: '1rem' }}
                  value={freeRole}
                  onChange={e => setFreeRole(e.target.value)}
                  disabled={currentIdx >= 0}
                />
                <select 
                  style={{ width: '100%', marginBottom: '1rem' }}
                  value={freeLevel}
                  onChange={e => setFreeLevel(e.target.value)}
                  disabled={currentIdx >= 0}
                >
                  <option value="Entry-level">Entry-level</option>
                  <option value="Mid-level">Mid-level</option>
                  <option value="Senior-level">Senior-level</option>
                </select>
              </>
            )}

            <button 
              className="btn btn-primary" 
              style={{ width: '100%' }}
              onClick={startInterview}
              disabled={(!isFreeMode && !selectedApp) || (isFreeMode && !freeRole) || loading || currentIdx >= 0}
            >
              {loading ? 'Generating...' : 'Start New Interview'}
            </button>
          </div>

          <div className="section-card glass" style={{ flex: 1 }}>
            <h3 style={{ marginBottom: '1rem' }}>Past Performance</h3>
            <div style={{ maxHeight: '400px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {history.length > 0 ? history.map(item => (
                <div key={item.id} style={{ padding: '0.75rem', border: '1px solid var(--border)', borderRadius: '0.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.875rem', fontWeight: 600 }}>{item.job.title}</span>
                    <span className="badge badge-primary">{item.score}%</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{item.sentiment} | {item.confidence} Confidence</p>
                </div>
              )) : <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>No interview history yet.</p>}
            </div>
          </div>
        </div>

        {/* Main: Interview Chat */}
        <div className="section-card glass" style={{ display: 'flex', flexDirection: 'column', minHeight: '600px', padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', background: 'linear-gradient(90deg, rgba(99, 102, 241, 0.1), transparent)', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 10px #10b981' }}></div>
            <span style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--primary)', letterSpacing: '1px' }}>PROFESSOR'S LAB - EXPERT ANALYSIS</span>
          </div>

          <div style={{ flex: 1, padding: '1.5rem', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {currentIdx === -1 && !result && (
              <div style={{ textAlign: 'center', marginTop: '10%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div className="professor-avatar-container" style={{ position: 'relative', width: '200px', height: '200px', marginBottom: '2rem' }}>
                  <div style={{ position: 'absolute', inset: 0, background: 'var(--primary)', borderRadius: '50%', opacity: 0.1, animation: 'pulse 3s infinite' }}></div>
                  <img 
                    src="/professor.png" 
                    alt="Professor" 
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%', border: '4px solid var(--primary)', position: 'relative', zIndex: 1 }}
                  />
                  <div style={{ position: 'absolute', bottom: '10px', right: '10px', background: 'var(--bg-card)', padding: '8px', borderRadius: '50%', boxShadow: '0 4px 12px rgba(0,0,0,0.5)', zIndex: 2 }}>
                    <CpuIcon size={24} color="var(--primary)" />
                  </div>
                </div>
                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Welcome to the Lab!</h2>
                <p style={{ color: 'var(--text-muted)', maxWidth: '400px', lineHeight: '1.6' }}>
                  "Hello there! I'm here to help you test your career potential. Select a job or role, and let's begin your technical journey!"
                </p>
              </div>
            )}

            {currentIdx >= 0 && (
              <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'flex-start' }}>
                  <img 
                    src="/professor.png" 
                    alt="Professor" 
                    style={{ width: '60px', height: '60px', borderRadius: '50%', border: '2px solid var(--primary)', flexShrink: 0 }}
                  />
                  <div style={{ background: 'var(--bg-sidebar)', padding: '1.5rem', borderRadius: '0 1.5rem 1.5rem 1.5rem', maxWidth: '80%', border: '1px solid var(--border)', position: 'relative', boxShadow: '0 8px 32px rgba(0,0,0,0.2)' }}>
                    <p style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 800, marginBottom: '0.75rem', textTransform: 'uppercase' }}>Professor's Question</p>
                    <p style={{ fontSize: '1.1rem', lineHeight: '1.6', color: 'var(--text-main)' }}>{questions[currentIdx]}</p>
                  </div>
                </div>

                {responses.map((resp, i) => (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ alignSelf: 'flex-end', background: 'var(--primary)', padding: '1rem', borderRadius: '1rem 1rem 0 1rem', maxWidth: '80%', color: 'white' }}>
                      <p style={{ fontSize: '0.75rem', opacity: 0.8, fontWeight: 700, marginBottom: '0.5rem' }}>YOU</p>
                      <p style={{ fontSize: '0.925rem' }}>[Answer submitted]</p>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start', marginTop: '0.5rem' }}>
                      <img 
                        src="/professor.png" 
                        alt="Professor" 
                        style={{ width: '40px', height: '40px', borderRadius: '50%', border: '1px solid var(--secondary)', flexShrink: 0 }}
                      />
                      <div style={{ background: 'rgba(99, 102, 241, 0.05)', padding: '1rem', borderRadius: '0 1rem 1rem 1rem', maxWidth: '80%', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', gap: '1rem' }}>
                          <span style={{ fontSize: '0.75rem', color: 'var(--secondary)', fontWeight: 800, textTransform: 'uppercase' }}>Expert Feedback</span>
                          <span className="badge badge-success" style={{ height: 'fit-content' }}>{resp.score}%</span>
                        </div>
                        <p style={{ fontSize: '0.875rem', lineHeight: '1.5', color: 'var(--text-muted)' }}>{resp.feedback}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {result && (
              <div className="fade-in" style={{ textAlign: 'center', background: 'rgba(99, 102, 241, 0.1)', padding: '2rem', borderRadius: '1rem', border: '1px solid var(--primary)' }}>
                <span style={{ fontSize: '3rem' }}>🏆</span>
                <h2 style={{ marginTop: '1rem' }}>Interview Complete!</h2>
                <div style={{ fontSize: '4rem', fontWeight: 800, color: 'var(--primary)', margin: '1rem 0' }}>{result.score}%</div>
                <p style={{ color: 'var(--text-main)', maxWidth: '500px', margin: '0 auto' }}>{result.feedback}</p>
                <button className="btn btn-primary" style={{ marginTop: '2rem' }} onClick={() => {setResult(null); setCurrentIdx(-1);}}>Mock Another Role</button>
              </div>
            )}
          </div>

          {currentIdx >= 0 && (
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', background: 'rgba(255,255,255,0.02)' }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <textarea 
                  rows="2"
                  style={{ flex: 1, resize: 'none' }}
                  placeholder="Type your answer here..."
                  value={currentAnswer}
                  onChange={(e) => setCurrentAnswer(e.target.value)}
                  onKeyPress={(e) => { if(e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitAnswer(); }}}
                />
                <button 
                  className="btn btn-primary" 
                  style={{ height: 'fit-content', padding: '1rem' }}
                  onClick={submitAnswer}
                  disabled={loading || !currentAnswer.trim()}
                >
                  {loading ? 'Analyzing...' : 'Send'}
                </button>
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>Step {currentIdx + 1} of {questions.length}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInterview;
