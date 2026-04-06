import { useEffect, useState } from 'react';

export default function StudentDashboard({ user, authHeaders }) {
  const [subject, setSubject] = useState('');
  const [availability, setAvailability] = useState('');
  const [tutors, setTutors] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [booking, setBooking] = useState({ tutorId: '', date: '', time: '', subject: '' });
  const [feedback, setFeedback] = useState({ tutorId: '', rating: 5, comment: '' });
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

  const searchTutors = async (event) => {
    event.preventDefault();
    setMessage('');

    const query = new URLSearchParams();
    if (subject) query.append('subject', subject);
    if (availability) query.append('availability', availability);

    try {
      const response = await fetch(`/api/tutors?${query.toString()}`);
      const data = await response.json();
      setTutors(data);
      if (!data.length) {
        setMessage('No tutors matched your search. Try a different subject or availability.');
      }
    } catch (err) {
      console.error(err);
      setMessage('Could not load tutors.');
    }
  };

  const handleBook = async (event) => {
    event.preventDefault();
    setMessage('');

    try {
      const response = await fetch('/api/sessions/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify(booking),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || 'Booking failed.');
        return;
      }
      setMessage('Session booked successfully!');
      setBooking({ tutorId: '', date: '', time: '', subject: '' });
      fetchSessions();
    } catch (err) {
      console.error(err);
      setMessage('Booking failed.');
    }
  };

  const handleFeedback = async (event, feedbackData) => {
    if (event && event.preventDefault) {
      event.preventDefault();
    }
    setMessage('');
    const payload = feedbackData || feedback;

    if (!payload.tutorId) {
      setMessage('Please select a tutor before sending feedback.');
      return;
    }

    try {
      const response = await fetch(`/api/tutors/${payload.tutorId}/feedback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...authHeaders(),
        },
        body: JSON.stringify({ rating: payload.rating, comment: payload.comment }),
      });
      const data = await response.json();
      if (!response.ok) {
        setMessage(data.message || 'Feedback failed.');
        return;
      }
      setMessage('Feedback submitted. Thank you!');
      setFeedback({ ...feedback, comment: '' });
    } catch (err) {
      console.error(err);
      setMessage('Feedback failed.');
    }
  };

  if (!user) {
    return <div className="alert">Please login to access the student dashboard.</div>;
  }
  if (user.role !== 'student') {
    return <div className="alert">You must be a student to use the student dashboard.</div>;
  }

  return (
    <div className="grid grid-2">
      <div className="card">
        <h2>Search Volunteer Tutors</h2>
        <form onSubmit={searchTutors} className="form-row">
          <div>
            <label htmlFor="subject">Subject</label>
            <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Math, English, Science" />
          </div>
          <div>
            <label htmlFor="availability">Availability</label>
            <input id="availability" value={availability} onChange={(e) => setAvailability(e.target.value)} placeholder="Morning, Afternoon, Evening" />
          </div>
          <input type="submit" className="btn" value="Search Tutors" />
        </form>
        {message && <div className="alert">{message}</div>}
        <div className="tutor-list">
          {tutors.map((tutor) => (
            <div className="tutor-card" key={tutor._id}>
              <h3>{tutor.name}</h3>
              <p>{tutor.email}</p>
              <div className="small-tag">Subjects: {tutor.subjects.join(', ') || 'None'}</div>
              <div className="small-tag">Availability: {tutor.availability.join(', ') || 'None'}</div>
              <div className="small-tag">Rating: {tutor.rating.toFixed(1)}</div>
              <button className="btn" onClick={() => setBooking({ ...booking, tutorId: tutor._id, subject: tutor.subjects[0] || '' })}>
                Select tutor
              </button>
              <form
                onSubmit={(e) => {
                  const selectedFeedback = {
                    tutorId: tutor._id,
                    rating: feedback.tutorId === tutor._id ? feedback.rating : 5,
                    comment: feedback.tutorId === tutor._id ? feedback.comment : '',
                  };
                  handleFeedback(e, selectedFeedback);
                }}
                className="form-row"
                style={{ marginTop: '1rem' }}
              >
                <label htmlFor={`feedback-comment-${tutor._id}`}>Feedback</label>
                <textarea
                  id={`feedback-comment-${tutor._id}`}
                  value={feedback.tutorId === tutor._id ? feedback.comment : ''}
                  onChange={(e) => setFeedback({ tutorId: tutor._id, rating: feedback.tutorId === tutor._id ? feedback.rating : 5, comment: e.target.value })}
                  placeholder="Write a short review"
                />
                <label htmlFor={`feedback-rating-${tutor._id}`}>Rating</label>
                <select
                  id={`feedback-rating-${tutor._id}`}
                  value={feedback.tutorId === tutor._id ? feedback.rating : 5}
                  onChange={(e) => setFeedback({ tutorId: tutor._id, rating: Number(e.target.value), comment: feedback.tutorId === tutor._id ? feedback.comment : '' })}
                >
                  {[5, 4, 3, 2, 1].map((score) => (
                    <option value={score} key={score}>{score} stars</option>
                  ))}
                </select>
                <button type="submit" className="btn" style={{ width: '100%' }}>
                  Send feedback
                </button>
              </form>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Book a session</h2>
        <form onSubmit={handleBook} className="form-row">
          <div>
            <label htmlFor="tutorId">Tutor ID</label>
            <input id="tutorId" value={booking.tutorId} onChange={(e) => setBooking({ ...booking, tutorId: e.target.value })} placeholder="Select a tutor or paste ID" />
          </div>
          <div>
            <label htmlFor="subject-book">Subject</label>
            <input id="subject-book" value={booking.subject} onChange={(e) => setBooking({ ...booking, subject: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="date">Date</label>
            <input id="date" type="date" value={booking.date} onChange={(e) => setBooking({ ...booking, date: e.target.value })} required />
          </div>
          <div>
            <label htmlFor="time">Time</label>
            <input id="time" type="time" value={booking.time} onChange={(e) => setBooking({ ...booking, time: e.target.value })} required />
          </div>
          <input type="submit" className="btn" value="Book session" />
        </form>
      </div>

      <div className="card" style={{ gridColumn: '1 / -1' }}>
        <h2>Your sessions</h2>
        {sessions.length ? (
          <div className="sessions-list">
            {sessions.map((session) => (
              <div className="session-card" key={session._id}>
                <h3>{session.subject}</h3>
                <p>With tutor: {session.tutor.name}</p>
                <p>{session.date} at {session.time}</p>
                <span className="status-pill">{session.status}</span>
              </div>
            ))}
          </div>
        ) : (
          <p>No sessions found yet. Book your first tutor meeting.</p>
        )}
      </div>
    </div>
  );
}
