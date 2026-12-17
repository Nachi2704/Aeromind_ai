
import { useState } from "react";
import { loginUser, registerUser } from "../services/api";

function Login({ onLogin }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegistering) {
        const result = await registerUser(name, email, password);

        if (result.status !== "REGISTRATION_SUCCESS") {
          throw new Error("Registration failed.");
        }

        const loginResult = await loginUser(email, password);

        if (!loginResult?.token || !loginResult?.user) {
          throw new Error("Account created, but automatic login failed. Please log in.");
        }

        localStorage.setItem("aeromind_token", loginResult.token);
        localStorage.setItem("aeromind_user", JSON.stringify(loginResult.user));

        onLogin(loginResult.user);
        return;
      }

      const result = await loginUser(email, password);

      if (!result?.token || !result?.user) {
        throw new Error("Invalid login response from server.");
      }

      localStorage.setItem("aeromind_token", result.token);
      localStorage.setItem("aeromind_user", JSON.stringify(result.user));

      onLogin(result.user);
    } catch (err) {
      console.error("Authentication error:", err);
      setError(err.message || "Unable to authenticate. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (registering) => {
    setIsRegistering(registering);
    setError("");
    setPassword("");
  };

  return (
    <main className="auth-page">
      <div className="auth-background-grid" />

      <div className="auth-layout">
        {/* LEFT BRANDING PANEL */}
        <section className="auth-hero">
          <div className="auth-brand">
            <div className="auth-brand-icon">AM</div>
            <span>AEROMIND <strong>AI</strong></span>
          </div>

          <div className="auth-hero-content">
            <div className="auth-eyebrow">
              <span className="auth-live-dot" />
              AVIATION INTELLIGENCE PLATFORM
            </div>

            <h1>
              Smarter Insights.
              <br />
              <span>Safer Decisions.</span>
            </h1>

            <p className="auth-hero-description">
              A unified aviation operational decision-support platform
              bringing weather intelligence, flight information and
              operational risk insights together.
            </p>

            <div className="auth-visual">
              <div className="radar-circle radar-circle-one" />
              <div className="radar-circle radar-circle-two" />
              <div className="radar-circle radar-circle-three" />
              <div className="radar-cross radar-cross-horizontal" />
              <div className="radar-cross radar-cross-vertical" />
              <div className="radar-sweep" />

              <div className="radar-center">
                <span>✈</span>
              </div>

              <div className="radar-point radar-point-one" />
              <div className="radar-point radar-point-two" />
              <div className="radar-point radar-point-three" />

              <div className="radar-label radar-label-top">
                FLIGHT INTELLIGENCE
              </div>
              <div className="radar-label radar-label-bottom">
                OPERATIONAL AWARENESS
              </div>
            </div>

            <div className="auth-feature-row">
              <div className="auth-feature">
                <span className="auth-feature-icon">◈</span>
                <div>
                  <strong>Weather Insights</strong>
                  <small>METAR &amp; TAF intelligence</small>
                </div>
              </div>

              <div className="auth-feature">
                <span className="auth-feature-icon">⌁</span>
                <div>
                  <strong>Risk Assessment</strong>
                  <small>Rule-based analysis</small>
                </div>
              </div>

              <div className="auth-feature">
                <span className="auth-feature-icon">◎</span>
                <div>
                  <strong>Flight Overview</strong>
                  <small>Centralized information</small>
                </div>
              </div>
            </div>
          </div>

          <div className="auth-hero-footer">
            <span>BUILT FOR AVIATION AWARENESS</span>
            <span>© 2026 AEROMIND AI</span>
          </div>
        </section>

        {/* RIGHT AUTHENTICATION PANEL */}
        <section className="auth-panel">
          <div className="auth-mobile-brand">
            <div className="auth-brand-icon">AM</div>
            <span>AEROMIND <strong>AI</strong></span>
          </div>

          <div className="auth-form-container">
            <div className="auth-welcome">
              <span className="auth-section-tag">
                {isRegistering ? "GET STARTED" : "WELCOME BACK"}
              </span>

              <h2>
                {isRegistering ? "Create your account" : "Welcome aboard."}
              </h2>

              <p>
                {isRegistering
                  ? "Create your AeroMind account to access your aviation workspace."
                  : "Sign in to access your aviation intelligence workspace."}
              </p>
            </div>

            <div className="auth-mode">
              <button
                type="button"
                className={!isRegistering ? "active" : ""}
                onClick={() => switchMode(false)}
              >
                Sign In
              </button>

              <button
                type="button"
                className={isRegistering ? "active" : ""}
                onClick={() => switchMode(true)}
              >
                Create Account
              </button>
            </div>

            <form className="auth-form" onSubmit={handleSubmit}>
              {isRegistering && (
                <div className="auth-field">
                  <label htmlFor="auth-name">FULL NAME</label>
                  <div className="auth-input-wrap">
                    <span className="auth-input-icon">♙</span>
                    <input
                      id="auth-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="auth-field">
                <label htmlFor="auth-email">EMAIL ADDRESS</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">✉</span>
                  <input
                    id="auth-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="auth-password">PASSWORD</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">▣</span>
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    autoComplete={isRegistering ? "new-password" : "current-password"}
                    minLength={6}
                    required
                  />
                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "HIDE" : "SHOW"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="auth-error" role="alert">
                  <span>!</span>
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading
                  ? "PLEASE WAIT..."
                  : isRegistering
                    ? "CREATE ACCOUNT"
                    : "SIGN IN TO AEROMIND"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="auth-security-note">
              <span>◇</span>
              <p>
                Your account access is protected by AeroMind authentication.
              </p>
            </div>

            <div className="auth-panel-footer">
              <span>AVIATION OPERATIONAL DECISION SUPPORT</span>
              <span>VERSION 1.0</span>
            </div>
          </div>
        </section>
      </div>

      <div className="auth-disclaimer">
        AeroMind AI provides software-generated decision support. It does not
        replace pilots, ATC instructions, official aviation publications or
        operational approvals.
      </div>
    </main>
  );
}

export default Login;
