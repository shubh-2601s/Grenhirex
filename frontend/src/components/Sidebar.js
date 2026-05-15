import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogoIcon, DashboardIcon, BriefcaseIcon, UserIcon, DocumentIcon, ChartIcon, CpuIcon, BuildingIcon, MailIcon, LogOutIcon } from './Icons';
import './Sidebar.css';

const Sidebar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) return null;

  return (
    <div className="sidebar-container">
      <div className="sidebar-logo">
        <span className="logo-icon"><LogoIcon size={32} /></span>
        <span className="logo-text">GrenHirex</span>
      </div>
      
      <div className="sidebar-links">
        <NavLink to="/dashboard" end className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon"><DashboardIcon size={20} /></span>
          <span className="nav-text">Dashboard</span>
        </NavLink>

        <NavLink to="/dashboard/jobs" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon"><BriefcaseIcon size={20} /></span>
          <span className="nav-text">Job Listings</span>
        </NavLink>

        {(user.role?.toUpperCase() === 'SEEKER' || user.role?.toUpperCase() === 'USER') && (
          <>
            <NavLink to="/dashboard/profile" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <span className="nav-icon"><UserIcon size={20} /></span>
              <span className="nav-text">Profile</span>
            </NavLink>
            <NavLink to="/dashboard/applications" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <span className="nav-icon"><DocumentIcon size={20} /></span>
              <span className="nav-text">Applications</span>
            </NavLink>
            <NavLink to="/dashboard/ats" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <span className="nav-icon"><ChartIcon size={20} /></span>
              <span className="nav-text">Resume Analyzer</span>
            </NavLink>
            <NavLink to="/dashboard/interview" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
              <span className="nav-icon"><CpuIcon size={20} /></span>
              <span className="nav-text">AI Interview</span>
            </NavLink>
          </>
        )}
        
        {(user.role?.toUpperCase() === 'EMPLOYER' || user.role?.toUpperCase() === 'ADMIN') && (
          <NavLink to="/dashboard/employer" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
            <span className="nav-icon"><BuildingIcon size={20} /></span>
            <span className="nav-text">Employer Panel</span>
          </NavLink>
        )}

        <NavLink to="/dashboard/messages" className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}>
          <span className="nav-icon"><MailIcon size={20} /></span>
          <span className="nav-text">Messages</span>
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="user-avatar">{user.name?.[0]}</div>
          <div className="user-details">
            <div className="user-name">{user.name}</div>
            <div className="user-role">{user.role}</div>
          </div>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          <span>Logout</span>
          <span><LogOutIcon size={18} /></span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
