import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CpuIcon } from '../components/Icons';
import './Auth.css';

const Home = () => {
  const { user, loading } = useAuth();

  if (loading) return null;
  if (user) return <Navigate to="/dashboard" replace />;

  return (
    <div className="auth-page fade-in" style={{ padding: '4rem 2rem', display: 'block' }}>
      
      {/* Hero Container */}
      <div className="auth-card" style={{ maxWidth: '1200px', margin: '0 auto', padding: '5rem 3rem', background: 'transparent', boxShadow: 'none', border: 'none', backdropFilter: 'none' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '6rem' }}>
          <h1 className="auth-title" style={{ fontSize: '5rem', marginBottom: '1.5rem', lineHeight: '1.1' }}>
            Next-Gen Tech Hiring.
          </h1>
          <p className="auth-subtitle" style={{ fontSize: '1.25rem', maxWidth: '700px', margin: '0 auto 3.5rem auto', lineHeight: '1.7' }}>
            GrenHirex fuses deep algorithmic evaluations with cutting-edge conversational AI to systematically bridge the gap between brilliant candidates and top-tier employers.
          </p>

          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary" style={{ padding: '1.25rem 3.5rem', fontSize: '1.1rem', borderRadius: '1rem' }}>
              Access Portal
            </Link>
            <Link to="/signup" className="btn btn-outline" style={{ padding: '1.25rem 3.5rem', fontSize: '1.1rem', borderRadius: '1rem', background: 'rgba(255,255,255,0.05)' }}>
              Create Seeking Profile
            </Link>
          </div>
        </div>

        {/* 
          Interactive Bento Box Grid Layout
          Provides a deeply nested, staggered layout instead of "boring lines".
        */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '2.5rem', color: 'var(--text-main)', fontWeight: 800, letterSpacing: '-0.025em' }}>Explore the Engine Core</h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem', maxWidth: '100%', margin: '0 auto' }}>
          
          {/* Main AI Feature - Spans 8 cols */}
          <div className="landing-card" style={{ gridColumn: 'span 8', background: 'radial-gradient(circle at top left, rgba(79, 70, 229, 0.15), transparent 60%), rgba(255,255,255,0.02)' }}>
            <span className="landing-icon">🤖</span>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 800 }}>Immersive AI NLP Interviews</h3>
            <p style={{ fontSize: '1.05rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Powered by a deeply integrated Python FastAPI microservice, our AI engine holds real-time, interactive technical mock interviews. Experience dynamic follow-up questions tailored instantly to your experience level, coupled with immediate sentiment analysis and confidence scoring to ensure you are ready for the hardest FAANG panels.
            </p>
          </div>

          {/* ATS Scoring Component - Spans 4 cols */}
          <div className="landing-card" style={{ gridColumn: 'span 4' }}>
            <span className="landing-icon"><CpuIcon size={46} /></span>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 800 }}>Mathematical ATS Match</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Bypass black-box AI bias. Our Application Tracking System safely processes your PDF upload locally and relies on strict Java-based algorithmic Set Intersection math to generate your exact job-compatibility percentage transparently.
            </p>
          </div>
          
          {/* Employer Panel - Spans 4 cols */}
          <div className="landing-card" style={{ gridColumn: 'span 4' }}>
            <span className="landing-icon">🏛️</span>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 800 }}>Commanding Employer Hub</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Log in as an EMPLOYER to instantly deploy active job listings. Filter through heavily parsed applicant data, review extracted candidate skill matrices, and analyze exact AI interview performance metrics natively.
            </p>
          </div>

          {/* Global Roles - Spans 4 cols */}
          <div className="landing-card" style={{ gridColumn: 'span 4' }}>
            <span className="landing-icon">🔐</span>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 800 }}>Strict Role-Based Security</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Your data is completely compartmentalized via specialized Spring Boot JWT Authentication filters. Employers cannot access seeker private files, and job seekers operate within heavily restricted sandbox layers.
            </p>
          </div>

          {/* Connect / Mentorship - Spans 4 cols */}
          <div className="landing-card" style={{ gridColumn: 'span 4' }}>
            <span className="landing-icon">🤝</span>
            <h3 style={{ fontSize: '1.35rem', color: 'var(--text-main)', marginBottom: '1rem', fontWeight: 800 }}>Leadership Mentorship</h3>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-muted)', lineHeight: '1.6' }}>
              Access our dedicated internal mentorship routes designed for continuous scaling. Connect directly with senior candidates and executives seeking to cultivate upcoming engineering talent in the industry.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Home;
