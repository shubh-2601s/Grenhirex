import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import './Common.css';

const Messages = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const targetUserId = searchParams.get('userId');

  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [activeChat, setActiveChat] = useState(null);
  const [showSearch, setShowSearch] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      setConversations(res.data);
      
      // If there's a targetUserId from URL, select it
      if (targetUserId) {
        const existing = res.data.find(c => c.otherUserId === parseInt(targetUserId));
        if (existing) {
          handleContactSelect({ id: existing.otherUserId, name: existing.otherUserName });
        } else {
          // Fetch user details and initiate new chat
          const userRes = await api.get('/users'); // fallback or direct user fetch if available
          const foundUser = userRes.data.find(u => u.id === parseInt(targetUserId));
          if (foundUser) initiateNewChat(foundUser);
        }
      } else if (res.data.length > 0 && !activeChat) {
        handleContactSelect({ id: res.data[0].otherUserId, name: res.data[0].otherUserName });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleContactSelect = async (contact) => {
    setActiveChat(contact);
    try {
      const res = await api.get(`/messages/${contact.id}`);
      setMessages(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleShowSearch = async () => {
    setShowSearch(!showSearch);
    if (!showSearch && allUsers.length === 0) {
      try {
        const res = await api.get('/users');
        setAllUsers(res.data.filter(u => u.id !== user.id));
      } catch (err) {
        console.error(err);
      }
    }
  };

  const initiateNewChat = (selectedUser) => {
    if (!conversations.find(c => c.otherUser.id === selectedUser.id)) {
      setConversations([{ otherUser: selectedUser, lastMessage: null }, ...conversations]);
    }
    setActiveChat(selectedUser);
    setMessages([]);
    setShowSearch(false);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeChat) return;

    try {
      const res = await api.post('/messages', {
        receiverId: activeChat.id,
        content: newMessage
      });
      setMessages([...messages, res.data]);
      setNewMessage('');
      
      // Refresh conversations to update last message
      fetchConversations();
    } catch (err) {
      alert('Failed to send message');
    }
  };

  if (loading) return <div className="loading-spinner">Catching them all...</div>;

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 120px)' }}>
      <header className="page-header">
        <h1 className="page-title">Trainer Messaging</h1>
        <p className="page-subtitle">Direct communication between candidates and recruiters.</p>
      </header>

      <div className="section-card glass" style={{ height: '100%', padding: 0, display: 'flex', overflow: 'hidden', border: '1px solid var(--border)' }}>
        {/* Conversations Sidebar */}
        <div style={{ width: '320px', borderRight: '1px solid var(--border)', display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.1)' }}>
          <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)' }}>
            <span style={{ fontWeight: 800, letterSpacing: '0.05em', color: 'var(--secondary)' }}>CHAT LOGS</span>
            <button 
              onClick={handleShowSearch} 
              className="badge" 
              style={{ cursor: 'pointer', border: '1px solid var(--primary)', background: 'transparent', color: 'var(--primary)', padding: '4px 8px' }}
            >
              + NEW
            </button>
          </div>

          {showSearch && (
            <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.05)', borderBottom: '1px solid var(--border)' }}>
              <select
                onChange={(e) => {
                  const u = allUsers.find(x => x.id === parseInt(e.target.value));
                  if (u) initiateNewChat(u);
                }}
                defaultValue=""
                style={{ width: '100%', padding: '0.6rem', borderRadius: '0.75rem', background: 'var(--bg-main)', color: 'var(--text-main)', border: '1px solid var(--primary)', outline: 'none' }}
              >
                <option value="" disabled>Search Trainers/Recruiters...</option>
                {allUsers.map(u => (
                  <option key={u.id} value={u.id}>{u.name} ({u.role || 'Trainer'})</option>
                ))}
              </select>
            </div>
          )}

          <div style={{ flex: 1, overflowY: 'auto' }}>
            {conversations.length > 0 ? conversations.map(c => (
              <div
                key={c.otherUserId}
                className={`nav-item ${activeChat?.id === c.otherUserId ? 'active' : ''}`}
                style={{ 
                  cursor: 'pointer', 
                  margin: '0.75rem', 
                  padding: '1rem',
                  borderRadius: '1rem',
                  transition: 'all 0.3s ease',
                  border: activeChat?.id === c.otherUserId ? '1px solid var(--primary)' : '1px solid transparent',
                  background: activeChat?.id === c.otherUserId ? 'rgba(239, 68, 68, 0.1)' : 'transparent'
                }}
                onClick={() => handleContactSelect({ id: c.otherUserId, name: c.otherUserName })}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '44px', 
                    height: '44px', 
                    borderRadius: '50%', 
                    background: 'linear-gradient(135deg, var(--primary), var(--accent))', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontWeight: 900, 
                    fontSize: '1rem',
                    boxShadow: '0 0 10px rgba(239, 68, 68, 0.4)'
                  }}>
                    {c.otherUserName?.[0]}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-main)' }}>{c.otherUserName}</div>
                    <div style={{ 
                      fontSize: '0.75rem', 
                      color: 'var(--text-muted)', 
                      whiteSpace: 'nowrap', 
                      overflow: 'hidden', 
                      textOverflow: 'ellipsis',
                      marginTop: '2px'
                    }}>
                      {c.lastMessageContent || 'No messages yet'}
                    </div>
                  </div>
                  {c.lastMessageTimestamp && (
                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                      {new Date(c.lastMessageTimestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              </div>
            )) : <p style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No active conversations.<br/>Select a trainer to begin!</p>}
          </div>
        </div>

        {/* Chat Area */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'rgba(0,0,0,0.05)' }}>
          {activeChat ? (
            <>
              <div style={{ 
                padding: '1.25rem 2rem', 
                borderBottom: '1px solid var(--border)', 
                background: 'rgba(255,255,255,0.02)',
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'space-between'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ 
                    width: '40px', 
                    height: '40px', 
                    borderRadius: '50%', 
                    background: 'var(--accent)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    fontWeight: 800,
                    boxShadow: '0 0 15px rgba(6, 182, 212, 0.3)'
                  }}>
                    {activeChat.name?.[0]}
                  </div>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>{activeChat.name}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--accent)', fontWeight: 600 }}>ONLINE</div>
                  </div>
                </div>
                <div className="badge badge-outline" style={{ fontSize: '0.7rem' }}>ENCRYPTED</div>
              </div>

              <div style={{ 
                flex: 1, 
                padding: '2rem', 
                overflowY: 'auto', 
                display: 'flex', 
                flexDirection: 'column', 
                gap: '1.25rem',
                backgroundImage: 'radial-gradient(circle at center, rgba(239, 68, 68, 0.02) 0%, transparent 70%)'
              }}>
                {messages.length > 0 ? messages.map(m => {
                  const isMine = m.sender?.id === user.id;
                  return (
                    <div key={m.id} style={{
                      alignSelf: isMine ? 'flex-end' : 'flex-start',
                      background: isMine ? 'linear-gradient(135deg, var(--primary), #b91c1c)' : 'var(--bg-sidebar)',
                      padding: '0.75rem 1.25rem',
                      borderRadius: isMine ? '1.5rem 1.5rem 0 1.5rem' : '1.5rem 1.5rem 1.5rem 0',
                      maxWidth: '65%',
                      border: isMine ? 'none' : '1px solid var(--border)',
                      boxShadow: isMine ? '0 4px 15px rgba(239, 68, 68, 0.3)' : 'var(--shadow-sm)',
                      position: 'relative',
                      animation: 'fadeIn 0.3s ease-out'
                    }}>
                      <div style={{ 
                        fontSize: '0.65rem', 
                        fontWeight: 800, 
                        marginBottom: '0.25rem', 
                        opacity: 0.8,
                        color: isMine ? '#fecaca' : 'var(--accent)',
                        letterSpacing: '0.05em',
                        textTransform: 'uppercase'
                      }}>
                        {isMine ? 'YOU' : m.sender?.name}
                      </div>
                      <p style={{ fontSize: '0.95rem', lineHeight: '1.5', color: isMine ? '#fff' : 'var(--text-main)' }}>{m.content}</p>
                      <p style={{ 
                        fontSize: '0.65rem', 
                        opacity: 0.6, 
                        marginTop: '0.5rem', 
                        textAlign: 'right',
                        color: isMine ? '#fecaca' : 'var(--text-muted)'
                      }}>
                        {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  );
                }) : (
                  <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)', opacity: 0.5 }}>
                    <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>💬</div>
                    <p>Start your journey with a message!</p>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              <form onSubmit={handleSend} style={{ 
                padding: '2rem', 
                borderTop: '1px solid var(--border)', 
                background: 'rgba(0,0,0,0.2)', 
                display: 'flex', 
                gap: '1rem',
                alignItems: 'center'
              }}>
                <input
                  value={newMessage}
                  onChange={e => setNewMessage(e.target.value)}
                  placeholder="Type your battle command..."
                  style={{ 
                    flex: 1, 
                    background: 'rgba(255,255,255,0.03)', 
                    border: '1px solid var(--border)',
                    borderRadius: '1.25rem',
                    padding: '1rem 1.5rem',
                    fontSize: '0.95rem'
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      handleSend(e);
                    }
                  }}
                />
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  style={{ 
                    padding: '1rem 2rem', 
                    borderRadius: '1.25rem',
                    fontWeight: 800,
                    boxShadow: 'var(--shadow-neon)'
                  }}
                >
                  SEND
                </button>
              </form>
            </>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'var(--text-muted)' }}>
              <div style={{ 
                width: '120px', 
                height: '120px', 
                borderRadius: '50%', 
                border: '2px dashed var(--border)', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                fontSize: '3rem',
                marginBottom: '2rem',
                opacity: 0.3
              }}>
                📧
              </div>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-main)', marginBottom: '0.5rem' }}>Your Communication Hub</h2>
              <p style={{ opacity: 0.6 }}>Select a trainer from the sidebar to view your messages.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Messages;
