import { Routes, Route, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import HomePage from './pages/HomePage';
import LoginSignup from './pages/LoginSignup';
import StudentDashboard from './pages/StudentDashboard';
import TutorDashboard from './pages/TutorDashboard';

function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('tutorconnect_user');
    return stored ? JSON.parse(stored) : null;
  });

  useEffect(() => {
    if (!user) return;
    localStorage.setItem('tutorconnect_user', JSON.stringify(user));
  }, [user]);

  const handleLogout = () => {
    localStorage.removeItem('tutorconnect_token');
    localStorage.removeItem('tutorconnect_user');
    setUser(null);
    navigate('/login');
  };

  const authHeaders = () => {
    const token = localStorage.getItem('tutorconnect_token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">TutorConnect</div>
        <nav className="nav-links">
          <NavLink to="/" end>Home</NavLink>
          {user ? (
            <>
              {user.role === 'student' ? <NavLink to="/student">Student</NavLink> : <NavLink to="/tutor">Tutor</NavLink>}
              <button className="btn logout" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <NavLink to="/login">Login / Signup</NavLink>
          )}
        </nav>
      </header>

      <main className="page-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginSignup setUser={setUser} />} />
          <Route path="/student" element={<StudentDashboard user={user} authHeaders={authHeaders} />} />
          <Route path="/tutor" element={<TutorDashboard user={user} authHeaders={authHeaders} />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
