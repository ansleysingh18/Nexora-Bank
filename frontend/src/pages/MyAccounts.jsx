
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./MyAccounts.css";

function MyAccounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("http://localhost:8081/api/accounts/my-accounts", {
      method: "GET",
      credentials: "include"
    })
      .then(async (response) => {
        if (response.status === 401 || response.status === 403) {
          window.location.href = "/login";
          return null;
        }

        if (!response.ok) {
          throw new Error("Unable to load accounts.");
        }

        return response.json();
      })
      .then((data) => {
        if (data !== null) {
          setAccounts(data);
        }
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const formatBalance = (balance) =>
    Number(balance).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });

  return (
    <div className="my-accounts-page">
      <div className="my-accounts-container">
        <Link to="/dashboard" className="accounts-back">
          ← Back to Dashboard
        </Link>

        <p className="accounts-label">NEXORA BANK</p>
        <h1>My Accounts</h1>
        <p className="accounts-subtitle">
          Manage and view your bank accounts.
        </p>

        {loading && <p>Loading your accounts...</p>}

        {error && <p className="accounts-error">{error}</p>}

        {!loading && !error && accounts.length === 0 && (
          <p className="accounts-empty">
            No bank accounts found. Create an account to get started.
          </p>
        )}

        <div className="accounts-list">
          {accounts.map((account) => (
            <div className="account-detail-card" key={account.accountId}>
              <div className="account-detail-top">
                <span>{account.accountType} Account</span>
                <span className="account-status">
                  {account.status}
                </span>
              </div>

              <p>ACCOUNT NUMBER</p>
              <h2>•••• •••• {String(account.accountNumber).slice(-4)}</h2>

              <p>AVAILABLE BALANCE</p>
              <h3>₹ {formatBalance(account.balance)}</h3>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MyAccounts;
