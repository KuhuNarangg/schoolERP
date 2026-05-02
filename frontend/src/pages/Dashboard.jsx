import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Form states for Teacher
  const [gradeForm, setGradeForm] = useState({ studentId: '', subject: '', score: '' });
  const [attendanceForm, setAttendanceForm] = useState({ studentId: '', status: 'Present' });
  const [message, setMessage] = useState('');

  const fetchDashboardData = async () => {
    const token = localStorage.getItem('token');
    const headers = { 'Authorization': `Bearer ${token}` };
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    
    try {
      if (user.role === 'Admin') {
        const res = await fetch(`${API_URL}/api/admin/stats`, { headers });
        setData(await res.json());
      } else if (user.role === 'Teacher') {
        const res = await fetch(`${API_URL}/api/teacher/students`, { headers });
        setData(await res.json());
      } else if (user.role === 'Student') {
        const res = await fetch(`${API_URL}/api/student/info`, { headers });
        setData(await res.json());
      }
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchDashboardData();
  }, [user, navigate]);

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    try {
      const res = await fetch(`${API_URL}/api/teacher/grade`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(gradeForm)
      });
      const resData = await res.json();
      setMessage(resData.message || resData.error);
      setGradeForm({ studentId: '', subject: '', score: '' });
    } catch (err) {
      setMessage('Error submitting grade');
    }
  };

  const handleAttendanceSubmit = async (e) => {
    e.preventDefault();
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001';
    try {
      const res = await fetch(`${API_URL}/api/teacher/attendance`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify(attendanceForm)
      });
      const resData = await res.json();
      setMessage(resData.message || resData.error);
      setAttendanceForm({ studentId: '', status: 'Present' });
    } catch (err) {
      setMessage('Error marking attendance');
    }
  };

  if (!user || loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading...</div>;

  return (
    <div style={{ padding: '2rem', maxWidth: '1200px', margin: '0 auto' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <h2>Dashboard - <span style={{ color: 'var(--accent-primary)' }}>{user.role}</span></h2>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <span>Welcome, {user.name}</span>
          <button onClick={logout} style={{ padding: '0.5rem 1rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
        </div>
      </header>

      {message && (
        <div style={{ padding: '1rem', background: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', marginBottom: '1rem', borderRadius: '8px' }}>
          {message}
        </div>
      )}

      <div className="glass-panel" style={{ padding: '2rem' }}>
        {user.role === 'Admin' && data && (
          <div>
            <h3>System Statistics</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '1rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>Total Registered Users</h4>
                <p style={{ fontSize: '2rem', color: 'var(--accent-secondary)' }}>{data.totalUsers}</p>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>User List</h4>
                <ul style={{ listStyle: 'none', maxHeight: '200px', overflowY: 'auto' }}>
                  {data.users?.map(u => (
                    <li key={u._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                      {u.name} ({u.role}) - {u.email}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {user.role === 'Teacher' && data && (
          <div>
            <h3>Class Management</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2rem' }}>
              {/* Grade Form */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>Assign Grade</h4>
                <form onSubmit={handleGradeSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  <select 
                    value={gradeForm.studentId} 
                    onChange={e => setGradeForm({...gradeForm, studentId: e.target.value})}
                    required
                    style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }}
                  >
                    <option value="">Select Student...</option>
                    {data.students?.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                  <input 
                    type="text" 
                    placeholder="Subject (e.g. Math)" 
                    value={gradeForm.subject}
                    onChange={e => setGradeForm({...gradeForm, subject: e.target.value})}
                    required
                    style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }}
                  />
                  <input 
                    type="text" 
                    placeholder="Score (e.g. A+ or 95)" 
                    value={gradeForm.score}
                    onChange={e => setGradeForm({...gradeForm, score: e.target.value})}
                    required
                    style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }}
                  />
                  <button type="submit" style={{ padding: '0.5rem', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Submit Grade</button>
                </form>
              </div>

              {/* Attendance Form */}
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>Mark Attendance</h4>
                <form onSubmit={handleAttendanceSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1rem' }}>
                  <select 
                    value={attendanceForm.studentId} 
                    onChange={e => setAttendanceForm({...attendanceForm, studentId: e.target.value})}
                    required
                    style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }}
                  >
                    <option value="">Select Student...</option>
                    {data.students?.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                  </select>
                  <select 
                    value={attendanceForm.status} 
                    onChange={e => setAttendanceForm({...attendanceForm, status: e.target.value})}
                    style={{ padding: '0.5rem', borderRadius: '4px', background: 'var(--bg-dark)', color: 'white', border: '1px solid var(--border-color)' }}
                  >
                    <option value="Present">Present</option>
                    <option value="Absent">Absent</option>
                    <option value="Late">Late</option>
                  </select>
                  <button type="submit" style={{ padding: '0.5rem', background: 'var(--accent-primary)', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Mark Attendance</button>
                </form>
              </div>
            </div>
          </div>
        )}

        {user.role === 'Student' && data && (
          <div>
            <h3>My Academic Record</h3>
            <div style={{ marginTop: '1rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>Recent Grades</h4>
                {data.grades?.length === 0 ? (
                  <p style={{ color: 'var(--text-muted)' }}>No grades available yet.</p>
                ) : (
                  <ul style={{ listStyle: 'none' }}>
                    {data.grades?.map(g => (
                      <li key={g._id} style={{ padding: '0.5rem 0', borderBottom: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'space-between' }}>
                        <span>{g.subject}</span>
                        <span style={{ fontWeight: 'bold', color: 'var(--accent-primary)' }}>{g.score}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.5rem', borderRadius: '8px' }}>
                <h4>Attendance Overview</h4>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100px' }}>
                  <p style={{ fontSize: '3rem', color: 'var(--accent-secondary)', fontWeight: 'bold' }}>{data.attendance}</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
