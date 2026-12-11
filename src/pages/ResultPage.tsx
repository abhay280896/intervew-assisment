import { Link } from 'react-router-dom'
import { ROUTES } from '../app/routes'
import { usePortal } from '../context/usePortal'

export default function ResultPage() {
  const { result } = usePortal()
  if (!result) return null

  return (
    <div className="result-page">
      <header className="page-header">
        <div><p className="eyebrow">ASSESSMENT RESULT</p><h1>Eligibility Result</h1></div>
        <Link className="history-link" to={ROUTES.assessment}>← <span>Back to form</span></Link>
      </header>
      {result.source === 'demo' && <div className="demo-notice">Demo mode — showing a locally calculated result saved in this browser.</div>}
      <section className="result-card">
        <div className={`result-banner ${result.eligible ? 'eligible' : 'not-eligible'}`}>
          <div className="result-icon">{result.eligible ? '✓' : '!'}</div>
          <div><p>{result.eligible ? 'You are eligible' : 'Not eligible'}</p><h2>{result.eligible ? 'Admission Requirements Met' : 'Admission Requirements Not Met'}</h2></div>
        </div>
        <div className="student-summary">
          <div><span>Student Name</span><strong>{result.studentName}</strong></div>
          <div><span>Applied Course</span><strong>{result.course}</strong></div>
          <div><span>Status</span><strong className={result.eligible ? 'status-eligible' : 'status-rejected'}>{result.eligible ? 'Eligible' : 'Not Eligible'}</strong></div>
        </div>
        <div className="reason-box">
          <strong>Eligibility decision</strong>
          <p>{result.reason}</p>
          {typeof result.percentage === 'number' && <p className="percentage-line">Required-subject average: <b>{result.percentage.toFixed(2)}%</b></p>}
        </div>
        {!result.eligible && result.recommendations.length > 0 && (
          <div className="alternatives">
            <div className="alternatives-heading"><h3>Alternative Course Recommendations</h3><span>Up to 3 suitable options</span></div>
            <div className="course-list">
              {result.recommendations.slice(0, 3).map((course, index) => (
                <div className="recommended-course" key={course}>
                  <div className="course-number">{index + 1}</div><strong>{course}</strong>
                </div>
              ))}
            </div>
          </div>
        )}
        {!result.eligible && result.recommendations.length === 0 && (
          <div className="reason-box no-recommendations"><strong>No eligible alternatives found</strong><p>Review your marks and qualification details, or contact the admissions team for guidance.</p></div>
        )}
        <div className="result-actions">
          <Link className="secondary" to={ROUTES.assessment}>New Assessment</Link>
          <Link className="primary" to={ROUTES.history}>View Submission History</Link>
        </div>
      </section>
    </div>
  )
}
