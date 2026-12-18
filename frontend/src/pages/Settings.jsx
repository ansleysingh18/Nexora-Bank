
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Settings.css";

function Settings() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPasswords, setShowPasswords] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(
          "http://localhost:8081/api/customers/me",
          { credentials: "include" }
        );

        if (response.status === 401 || response.status === 403) {
          navigate("/login", { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error("Unable to load profile.");
        }

        const data = await response.json();

        setFullName(data.fullName || "");
        setEmail(data.email || "");
        setPhone(data.phone || "");
      } catch (err) {
        setError(err.message || "Server connection failed.");
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  // SAVE PROFILE
  const handleSave = async (e) => {
    e.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8081/api/customers/me",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName,
            phone,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/login", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data === "string" ? data : "Unable to update profile."
        );
      }

      setFullName(data.fullName || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.message || "Server connection failed.");
    } finally {
      setSaving(false);
    }
  };

  // CHANGE PASSWORD
  const handleChangePassword = async (e) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/customers/change-password",
        {
          method: "PUT",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            currentPassword,
            newPassword,
          }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/login", { replace: true });
        return;
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to change password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage("Password changed successfully!");
    } catch (err) {
      setPasswordError(
        err.message || "Server connection failed."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  if (loading) {
    return <div className="settings-page">Loading profile...</div>;
  }

  return (
    <div className="settings-page">
      <div className="settings-card">

        <Link to="/dashboard" className="settings-back">
          ← Back to Dashboard
        </Link>

        <p className="settings-label">NEXORA BANK</p>

        <h1>Account Settings</h1>

        <p className="settings-subtitle">
          Manage your profile and account preferences.
        </p>

        {/* PROFILE INFORMATION */}
        <div className="settings-section">
          <h2>Profile Information</h2>

          <form onSubmit={handleSave}>

            <div className="settings-field">
              <label>Full Name</label>

              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>

            <div className="settings-field">
              <label>Email Address</label>

              <input
                type="email"
                value={email}
                readOnly
              />
            </div>

            <div className="settings-field">
              <label>Phone Number</label>

              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />
            </div>

            {message && (
              <p style={{ color: "green" }}>{message}</p>
            )}

            {error && (
              <p style={{ color: "red" }}>{error}</p>
            )}

            <button type="submit" disabled={saving}>
              {saving ? "SAVING..." : "SAVE CHANGES →"}
            </button>

          </form>
        </div>

        {/* SECURITY SECTION */}
        <div className="settings-section security-section">

          <h2>Security</h2>

          <p>
            Update your password to keep your account secure.
          </p>

          <form onSubmit={handleChangePassword}>

            <div className="settings-field">
              <label>Current Password</label>

              <input
                type={showPasswords ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>

            <div className="settings-field">
              <label>New Password</label>

              <input
                type={showPasswords ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            <div className="settings-field">
              <label>Confirm New Password</label>

              <input
                type={showPasswords ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>

            <label className="password-toggle">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
              />
              Show passwords
            </label>

            {passwordMessage && (
              <p style={{ color: "green" }}>
                {passwordMessage}
              </p>
            )}

            {passwordError && (
              <p style={{ color: "red" }}>
                {passwordError}
              </p>
            )}

            <button
              type="submit"
              disabled={changingPassword}
            >
              {changingPassword
                ? "UPDATING..."
                : "CHANGE PASSWORD →"}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}

export default Settings;
