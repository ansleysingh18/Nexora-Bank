
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./CreateAccount.css";

function CreateAccount() {
  const [accountType, setAccountType] = useState("SAVINGS");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleCreateAccount = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:8081/api/accounts/create",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({ accountType })
        }
      );

      const data = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          typeof data === "string"
            ? data
            : "Unable to create account."
        );
      }

      alert("Account created successfully!");
      navigate("/my-accounts");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-account-page">
      <div className="create-account-card">
        <Link to="/dashboard" className="create-account-back">
          ← Back to Dashboard
        </Link>

        <p className="create-account-label">NEXORA BANK</p>
        <h1>Create Account</h1>
        <p className="create-account-subtitle">
          Choose an account type to get started.
        </p>

        <form onSubmit={handleCreateAccount}>
          <label htmlFor="accountType">Account Type</label>

          <select
            id="accountType"
            value={accountType}
            onChange={(e) => setAccountType(e.target.value)}
          >
            <option value="SAVINGS">Savings Account</option>
            <option value="CURRENT">Current Account</option>
          </select>

          <p className="create-account-note">
            Your new demo account will start with a balance of ₹0.00.
          </p>

          {error && (
            <p className="create-account-error">{error}</p>
          )}

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default CreateAccount;
