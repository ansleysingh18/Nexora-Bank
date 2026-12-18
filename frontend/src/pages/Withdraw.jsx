import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Withdraw.css";

function Withdraw() {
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
          activeAccounts.some(
            (account) => account.accountNumber === current
          )
            ? current
            : activeAccounts[0].accountNumber
        );
      } else {
        setAccountNumber("");
      }
    } catch (err) {
      setError(err.message || "Failed to fetch accounts.");
    } finally {
      setFetching(false);
    }
  };

  const selectedAccount = accounts.find(
    (account) => account.accountNumber === accountNumber
  );

  const handleWithdraw = async (e) => {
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
        "http://localhost:8081/api/banking/withdraw",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            accountNumber,
            amount
          })
        }
      );

      const data = await response.json().catch(() => null);

      if (response.status === 401 || response.status === 403) {
        navigate("/login");
        return;
      }

      if (!response.ok) {
        throw new Error(
          data?.error || data?.message || "Withdrawal failed."
        );
      }

      setSuccess(
        `Withdrawal successful! New balance: ₹${Number(
          data.balance
        ).toFixed(2)}`
      );

      setAmount("");

      await fetchAccounts();
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="withdraw-page">
        <div className="withdraw-loading">
          <div className="withdraw-spinner"></div>
          <p>Loading your accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="withdraw-page">
      <div className="withdraw-container">

        <header className="withdraw-header">
          <Link to="/dashboard" className="withdraw-logo">
            NEXORA<span>.</span>
          </Link>

          <div className="withdraw-secure">
            <span className="secure-dot"></span>
            SECURE BANKING
          </div>
        </header>

        <main className="withdraw-layout">

          <section className="withdraw-intro">
            <p className="withdraw-eyebrow">
              NEXORA SMART BANKING
            </p>

            <h1>
              Your money.
              <br />
              <span>Your control.</span>
            </h1>

            <p className="withdraw-description">
              Manage your funds with confidence. Make secure withdrawals
              from your active Nexora bank accounts.
            </p>

            <div className="withdraw-benefits">
              <div className="withdraw-benefit">
                <span className="benefit-icon">↗</span>
                <div>
                  <h4>Quick Processing</h4>
                  <p>Simple and convenient transactions.</p>
                </div>
              </div>

              <div className="withdraw-benefit">
                <span className="benefit-icon">◇</span>
                <div>
                  <h4>Secure Transactions</h4>
                  <p>Your account access stays protected.</p>
                </div>
              </div>

              <div className="withdraw-benefit">
                <span className="benefit-icon">✓</span>
                <div>
                  <h4>Clear Records</h4>
                  <p>Track completed transactions anytime.</p>
                </div>
              </div>
            </div>

            <Link to="/dashboard" className="withdraw-back">
              ← Back to Dashboard
            </Link>
          </section>

          <section className="withdraw-card">

            <div className="withdraw-card-top">
              <div>
                <p className="withdraw-label">ACCOUNT SERVICES</p>
                <h2>Withdraw Money</h2>
                <p className="withdraw-subtitle">
                  Enter the details to make a withdrawal.
                </p>
              </div>

              <div className="withdraw-card-icon">↓</div>
            </div>

            {accounts.length === 0 ? (
              <div className="withdraw-empty">
                <div className="withdraw-empty-icon">!</div>
                <h3>No Active Accounts</h3>
                <p>
                  You don't have any active accounts. Create an account
                  before making a withdrawal.
                </p>
                <Link to="/create-account">
                  Create Account →
                </Link>
              </div>
            ) : (
              <>
                <div className="withdraw-balance-card">
                  <div>
                    <p>AVAILABLE BALANCE</p>
                    <h3>
                      ₹
                      {Number(selectedAccount?.balance || 0).toFixed(2)}
                    </h3>
                  </div>

                  <span className="balance-symbol">₹</span>
                </div>

                <form onSubmit={handleWithdraw}>

                  <div className="withdraw-field">
                    <label htmlFor="withdraw-account">
                      Select Account
                    </label>

                    <select
                      id="withdraw-account"
                      value={accountNumber}
                      onChange={(e) => {
                        setAccountNumber(e.target.value);
                        setError("");
                        setSuccess("");
                      }}
                      required
                    >
                      {accounts.map((account) => (
                        <option
                          key={account.accountId}
                          value={account.accountNumber}
                        >
                          {account.accountType} - ****{" "}
                          {account.accountNumber.slice(-4)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="withdraw-account-details">
                    <div>
                      <span>ACCOUNT NUMBER</span>
                      <strong>
                        **** **** {accountNumber.slice(-4)}
                      </strong>
                    </div>

                    <div>
                      <span>ACCOUNT TYPE</span>
                      <strong>
                        {selectedAccount?.accountType || "—"}
                      </strong>
                    </div>
                  </div>

                  <div className="withdraw-field">
                    <label htmlFor="withdraw-amount">
                      Withdrawal Amount
                    </label>

                    <div className="withdraw-input-wrap">
                      <span>₹</span>
                      <input
                        id="withdraw-amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          setError("");
                          setSuccess("");
                        }}
                        required
                      />
                    </div>

                    <small>
                      Enter an amount with up to two decimal places.
                    </small>
                  </div>

                  {error && (
                    <div className="withdraw-message withdraw-error">
                      <span>!</span>
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="withdraw-message withdraw-success">
                      <span>✓</span>
                      {success}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="withdraw-submit"
                    disabled={loading}
                  >
                    {loading
                      ? "PROCESSING..."
                      : "CONFIRM WITHDRAWAL  →"}
                  </button>

                  <p className="withdraw-note">
                    <span>◇</span>
                    Your transaction is processed securely.
                  </p>
                </form>
              </>
            )}
          </section>
        </main>

        <footer className="withdraw-footer">
          <span>© 2026 NEXORA BANK</span>
          <span>SMART BANKING · SIMPLE · SECURE</span>
        </footer>

      </div>
    </div>
  );
}

export default Withdraw;