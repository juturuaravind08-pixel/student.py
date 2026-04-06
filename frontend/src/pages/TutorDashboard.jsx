import { useEffect, useState } from 'react';

export default function TutorDashboard({ user, authHeaders }) {
  const [profile, setProfile] = useState(user);
  const [sessions, setSessions] = useState([]);
  const [availability, setAvailability] = useState(user?.availability?.join(', ') || '');
  const [subjects, setSubjects] = useState(user?.subjects?.join(', ') || '');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;
    fetchSessions();
  }, [user]);

  const fetchSessions = async () => {
    try {
      const response = await fetch('/api/sessions', { headers: { ...authHeaders() } });
      const data = await response.json();
      setSessions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({
          subjects: subjects.split(',').map((item) => item.trim()).filter(Boolean),
          availability: availability.split(',').map((item) => item.trim()).filter(Boolean),
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || 'Could not save profile.');
        return;
      }
      setProfile(data);
      setMessage('Profile updated successfully.');
    } catch (err) {
      console.error(err);
      setMessage('Could not save profile.');
    }
  };

  if (!user) {
    return <div className="alert">Please login to access the tutor dashboard.</div>;
  }
  if (user.role !== 'tutor') {
    return <div className="alert">You must be a tutor to use the tutor dashboard.</div>;
  }

  return (
    <div className="grid grid-2">
      <div className="profile-card card">
        <h2>Your profile</h2>
        <p><strong>Name:</strong> {profile.name}</p>
        <p><strong>Email:</strong> {profile.email}</p>
        <p><strong>Subjects:</strong> {profile.subjects?.join(', ') || 'Not set'}</p>
        <p><strong>Availability:</strong> {profile.availability?.join(', ') || 'Not set'}</p>
        <p><strong>Rating:</strong> {profile.rating?.toFixed(1) || '0.0'}</p>
        {profile.feedback?.length > 0 && (
          <div className="feedback">
            <h3>Recent feedback</h3>
            {profile.feedback.slice(-3).map((item, index) => (
              <div key={index} style={{ marginTop: '0.75rem' }}>
                <p>{item.comment}</p>
                <small>Rating: {item.rating}</small>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h2>Update subjects & availability</h2>
        {message && <div className="alert">{message}</div>}
        <form onSubmit={handleSave} className="form-row">
          <div>
            <label htmlFor="subjects">Subjects (comma separated)</label>
            <input id="subjects" value={subjects} onChange={(e) => setSubjects(e.target.value)} placeholder="Math, English, Science" />
          </div>
          <div>
            <label htmlFor="availability">Availability (comma separated)</label>
            <input id="availability" value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="Morning, Afternoon, Evening" />
          </div>
          <input type="submit" value="Save profile" className="btn" />
        </form>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h2>Upcoming sessions</h2>
        {sessions.length ? (
          <div className="sessions-list">
            {sessions.map((session) => (
              <div className="session-card" key={session._id}>
                <h3>{session.subject}</h3>
                <p>Student: {session.student.name}</p>
                <p>{session.date} at {session.time}</p>
                <span className="status-pill">{session.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <p>No sessions scheduled yet.</p>
        )}
      </div>
    </div>
  );
}
