import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ROUTES } from "../app/routes";
import Button from "../components/Button";
import { signIn, registerAccount, getSignedInEmail } from "../services/auth";

type AuthFields = { name: string; email: string; password: string };

export default function AuthPage({ mode }: { mode: "login" | "register" }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);
  const notice = (location.state as { notice?: string } | null)?.notice;
  
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AuthFields>({
    defaultValues: { name: "", email: "", password: "" },
  });

  if (getSignedInEmail()) return <Navigate to={ROUTES.assessment} replace />;

  const submit = async (values: AuthFields) => {
    setFormError("");
    setBusy(true);
    try {
      if (mode === "register") {
        await registerAccount(values.name, values.email, values.password);
        reset({ name: "", email: "", password: "" });
        navigate(ROUTES.signIn, {
          replace: true,
          state: { notice: "Account created. Sign in to continue." },
        });
      } else {
        await signIn(values.email, values.password);
        navigate(ROUTES.assessment, { replace: true });
      }
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to continue. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  };

  const isRegister = mode === "register";
  return (
    <main className="auth-page">
      <div className="auth-decoration auth-decoration-one" />
      <div className="auth-decoration auth-decoration-two" />
      <section className="auth-card">
        <Link to={ROUTES.signIn} className="auth-brand">
          <div className="brand-mark">
            <span>CE</span>
          </div>
          <div>
            <strong>Course Eligibility</strong>
            <small>Student Portal</small>
          </div>
        </Link>
        <div className="auth-heading">
          <p className="eyebrow">
            {isRegister ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
          </p>
          <h1>{isRegister ? "Register" : "Sign in"}</h1>
          <p>
            {isRegister
              ? "Create an account to check your course eligibility."
              : "Sign in to continue to your eligibility assessment."}
          </p>
        </div>
        {notice && (
          <div className="auth-message" role="status">
            {notice}
          </div>
        )}
        <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
          {isRegister && (
            <label className={`field ${errors.name ? "has-error" : ""}`}>
              <span className="field-label">
                Full name<b>*</b>
              </span>
              <input
                autoComplete="name"
                placeholder="Enter your full name"
                {...register("name", {
                  required: "Enter your full name.",
                  minLength: {
                    value: 2,
                    message: "Name must contain at least 2 characters.",
                  },
                  pattern: {
                    value: /^[A-Za-z ]+$/,
                    message: "Use letters and spaces only.",
                  },
                })}
              />
              {errors.name && (
                <small className="error">{errors.name.message}</small>
              )}
            </label>
          )}
          <label className={`field ${errors.email ? "has-error" : ""}`}>
            <span className="field-label">
              Email address<b>*</b>
            </span>
            <input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register("email", {
                required: "Enter your email address.",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Enter a valid email address.",
                },
              })}
            />
            {errors.email && (
              <small className="error">{errors.email.message}</small>
            )}
          </label>
          <label className={`field ${errors.password ? "has-error" : ""}`}>
            <span className="field-label">
              Password<b>*</b>
            </span>
            <input
              type="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              placeholder="At least 8 characters"
              {...register("password", {
                required: "Enter your password.",
                minLength: {
                  value: 8,
                  message: "Password must be at least 8 characters.",
                },
              })}
            />
            {errors.password && (
              <small className="error">{errors.password.message}</small>
            )}
          </label>
          {formError && (
            <p className="auth-error" role="alert">
              {formError}
            </p>
          )}
          <Button type="submit" className="auth-submit" disabled={busy}>
            {busy
              ? "Please wait..."
              : isRegister
                ? "Create account"
                : "Sign in"}
          </Button>
        </form>
        <p className="auth-switch">
          {isRegister ? "Already have an account?" : "Don't have an account?"}{" "}
          <Link to={isRegister ? ROUTES.signIn : ROUTES.register}>
            {isRegister ? "Sign in" : "Register"}
          </Link>
        </p>
        <p className="auth-footnote">
          Account registration is required to access assessments and submission
          history.
        </p>
      </section>
    </main>
  );
}
