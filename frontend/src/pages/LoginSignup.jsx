import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginSignup({ setUser }) {
  const [isLogin, setIsLogin] = useState(true);
  const [values, setValues] = useState({ name: '', email: '', password: '', role: 'student', subjects: '', availability: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (event) => {
    setValues({ ...values, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const url = isLogin ? '/api/auth/login' : '/api/auth/signup';
    const body = isLogin
      ? { email: values.email, password: values.password }
      : {
          name: values.name,
          email: values.email,
          password: values.password,
          role: values.role,
          subjects: values.subjects.split(',').map((subject) => subject.trim()).filter(Boolean),
          availability: values.availability.split(',').map((slot) => slot.trim()).filter(Boolean),
        };

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.message || 'Authentication failed.');
        return;
      }

      localStorage.setItem('tutorconnect_token', data.token);
      localStorage.setItem('tutorconnect_user', JSON.stringify(data.user));
      setUser(data.user);
      navigate(data.user.role === 'student' ? '/student' : '/tutor');
    } catch (err) {
      setError('Could not connect to server.');
    }
  };

  return (
    <div className="card" style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h2>{isLogin ? 'Login' : 'Create an account'}</h2>
      {error && <div className="alert">{error}</div>}
      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <>
            <div className="form-row">
              <label htmlFor="name">Name</label>
              <input id="name" name="name" value={values.name} onChange={handleChange} required />
            </div>
            <div className="form-row">
              <label htmlFor="role">Account type</label>
              <select id="role" name="role" value={values.role} onChange={handleChange}>
                <option value="student">Student</option>
                <option value="tutor">Tutor</option>
              </select>
            </div>
          </>
        )}
        <div className="form-row">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" name="email" value={values.email} onChange={handleChange} required />
        </div>
        <div className="form-row">
          <label htmlFor="password">Password</label>
          <input id="password" type="password" name="password" value={values.password} onChange={handleChange} required />
        </div>
        {!isLogin && (
          <>
            <div className="form-row">
              <label htmlFor="subjects">Subjects (comma separated)</label>
              <input id="subjects" name="subjects" value={values.subjects} onChange={handleChange} placeholder="Math, English, Science" />
            </div>
            <div className="form-row">
              <label htmlFor="availability">Availability (comma separated)</label>
              <input id="availability" name="availability" value={values.availability} onChange={handleChange} placeholder="Morning, Afternoon, Evening" />
            </div>
          </>
        )}
        <input type="submit" className="btn" value={isLogin ? 'Login' : 'Sign up'} />
      </form>
      <p style={{ marginTop: '1rem' }}>
        {isLogin ? 'New to TutorConnect?' : 'Already have an account?'}{' '}
        <button type="button" className="btn" style={{ background: '#64748b' }} onClick={() => setIsLogin(!isLogin)}>
          {isLogin ? 'Create account' : 'Login'}
        </button>
      </p>
    </div>
  );
}
