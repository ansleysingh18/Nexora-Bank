
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard() {
  const [customer, setCustomer] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [loggingOut, setLoggingOut] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [customerResponse, accountResponse, transactionResponse] =
          await Promise.all([
            fetch("http://localhost:8081/api/customers/me", {
              credentials: "include",
            }),
            fetch("http://localhost:8081/api/accounts/my-accounts", {
              credentials: "include",
            }),
            fetch("http://localhost:8081/api/transactions/my-transactions", {
              credentials: "include",
            }),
          ]);

        const responses = [
          customerResponse,
          accountResponse,
          transactionResponse,
        ];

        if (
          responses.some(
            (response) =>
              response.status === 401 || response.status === 403
          )
        ) {
          navigate("/login", { replace: true });
          return;
        }

        if (responses.some((response) => !response.ok)) {
          throw new Error("Unable to load dashboard details.");
        }

        const customerData = await customerResponse.json();
        const accountData = await accountResponse.json();
        const transactionData = await transactionResponse.json();

        setCustomer(customerData);
        setAccounts(Array.isArray(accountData) ? accountData : []);
        setRecentTransactions(
          Array.isArray(transactionData)
            ? transactionData.slice(0, 5)
            : []
        );
      } catch (err) {
        setError(err.message || "Server connection failed.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch(
        "http://localhost:8081/api/auth/logout",
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      navigate("/login", { replace: true });
    } catch (err) {
      alert(err.message || "Unable to logout.");
      setLoggingOut(false);
    }
  };

  const totalBalance = accounts.reduce(
    (total, account) => total + Number(account.balance || 0),
    0
  );

  const formattedBalance = totalBalance.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  const formatAmount = (transaction) => {
    const amount = Number(transaction.amount || 0);
    const type = transaction.transactionType;
    const description = (transaction.description || "").toLowerCase();

    const negative =
      type === "WITHDRAW" ||
      (type === "TRANSFER" && description.startsWith("transfer to"));

    return `${negative ? "- " : "+ "}₹${amount.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const formatType = (type) => ({
    DEPOSIT: "Deposit",
    WITHDRAW: "Withdrawal",
    TRANSFER: "Transfer",
    INTEREST: "Interest",
  }[type] || type);

  const getAmountClass = (transaction) => {
    const type = transaction.transactionType;
    const description = (transaction.description || "").toLowerCase();

    return type === "WITHDRAW" ||
      (type === "TRANSFER" && description.startsWith("transfer to"))
      ? "amount-debit"
      : "amount-credit";
  };

  if (loading) {
    return (
      <div className="dashboard-state">
        <div className="state-spinner" />
        <p>Preparing your banking dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-state">
        <div className="state-icon">!</div>
        <h2>Unable to load dashboard</h2>
        <p>{error}</p>
        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <Link to="/dashboard" className="brand">
          NEXORA<span>.</span>
          <small>SMART BANKING</small>
        </Link>

        <div className="side-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          <Link to="/dashboard" className="nav-link active">
            <span className="nav-icon">⌂</span>
            Dashboard
          </Link>

          <Link to="/my-accounts" className="nav-link">
            <span className="nav-icon">▣</span>
            My Accounts
          </Link>

          <Link to="/transactions" className="nav-link">
            <span className="nav-icon">↔</span>
            Transactions
          </Link>

          <Link to="/transfer" className="nav-link">
            <span className="nav-icon">⇄</span>
            Transfer Money
          </Link>

          <Link to="/settings" className="nav-link">
            <span className="nav-icon">⚙</span>
            Settings
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            <span className="support-icon">✦</span>
            <h4>Banking made simple.</h4>
            <p>Your finances, all in one place.</p>
          </div>

          <button
            type="button"
            className="logout"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            <span>↗</span>
            {loggingOut ? "Logging out..." : "Sign Out"}
          </button>

          <p className="sidebar-version">NEXORA BANK · DEMO</p>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <p className="welcome-text">YOUR FINANCIAL OVERVIEW</p>
            <h1>Dashboard</h1>
            <p className="header-subtitle">
              Welcome back. Here's what's happening with your accounts.
            </p>
          </div>

          <div className="profile">
            <div className="avatar">
              {customer?.fullName?.charAt(0).toUpperCase() || "N"}
            </div>
            <div className="profile-details">
              <strong>{customer?.fullName || "Customer"}</strong>
              <span>Personal Account</span>
            </div>
          </div>
        </header>

        <section className="balance-card">
          <div className="balance-content">
            <div className="balance-topline">
              <span className="balance-label">TOTAL ACCOUNT BALANCE</span>
              <span className="balance-status">
                <i /> ACTIVE
              </span>
            </div>

            <h2>₹ {formattedBalance}</h2>

            <p>Combined balance across all your accounts</p>

            <div className="balance-footer">
              <span>YOUR MONEY. YOUR CONTROL.</span>
              <span>NEXORA DIGITAL BANKING</span>
            </div>
          </div>

          <div className="balance-decoration">
            <div className="decoration-circle circle-one" />
            <div className="decoration-circle circle-two" />
            <span>N.</span>
          </div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gold-icon">▣</div>
            <div>
              <span className="stat-label">TOTAL ACCOUNTS</span>
              <h3>{accounts.length}</h3>
              <p>Linked bank accounts</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green-icon">↗</div>
            <div>
              <span className="stat-label">RECENT ACTIVITY</span>
              <h3>{recentTransactions.length}</h3>
              <p>Latest transactions shown</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon blue-icon">◈</div>
            <div>
              <span className="stat-label">ACCOUNT STATUS</span>
              <h3 className="status-active">Active</h3>
              <p>Your profile is accessible</p>
            </div>
          </div>
        </section>

        <section className="account-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">PERSONAL DETAILS</span>
              <h2>Account Information</h2>
            </div>
            <Link to="/settings" className="text-link">
              Edit Profile →
            </Link>
          </div>

          <div className="account-card">
            <div className="info-item">
              <span className="info-icon">♙</span>
              <div>
                <p>ACCOUNT HOLDER</p>
                <h3>{customer?.fullName || "-"}</h3>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon">✉</span>
              <div>
                <p>EMAIL ADDRESS</p>
                <h3>{customer?.email || "-"}</h3>
              </div>
            </div>

            <div className="info-item">
              <span className="info-icon">☎</span>
              <div>
                <p>PHONE NUMBER</p>
                <h3>{customer?.phone || "-"}</h3>
              </div>
            </div>
          </div>
        </section>

        <section className="quick-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">MANAGE YOUR MONEY</span>
              <h2>Quick Actions</h2>
            </div>
          </div>

          <div className="quick-actions">
            <Link to="/deposit" className="action-card">
              <span className="action-icon deposit-icon">＋</span>
              <span>
                <strong>Deposit Money</strong>
                <small>Add funds to your account</small>
              </span>
              <b>→</b>
            </Link>

            <Link to="/withdraw" className="action-card">
              <span className="action-icon withdraw-icon">－</span>
              <span>
                <strong>Withdraw Money</strong>
                <small>Access your available balance</small>
              </span>
              <b>→</b>
            </Link>

            <Link to="/transfer" className="action-card">
              <span className="action-icon transfer-icon">⇄</span>
              <span>
                <strong>Transfer Money</strong>
                <small>Move funds between accounts</small>
              </span>
              <b>→</b>
            </Link>
          </div>
        </section>

        <section className="transactions">
          <div className="section-heading transactions-heading">
            <div>
              <span className="section-eyebrow">YOUR ACCOUNT ACTIVITY</span>
              <h2>Recent Transactions</h2>
            </div>
            <Link to="/transactions" className="text-link">
              View All →
            </Link>
          </div>

          {recentTransactions.length === 0 ? (
            <div className="empty-note">
              <span>◷</span>
              <h3>No transactions yet</h3>
              <p>Your recent banking activity will appear here.</p>
            </div>
          ) : (
            <div className="transactions-table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>TRANSACTION ID</th>
                    <th>TYPE</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                  </tr>
                </thead>

                <tbody>
                  {recentTransactions.map((transaction) => (
                    <tr key={transaction.transactionId}>
                      <td>
                        <span className="transaction-id">
                          TXN{String(transaction.transactionId).padStart(4, "0")}
                        </span>
                      </td>

                      <td>
                        <span className={`type-badge type-${transaction.transactionType?.toLowerCase()}`}>
                          {formatType(transaction.transactionType)}
                        </span>
                      </td>

                      <td className="transaction-date">
                        {formatDate(transaction.transactionDate)}
                      </td>

                      <td className={getAmountClass(transaction)}>
                        {formatAmount(transaction)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <footer className="dashboard-footer">
          <span>© 2026 NEXORA BANK. ALL RIGHTS RESERVED.</span>
          <span>SECURE DIGITAL BANKING EXPERIENCE</span>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
