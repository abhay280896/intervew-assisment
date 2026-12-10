import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ROUTES } from "./app/routes";
import "./App.css";
import { PortalLayout } from "./components/PortalLayout";
import {
  RequireAuthentication,
  RequireResult,
} from "./components/ProtectedRoutes";
import { ScrollToTop } from "./components/ScrollToTop";
import { PortalProvider } from "./context/PortalProvider";

const AuthPage = lazy(() =>
  import("./pages/AuthPage").then((module) => ({ default: module.AuthPage })),
);
const HistoryPage = lazy(() =>
  import("./pages/HistoryPage").then((module) => ({
    default: module.HistoryPage,
  })),
);
const NotFoundPage = lazy(() =>
  import("./pages/NotFoundPage").then((module) => ({
    default: module.NotFoundPage,
  })),
);
const ResultPage = lazy(() =>
  import("./pages/ResultPage").then((module) => ({
    default: module.ResultPage,
  })),
);
const StudentAssessmentPage = lazy(() =>
  import("./features/assessment/StudentAssessmentPage").then((module) => ({
    default: module.StudentAssessmentPage,
  })),
);

function App() {
  return (
    <BrowserRouter>
      <PortalProvider>
        <ScrollToTop />
        <Suspense
          fallback={
            <div className="route-loading" role="status">
              Loading page...
            </div>
          }
        >
          <Routes>
            <Route path={ROUTES.signIn} element={<AuthPage mode="login" />} />
            <Route
              path={ROUTES.register}
              element={<AuthPage mode="register" />}
            />
            <Route element={<RequireAuthentication />}>
              <Route element={<PortalLayout />}>
                <Route
                  path={ROUTES.assessment}
                  element={<StudentAssessmentPage />}
                />
                <Route element={<RequireResult />}>
                  <Route path={ROUTES.result} element={<ResultPage />} />
                </Route>
                <Route path={ROUTES.history} element={<HistoryPage />} />
              </Route>
            </Route>
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </PortalProvider>
    </BrowserRouter>
  );
}

export default App;
