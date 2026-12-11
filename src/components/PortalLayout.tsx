import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { ROUTES } from "../app/routes";
import { STORAGE_KEYS } from "../app/storageKeys";
import Button from "./Button";
import { signOut } from "../services/auth";

export default function PortalLayout() {
  const navigate = useNavigate();
  const email =
    sessionStorage.getItem(STORAGE_KEYS.signedInUser) || "Student account";

  const handleSignOut = () => {
    signOut();
    navigate(ROUTES.signIn, { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink to={ROUTES.assessment} className="brand">
          <div className="brand-mark">
            <span>CE</span>
          </div>
          <div>
            <strong>Course Eligibility</strong>
            <small>Student Portal</small>
          </div>
        </NavLink>
        <nav className="nav" aria-label="Main navigation">
          <NavLink
            to={ROUTES.assessment}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <span className="nav-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 48 48"
                height="24px"
                width="24px"
                fill="#405aab"
              >
                <path d="M10.77,40q-1.15,0-1.96-0.81T8,37.23V10.77Q8,9.62 8.81,8.81T10.77,8H28.63L27.1,9.54H10.77q-0.46,0-0.85,0.38T9.54,10.77V37.23q0,0.46 0.38,0.85t0.85,0.38H37.23q0.46,0 0.85-0.38t0.38-0.85V20.64L40,19.1V37.23q0,1.15-0.81,1.96T37.23,40H10.77ZM24,24Zm-4,4V22.77L38.25,4.52q0.22-0.22 0.5-0.3t0.6-0.08q0.28,0 0.56,0.09t0.51,0.31L43.27,7.3q0.28,0.26 0.4,0.57t0.12,0.64t-0.1,0.61T43.35,9.67L25.04,28H20ZM42.25,8.56L39.39,5.55l2.85,3.01ZM21.54,26.46H24.4l13.8-13.8l-1.42-1.45L35.22,9.73L21.54,23.39v3.07ZM36.79,11.21L35.22,9.73l1.57,1.48l1.42,1.45l-1.42-1.45Z" />
              </svg>
            </span>
            <span>Student Registration</span>
          </NavLink>
          <NavLink
            to={ROUTES.history}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <span className="nav-icon">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                height="24px"
                width="24px"
                fill="#405aab"
              >
                <path d="M11.96,20q-3.05,0-5.31-1.99T4.03,13H5.04q0.41,2.58 2.35,4.29T11.96,19q2.93,0 4.96-2.04q2.04-2.04 2.04-4.96q0-2.93-2.04-4.96T11.96,5Q10.41,5 9.04,5.66T6.63,7.46H9.12v1H4.96V4.31h1V6.7Q7.12,5.42 8.68,4.71T11.96,4q1.66,0 3.12,0.63t2.54,1.71t1.71,2.54T19.96,12t-0.63,3.12t-1.71,2.54t-2.54,1.71T11.96,20Zm3.2-4.15l-3.65-3.65V7h1v4.79l3.35,3.35l-0.71,0.71Z" />
              </svg>
            </span>
            <span>Submission History</span>
          </NavLink>
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">ST</div>
          <div className="sidebar-user">
            <strong>Student Account</strong>
            <small>{email}</small>
          </div>
          <Button
            type="button"
            variant="secondary"
            className="sign-out"
            onClick={handleSignOut}
            style={{ border: "none" }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              height="24px"
              width="24px"
              fill="#405aab"
            >
              <path d="M5,21q-0.83,0-1.41-0.59T3,19V5Q3,4.17 3.59,3.59T5,3h7V5H5V19h7v2H5Zm11-4l-1.38-1.45L17.18,13H9V11h8.18L14.63,8.45L16,7l5,5l-5,5Z" />
            </svg>
          </Button>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
