import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

import { supabase } from "../Library/supabase";

import "./auth.css";

function Register() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (event) => {
    event.preventDefault();

    setError("");

    if (!email || !password || !confirmPassword) {
      setError("Please fill up all fields.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError(
        "Password must be at least 6 characters."
      );
      return;
    }

    setLoading(true);

    try {
      const { data, error } =
        await supabase.auth.signUp({
          email,
          password,
        });

      if (error) {
        throw error;
      }

      /*
       * If email confirmation is enabled,
       * Supabase may not immediately return a session.
       */
      if (!data.session) {
        alert(
          "Account created! Please check your email to confirm your account."
        );

        navigate("/login");
        return;
      }

      navigate("/dashboard");

    } catch (error) {
      console.error(
        "Registration error:",
        error
      );

      setError(
        error.message ||
        "Unable to create your account."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <Link
          to="/"
          className="auth-logo"
        >
          We Create Flipbook
        </Link>

        <div className="auth-heading">
          <h1>Create your account.</h1>

          <p>
            Start creating and managing your flipbooks.
          </p>
        </div>

        <form onSubmit={handleRegister}>

          <div className="form-group">
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="you@example.com"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="••••••••"
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirm-password">
              Confirm password
            </label>

            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
              placeholder="••••••••"
            />
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Creating account..."
              : "Create account"}
          </button>

        </form>

        <p className="auth-switch">
          Already have an account?

          {" "}

          <Link to="/login">
            Log in
          </Link>
        </p>

      </div>

    </div>
  );
}

export default Register;