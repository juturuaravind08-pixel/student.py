import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div className="hero">
      <div className="grid grid-2">
        <section>
          <h1>Online Volunteer Tutor Platform</h1>
          <p>
            TutorConnect helps students find volunteer tutors by subject and availability. Tutors can offer support, manage bookings, and receive feedback.
          </p>
          <div className="small-tag">Volunteer tutoring made simple</div>
          <ul style={{ marginTop: '1rem', gap: '0.75rem', display: 'grid' }}>
            <li>Student and tutor accounts</li>
            <li>Match by subject and schedule</li>
            <li>Book sessions in minutes</li>
            <li>Track ratings and feedback</li>
          </ul>
          <Link to="/login" className="btn" style={{ marginTop: '1rem', display: 'inline-block' }}>
            Start tutoring
          </Link>
        </section>
        <section>
          <div className="card">
            <h2 className="card-title">How it works</h2>
            <p>Students search for tutors by subject and available time slots. Tutors confirm sessions and share helpful learning feedback.</p>
            <div style={{ marginTop: '1rem' }}>
              <p className="small-tag">For students</p>
              <p>Find qualified volunteer tutors, book sessions, and manage your learning schedule.</p>
            </div>
            <div style={{ marginTop: '1rem' }}>
              <p className="small-tag">For tutors</p>
              <p>Create your profile, list subjects, set availability, and support learners.</p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
