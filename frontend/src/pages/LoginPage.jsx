import { Coffee, Eye, EyeOff, Lock, User } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";

function getHomePath(user) {
  return user?.role === "ADMIN" ? "/dashboard" : "/tables";
}

function getLoginErrorMessage(error) {
  if (error.message === "Failed to fetch") {
    return "Backend chưa chạy hoặc không kết nối được cổng 4000.";
  }

  return error.message || "Không thể đăng nhập.";
}

export function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const user = await onLogin({ username, password });
      navigate(getHomePath(user), { replace: true });
    } catch (loginError) {
      setError(getLoginErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-hero" aria-label="Đăng nhập quản lý quán cafe">
        <div className="login-visual">
          <div className="login-visual-content">
            <div className="login-brand-mark">
              <Coffee size={30} />
            </div>
            <div>
              <span>Hệ thống quản lý quán cafe</span>
              <h1>Cafe Manager</h1>
            </div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-header">
            <span>Đăng nhập</span>
            <h2>Vào trang quản trị</h2>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label>
              Tài khoản
              <span className="login-input-wrap">
                <User size={18} />
                <input
                  autoComplete="username"
                  name="username"
                  type="text"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                />
              </span>
            </label>

            <label>
              Mật khẩu
              <span className="login-input-wrap">
                <Lock size={18} />
                <input
                  autoComplete="current-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
                <button
                  aria-label={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                  className="login-password-toggle"
                  type="button"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error ? <p className="form-error">{error}</p> : null}

            <button className="primary-button login-submit" type="submit" disabled={submitting}>
              {submitting ? "Đang đăng nhập" : "Đăng nhập"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
