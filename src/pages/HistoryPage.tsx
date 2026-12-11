import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ROUTES } from "../app/routes";
import StatusBadge from "../components/StatusBadge";
import Button from "../components/Button";
import {
  getApiErrorMessage,
  getSubmissionHistory,
} from "../services/studentsApi";
import type { HistoryRecord } from "../types/student";

export default function HistoryPage() {
  const [records, setRecords] = useState<HistoryRecord[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [course, setCourse] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [source, setSource] = useState<"api" | "demo">("api");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const response = await getSubmissionHistory();
        if (!active) return;
        setRecords(response.records);
        setSource(response.source);
        setError("");
      } catch (requestError) {
        if (active) setError(getApiErrorMessage(requestError));
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  const courses = useMemo(
    () => Array.from(new Set(records.map((record) => record.course))).sort(),
    [records],
  );
  const filteredRecords = useMemo(
    () =>
      records.filter((record) => {
        const query = search.trim().toLowerCase();
        const matchesText =
          !query ||
          record.studentName.toLowerCase().includes(query) ||
          record.course.toLowerCase().includes(query);
        const matchesStatus =
          status === "All" ||
          (status === "Eligible" ? record.eligible : !record.eligible);
        const matchesCourse = course === "All" || record.course === course;
        return matchesText && matchesStatus && matchesCourse;
      }),
    [records, search, status, course],
  );

  return (
    <div className="history-page">
      <header className="page-header">
        <div>
          <p className="eyebrow">ASSESSMENT RECORDS</p>
          <h1>Submission History</h1>
        </div>
        <Link className="primary" to={ROUTES.assessment}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            height="24px"
            width="24px"
            fill="#fff"
          >
            <path d="M11.5,12.5H6v-1h5.5V6h1v5.5H18v1H12.5V18h-1V12.5Z" />
          </svg>
          New Assessment
        </Link>
      </header>
      {source === "demo" && (
        <div className="demo-notice">
          Demo mode — showing submissions saved in this browser.
        </div>
      )}
      {error && (
        <div className="api-error history-error" role="alert">
          {error}
          <Button
            type="button"
            variant="secondary"
            onClick={() => {
              setLoading(true);
              setReloadKey((key) => key + 1);
            }}
          >
            Retry
          </Button>
        </div>
      )}
      <section className="history-card">
        <div className="history-toolbar">
          <div className="search-box">
            <span aria-hidden="true">⌕</span>
            <input
              aria-label="Search submissions"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search name or course"
            />
          </div>
          <select
            aria-label="Filter by eligibility status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option>All</option>
            <option>Eligible</option>
            <option>Not Eligible</option>
          </select>
          <select
            aria-label="Filter by course"
            value={course}
            onChange={(event) => setCourse(event.target.value)}
          >
            <option>All</option>
            {courses.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Applied Course</th>
                <th>Eligibility Status</th>
                <th>Submission Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={4} className="empty-state">
                    Loading submissions...
                  </td>
                </tr>
              ) : filteredRecords.length ? (
                filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <div className="student-cell">
                        <div className="student-avatar">
                          {record.studentName.slice(0, 1).toUpperCase()}
                        </div>
                        <strong>{record.studentName}</strong>
                      </div>
                    </td>
                    <td>{record.course}</td>
                    <td>
                      <StatusBadge eligible={record.eligible} />
                    </td>
                    <td>{formatDate(record.submittedAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="empty-state">
                    <div className="empty-icon">◷</div>
                    <strong>
                      {error
                        ? "Unable to load submissions"
                        : "No submissions found"}
                    </strong>
                    <p>
                      {error
                        ? "Check the API connection and retry."
                        : "Try adjusting your search or filters."}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="table-footer">
          <span>
            Showing {filteredRecords.length} submission
            {filteredRecords.length === 1 ? "" : "s"}
          </span>
        </div>
      </section>
    </div>
  );
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
}
