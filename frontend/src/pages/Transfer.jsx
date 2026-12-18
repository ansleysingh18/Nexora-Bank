import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Transfer.css";

function Transfer() {
  const [accounts, setAccounts] = useState([]);
  const [accountNumber, setAccountNumber] = useState("");

  const [form, setForm] = useState({
    receiverAccount: "",
    confirmAccount: "",
    amount: "",
    description: ""
  });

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

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleTransfer = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (!accountNumber) {
      setError("Please select your account.");
      return;
    }

    if (
      !form.receiverAccount.trim() ||
      !form.confirmAccount.trim() ||
      !form.amount
    ) {
      setError("Please fill all required fields.");
      return;
    }

    if (
      form.receiverAccount.trim() !==
      form.confirmAccount.trim()
    ) {
      setError("Receiver account numbers do not match.");
      return;
    }

    if (form.receiverAccount.trim() === accountNumber) {
      setError("You cannot transfer money to the same account.");
      return;
    }

    if (
      !Number.isFinite(Number(form.amount)) ||
      Number(form.amount) <= 0
    ) {
      setError("Please enter a valid transfer amount.");
      return;
    }

    if (!/^\d+(\.\d{1,2})?$/.test(form.amount)) {
      setError("Amount can have a maximum of two decimal places.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/banking/transfer",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          credentials: "include",
          body: JSON.stringify({
            fromAccountNumber: accountNumber,
            toAccountNumber: form.receiverAccount.trim(),
            amount: form.amount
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
          data?.error || data?.message || "Transfer failed."
        );
      }

      setSuccess("Money transferred successfully!");

      setForm({
        receiverAccount: "",
        confirmAccount: "",
        amount: "",
        description: ""
      });

      await fetchAccounts();
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="transfer-page">
        <div className="transfer-loading">
          <div className="transfer-spinner"></div>
          <p>Loading your accounts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="transfer-page">
      <div className="transfer-container">

        <header className="transfer-header">
          <Link to="/dashboard" className="transfer-logo">
            NEXORA<span>.</span>
          </Link>

          <div className="transfer-secure">
            <span className="transfer-secure-dot"></span>
            SECURE BANKING
          </div>
        </header>

        <main className="transfer-layout">

          <section className="transfer-intro">
            <p className="transfer-eyebrow">
              NEXORA SMART BANKING
            </p>

            <h1>
              Move money.
              <br />
              <span>Stay connected.</span>
            </h1>

            <p className="transfer-description">
              Send funds conveniently between bank accounts with
              a simple and secure transfer experience.
            </p>

            <div className="transfer-benefits">

              <div className="transfer-benefit">
                <span className="transfer-benefit-icon">↗</span>
                <div>
                  <h4>Easy Transfers</h4>
                  <p>Send funds with a simple process.</p>
                </div>
              </div>

              <div className="transfer-benefit">
                <span className="transfer-benefit-icon">◇</span>
                <div>
                  <h4>Account Verification</h4>
                  <p>Confirm receiver details before submission.</p>
                </div>
              </div>

              <div className="transfer-benefit">
                <span className="transfer-benefit-icon">✓</span>
                <div>
                  <h4>Transaction Tracking</h4>
                  <p>Review your transfers in transaction history.</p>
                </div>
              </div>

            </div>

            <Link to="/dashboard" className="transfer-back">
              ← Back to Dashboard
            </Link>
          </section>

          <section className="transfer-card">

            <div className="transfer-card-heading">
              <div>
                <p className="transfer-label">ACCOUNT SERVICES</p>
                <h2>Transfer Money</h2>
                <p className="transfer-subtitle">
                  Enter the receiver and transfer details.
                </p>
              </div>

              <div className="transfer-card-icon">⇄</div>
            </div>

            {accounts.length === 0 ? (
              <div className="transfer-empty">
                <div className="transfer-empty-icon">!</div>
                <h3>No Active Accounts</h3>
                <p>
                  Create an active account before making a transfer.
                </p>
                <Link to="/create-account">
                  Create Account →
                </Link>
              </div>
            ) : (
              <>
                <div className="transfer-balance">
                  <div>
                    <p>AVAILABLE BALANCE</p>
                    <h3>
                      ₹{Number(
                        selectedAccount?.balance || 0
                      ).toFixed(2)}
                    </h3>
                  </div>

                  <span className="transfer-balance-symbol">₹</span>
                </div>

                <form onSubmit={handleTransfer}>

                  <div className="transfer-field">
                    <label htmlFor="sender-account">
                      Transfer From
                    </label>

                    <select
                      id="sender-account"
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

                  <div className="transfer-account-info">
                    <span>YOUR ACCOUNT</span>
                    <strong>
                      **** **** {accountNumber.slice(-4)}
                    </strong>
                  </div>

                  <div className="transfer-field">
                    <label htmlFor="receiver-account">
                      Receiver Account Number
                    </label>

                    <input
                      id="receiver-account"
                      type="text"
                      name="receiverAccount"
                      placeholder="Enter receiver account number"
                      value={form.receiverAccount}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="transfer-field">
                    <label htmlFor="confirm-account">
                      Confirm Receiver Account
                    </label>

                    <input
                      id="confirm-account"
                      type="text"
                      name="confirmAccount"
                      placeholder="Re-enter account number"
                      value={form.confirmAccount}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="transfer-field">
                    <label htmlFor="transfer-amount">
                      Transfer Amount
                    </label>

                    <div className="transfer-input-wrap">
                      <span>₹</span>

                      <input
                        id="transfer-amount"
                        type="number"
                        min="0.01"
                        step="0.01"
                        name="amount"
                        placeholder="0.00"
                        value={form.amount}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <small>
                      Maximum two decimal places.
                    </small>
                  </div>

                  <div className="transfer-field">
                    <label htmlFor="transfer-description">
                      Description (Optional)
                    </label>

                    <input
                      id="transfer-description"
                      type="text"
                      name="description"
                      placeholder="e.g. Personal transfer"
                      value={form.description}
                      onChange={handleChange}
                    />
                  </div>

                  {error && (
                    <div className="transfer-message transfer-error">
                      <span>!</span>
                      {error}
                    </div>
                  )}

                  {success && (
                    <div className="transfer-message transfer-success">
                      <span>✓</span>
                      {success}
                    </div>
                  )}

                  <button
                    type="submit"
                    className="transfer-submit"
                    disabled={loading}
                  >
                    {loading
                      ? "PROCESSING..."
                      : "CONFIRM TRANSFER  →"}
                  </button>

                  <p className="transfer-note">
                    <span>◇</span>
                    Verify receiver details before submitting.
                  </p>

                </form>
              </>
            )}

          </section>
        </main>

        <footer className="transfer-footer">
          <span>© 2026 NEXORA BANK</span>
          <span>SMART BANKING · SIMPLE · SECURE</span>
        </footer>

      </div>
    </div>
  );
}

export default Transfer;