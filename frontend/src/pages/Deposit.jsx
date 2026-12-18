
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Deposit.css";

function Deposit() {
  const [accounts, setAccounts] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const response = await fetch(
        "http://localhost:8081/api/accounts/my-accounts",
        {
          method: "GET",
          credentials: "include"
        }
      );

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Unable to load your accounts.");
      }

      const data = await response.json();
      const activeAccounts = data.filter(
        (account) => account.status === "ACTIVE"
      );

      setAccounts(activeAccounts);

      if (activeAccounts.length > 0) {
        setAccountNumber((current) =>
          activeAccounts.some((a) => a.accountNumber === current)
            ? current
            : activeAccounts[0].accountNumber
        );
      }
    } catch (err) {
      setError(err.message || "Failed to fetch accounts.");
    } finally {
      setFetching(false);
    }
  };

  const handleDeposit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!accountNumber) {
      setError("Please select an active account.");
      return;
    }

    if (
      !amount ||
      !Number.isFinite(Number(amount)) ||
      Number(amount) <= 0
    ) {
      setError("Please enter a valid amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError("Amount can have a maximum of two decimal places.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/banking/deposit",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({ accountNumber, amount })
        }
      );

      const data = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data?.error || data?.message || "Deposit failed."
        );
      }

      setSuccess("Deposit completed successfully!");
      setAmount("");
      await fetchAccounts();

    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const selectedAccount = accounts.find(
    (account) => account.accountNumber === accountNumber
  );

  if (fetching) {
    return (
      <div className="deposit-page">
        <div className="deposit-loading">
          <div className="deposit-spinner"></div>
          <p>Loading your accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="deposit-page">
      <div className="deposit-container">

        <header className="deposit-header">
          <Link to="/dashboard" className="deposit-logo">
            NEXORA<span>.</span>
          </Link>
          <span className="deposit-secure">
            <span className="secure-dot"></span>
            SECURE BANKING
          </span>
        </header>

        <main className="deposit-layout">

          <section className="deposit-intro">
            <Link to="/dashboard" className="back-link">
              <span>←</span> Back to Dashboard
            </Link>

            <p className="deposit-eyebrow">ACCOUNT SERVICES</p>

            <h1>
              Add money to
              <span> your account.</span>
            </h1>

            <p className="deposit-description">
              Move money into your Nexora account with a simple
              and seamless deposit experience.
            </p>

            <div className="deposit-benefits">
              <div className="benefit-item">
                <span className="benefit-icon">✓</span>
                <div>
                  <strong>Secure Transactions</strong>
                  <p>Your banking session is protected.</p>
                </div>
              </div>

              <div className="benefit-item">
                <span className="benefit-icon">↗</span>
                <div>
                  <strong>Instant Balance Update</strong>
                  <p>See your updated balance after deposit.</p>
                </div>
              </div>
            </div>
          </section>

          <section className="deposit-card">
            <div className="deposit-card-top">
              <div>
                <p className="deposit-card-label">NEXORA BANKING</p>
                <h2>Deposit Money</h2>
                <p className="deposit-card-subtitle">
                  Enter your deposit details below.
                </p>
              </div>
              <div className="deposit-card-icon">₹</div>
            </div>

            {accounts.length === 0 ? (
              <div className="deposit-empty">
                <span>!</span>
                <h3>No active accounts</h3>
                <p>Please create a bank account before making a deposit.</p>
                <Link to="/create-account">Create Account →</Link>
              </div>
            ) : (
              <form onSubmit={handleDeposit}>

                <label htmlFor="deposit-account">Select Account</label>

                <select
                  id="deposit-account"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  required
                >
                  {accounts.map((account) => (
                    <option
                      key={account.accountId}
                      value={account.accountNumber}
                    >
                      {account.accountType} - **** {account.accountNumber.slice(-4)}
                    </option>
                  ))}
                </select>

                <div className="deposit-balance-card">
                  <div>
                    <p>SELECTED ACCOUNT</p>
                    <h3>
                      {selectedAccount?.accountType || "Account"}
                    </h3>
                    <span>
                      **** **** {accountNumber.slice(-4)}
                    </span>
                  </div>

                  <div className="balance-divider"></div>

                  <div>
                    <p>AVAILABLE BALANCE</p>
                    <h3>
                      ₹{Number(selectedAccount?.balance || 0).toLocaleString("en-IN", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2
                      })}
                    </h3>
                  </div>
                </div>

                <label htmlFor="deposit-amount">
                  Deposit Amount <span>(INR ₹)</span>
                </label>

                <div className="deposit-input-wrapper">
                  <span>₹</span>
                  <input
                    id="deposit-amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <p className="deposit-error">⚠ {error}</p>
                )}

                {success && (
                  <p className="deposit-success">✓ {success}</p>
                )}

                <button
                  type="submit"
                  className="deposit-submit"
                  disabled={loading}
                >
                  {loading ? "PROCESSING..." : "CONFIRM DEPOSIT →"}
                </button>

                <p className="deposit-note">
                  <span>♢</span> Please verify your account details before confirming.
                </p>

              </form>
            )}
          </section>
        </main>

        <footer className="deposit-footer">
          <span>© 2026 NEXORA BANK</span>
          <span>SMARTER BANKING. BETTER EXPERIENCES.</span>
        </footer>

      </div>
    </div>
  );
}

export default Deposit;
