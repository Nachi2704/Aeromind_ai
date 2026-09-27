import { useState } from "react";
import {
  loginUser,
  registerUser,
} from "../services/api";

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] =
    useState(false);

  const [name, setName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        const result =
          await registerUser(
            name,
            email,
            password
          );

        if (
          result.status !==
          "REGISTRATION_SUCCESS"
        ) {
          throw new Error(
            "Registration failed."
          );
        }

        const loginResult =
          await loginUser(
            email,
            password
          );

        localStorage.setItem(
          "aeromind_token",
          loginResult.token
        );

        localStorage.setItem(
          "aeromind_user",
          JSON.stringify(
            loginResult.user
          )
        );

        onLogin(
          loginResult.user
        );

        return;
      }

      const result =
        await loginUser(
          email,
          password
        );

      localStorage.setItem(
        "aeromind_token",
        result.token
      );

      localStorage.setItem(
        "aeromind_user",
        JSON.stringify(
          result.user
        )
      );

      onLogin(
        result.user
      );
    } catch (err) {
      console.error(
        "Authentication error:",
        err
      );

      setError(
        err.message ||
          "Unable to authenticate."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">

      <div className="auth-card">

        <div className="auth-logo">
          AM
        </div>

        <h1>
          AeroMind AI
        </h1>

        <p className="auth-subtitle">
          Aviation Operational Decision
          Support System
        </p>

        <div className="auth-mode">
          <button
            type="button"
            className={
              !isRegistering
                ? "active"
                : ""
            }
            onClick={() => {
              setIsRegistering(false);
              setError("");
            }}
          >
            Login
          </button>

          <button
            type="button"
            className={
              isRegistering
                ? "active"
                : ""
            }
            onClick={() => {
              setIsRegistering(true);
              setError("");
            }}
          >
            Register
          </button>
        </div>

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >

          {isRegistering && (
            <div className="auth-field">
              <label htmlFor="name">
                Full Name
              </label>

              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) =>
                  setName(e.target.value)
                }
                placeholder="Enter your name"
                required
              />
            </div>
          )}

          <div className="auth-field">
            <label htmlFor="email">
              Email
            </label>

            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              placeholder="Enter your email"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="Minimum 6 characters"
              minLength={6}
              required
            />
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegistering
              ? "Create Account"
              : "Login"}
          </button>

        </form>

        <p className="auth-footer">
          AeroMind provides software-generated
          decision support and does not replace
          authoritative aviation information.
        </p>

      </div>

    </div>
  );
}

export default Login;