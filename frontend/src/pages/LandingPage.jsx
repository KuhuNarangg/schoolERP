import React, { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const LandingPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'Student' });
  const [error, setError] = useState('');
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
    
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    try {
      const res = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      login(data.user, data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSetup = async () => {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    try {
      await fetch(`${API_URL}/api/auth/setup`, { method: 'POST' });
      alert('Test accounts seeded! Use the credentials below.');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      {/* Left Split - Branding */}
      <div style={{ 
        flex: 1, 
        background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)', 
        display: 'flex', 
        flexDirection: 'column',
        justifyContent: 'center', 
        alignItems: 'center',
        padding: '4rem',
        color: 'white',
        borderRight: '1px solid var(--border-color)'
      }}>
        <div style={{ maxWidth: '500px' }}>
          <h1 style={{ fontSize: '4rem', marginBottom: '1.5rem', background: 'linear-gradient(to right, #3b82f6, #8b5cf6)', WebkitBackgroundClip: 'text', color: 'transparent', lineHeight: 1.1 }}>
            Next-Gen School ERP
          </h1>
          <p style={{ fontSize: '1.25rem', color: '#94a3b8', marginBottom: '3rem', lineHeight: 1.8 }}>
            An all-in-one platform connecting teachers, students, and administrators. Manage attendance, track grades, and streamline operations in one beautiful dashboard.
          </p>
          
          <div className="glass-panel" style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.03)' }}>
            <h3 style={{ marginBottom: '1rem', color: '#e2e8f0' }}>🧪 Test Credentials</h3>
            <p style={{ fontSize: '0.9rem', color: '#94a3b8', marginBottom: '1rem' }}>Click "Seed Database" below if these don't work yet.</p>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#cbd5e1' }}>
              <li><strong>Admin:</strong> admin@school.com</li>
              <li><strong>Teacher:</strong> teacher@school.com</li>
              <li><strong>Student:</strong> student@school.com</li>
            </ul>
            <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <strong>Password for all:</strong> <span style={{ color: '#3b82f6' }}>password123</span>
            </div>
          </div>
          <button onClick={handleSetup} style={{ marginTop: '1.5rem', background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', color: '#94a3b8', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem' }}>
            Seed Database
          </button>
        </div>
      </div>

      {/* Right Split - Auth Form */}
      <div style={{ 
        flex: 1, 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center',
        background: '#020617',
        padding: '2rem'
      }}>
        <div className="glass-panel hover-lift" style={{ width: '100%', maxWidth: '450px', padding: '3rem' }}>
          
          {/* Tabs */}
          <div style={{ display: 'flex', marginBottom: '2rem', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
            <button 
              onClick={() => setIsLogin(true)} 
              style={{ flex: 1, padding: '1rem', background: 'transparent', border: 'none', color: isLogin ? 'var(--accent-primary)' : '#64748b', borderBottom: isLogin ? '2px solid var(--accent-primary)' : 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}
            >
              Login
            </button>
            <button 
              onClick={() => setIsLogin(false)} 
              style={{ flex: 1, padding: '1rem', background: 'transparent', border: 'none', color: !isLogin ? 'var(--accent-primary)' : '#64748b', borderBottom: !isLogin ? '2px solid var(--accent-primary)' : 'none', cursor: 'pointer', fontWeight: 'bold', fontSize: '1.1rem' }}
            >
              Sign Up
            </button>
          </div>

          {error && <div style={{ color: '#ef4444', marginBottom: '1.5rem', textAlign: 'center', background: 'rgba(239, 68, 68, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>{error}</div>}

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {!isLogin && (
              <>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>Full Name</label>
                  <input 
                    type="text" 
                    value={formData.name} 
                    onChange={e => setFormData({...formData, name: e.target.value})} 
                    required
                    style={{ width: '100%', padding: '0.875rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>I am a...</label>
                  <select 
                    value={formData.role} 
                    onChange={e => setFormData({...formData, role: e.target.value})}
                    style={{ width: '100%', padding: '0.875rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
                  >
                    <option value="Student">Student</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Parent">Parent</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>
              </>
            )}

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>Email Address</label>
              <input 
                type="email" 
                value={formData.email} 
                onChange={e => setFormData({...formData, email: e.target.value})} 
                required
                style={{ width: '100%', padding: '0.875rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
              />
            </div>
            
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: '#94a3b8', fontSize: '0.9rem' }}>Password</label>
              <input 
                type="password" 
                value={formData.password} 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                required
                style={{ width: '100%', padding: '0.875rem', borderRadius: '8px', border: '1px solid var(--border-color)', background: 'rgba(0,0,0,0.3)', color: 'white' }}
              />
            </div>

            <button type="submit" style={{ marginTop: '1rem', padding: '1rem', borderRadius: '8px', border: 'none', background: 'var(--accent-primary)', color: 'white', fontWeight: 'bold', fontSize: '1.1rem', cursor: 'pointer', transition: 'background 0.2s' }}>
              {isLogin ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
