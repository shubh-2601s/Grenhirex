import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Jobs from './pages/Jobs';
import Applications from './pages/Applications';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import AIInterview from './pages/AIInterview';
import EmployerPanel from './pages/EmployerPanel';
import Messages from './pages/Messages';

// --- Premium Laser Cursor Implementation (Zero Lag via DOM Ref) ---
const LaserCursor = () => {
  const dotRef = React.useRef(null);
  const trailRef = React.useRef(null);
  const position = React.useRef({ x: -100, y: -100 });

  React.useEffect(() => {
    let isHovering = false;
    const onMouseMove = (e) => {
      position.current.x = e.clientX;
      position.current.y = e.clientY;
      const target = e.target;
      if (
        window.getComputedStyle(target).cursor === 'pointer' ||
        target.closest('a') ||
        target.closest('button') ||
        target.closest('input') ||
        target.closest('.role-option') ||
        target.closest('.nav-item')
      ) {
         if(!isHovering && trailRef.current) {
            trailRef.current.classList.add('hovering');
            isHovering = true;
         }
      } else {
         if(isHovering && trailRef.current) {
            trailRef.current.classList.remove('hovering');
            isHovering = false;
         }
      }
    };
    
    let rafId;
    const animate = () => {
      if (dotRef.current && trailRef.current) {
        dotRef.current.style.transform = `translate(${position.current.x}px, ${position.current.y}px)`;
        trailRef.current.style.transform = `translate(${position.current.x}px, ${position.current.y}px)`;
      }
      rafId = requestAnimationFrame(animate);
    };
    
    rafId = requestAnimationFrame(animate);
    window.addEventListener('mousemove', onMouseMove);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <>
      <div ref={trailRef} className="laser-trail" />
      <div ref={dotRef} className="laser-dot" />
    </>
  );
};

const AppLayout = ({ children }) => (
  <div style={{ display: 'flex' }}>
    <Sidebar />
    <main style={{ flex: 1, marginLeft: '260px', padding: '2rem', minHeight: '100vh' }}>
      {children}
    </main>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <LaserCursor />
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />

          <Route path="/dashboard" element={
            <ProtectedRoute>
              <AppLayout><Dashboard /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/profile" element={
            <ProtectedRoute role="SEEKER">
              <AppLayout><Profile /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/jobs" element={
            <ProtectedRoute>
              <AppLayout><Jobs /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/applications" element={
            <ProtectedRoute role="SEEKER">
              <AppLayout><Applications /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/ats" element={
            <ProtectedRoute role="SEEKER">
              <AppLayout><ResumeAnalyzer /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/interview" element={
            <ProtectedRoute role="SEEKER">
              <AppLayout><AIInterview /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/employer" element={
            <ProtectedRoute role="EMPLOYER">
              <AppLayout><EmployerPanel /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/dashboard/messages" element={
            <ProtectedRoute>
              <AppLayout><Messages /></AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/" element={<Home />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
