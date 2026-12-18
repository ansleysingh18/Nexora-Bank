
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Transactions.css";

function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const response = await fetch(
          "http://localhost:8081/api/transactions/my-transactions",
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          if (response.status === 401 || response.status === 403) {
            navigate("/login", { replace: true });
            return;
          }
          throw new Error("Unable to load transactions.");
        }

        const data = await response.json();
        setTransactions(data);
      } catch (err) {
        setError(err.message || "Something went wrong.");
      } finally {
        setLoading(false);
      }
    };

    fetchTransactions();
  }, [navigate]);

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatAmount = (transaction) => {
    const amount = Number(transaction.amount || 0);
    const type = transaction.transactionType;
    const description = (transaction.description || "").toLowerCase();

    const isNegative =
      type === "WITHDRAW" ||
      (type === "TRANSFER" && description.startsWith("transfer to"));

    const sign = isNegative ? "- " : "+ ";

    return (
      sign +
      "₹" +
      amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    );
  };

  const formatType = (type) => {
    const types = {
      DEPOSIT: "Deposit",
      WITHDRAW: "Withdrawal",
      TRANSFER: "Transfer",
      INTEREST: "Interest",
    };

    return types[type] || type;
  };

  const getTypeClass = (type) => {
    return (type || "").toLowerCase();
  };

  const totalTransactions = transactions.length;

  const totalDeposits = transactions
    .filter((t) => t.transactionType === "DEPOSIT" || t.transactionType === "INTEREST")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  const totalWithdrawals = transactions
    .filter((t) => t.transactionType === "WITHDRAW")
    .reduce((sum, t) => sum + Number(t.amount || 0), 0);

  return (
    <div className="transactions-page">
      <header className="transactions-header">
        <Link to="/dashboard" className="transactions-brand">
          <span className="transactions-brand-icon">N.</span>
          <span>NEXORA<span className="brand-light">.</span></span>
        </Link>

        <Link to="/dashboard" className="transactions-back">
          ← Dashboard
        </Link>
      </header>

      <main className="transactions-main">
        <section className="transactions-heading">
          <div>
            <p className="transactions-label">ACCOUNT OVERVIEW</p>
            <h1>Transaction History</h1>
            <p className="transactions-subtitle">
              Track and review all your banking activities in one place.
            </p>
          </div>

          <div className="history-secure">
            <span>✦</span> Secure Banking
          </div>
        </section>

        <section className="transaction-stats">
          <div className="transaction-stat-card">
            <div className="stat-top">
              <span>Total Transactions</span>
              <span className="stat-icon">↔</span>
            </div>
            <h2>{loading ? "—" : totalTransactions}</h2>
            <p>Recorded activities</p>
          </div>

          <div className="transaction-stat-card">
            <div className="stat-top">
              <span>Total Credits</span>
              <span className="stat-icon credit-icon">↗</span>
            </div>
            <h2 className="credit-text">
              {loading
                ? "—"
                : `₹${totalDeposits.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </h2>
            <p>Deposits and interest</p>
          </div>

          <div className="transaction-stat-card">
            <div className="stat-top">
              <span>Total Withdrawals</span>
              <span className="stat-icon debit-icon">↙</span>
            </div>
            <h2 className="debit-text">
              {loading
                ? "—"
                : `₹${totalWithdrawals.toLocaleString("en-IN", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`}
            </h2>
            <p>Withdrawn amount</p>
          </div>
        </section>

        <section className="transactions-panel">
          <div className="transactions-panel-heading">
            <div>
              <h2>All Transactions</h2>
              <p>Your account activity and payment records</p>
            </div>
            <span className="record-count">
              {transactions.length} Records
            </span>
          </div>

          <div className="transactions-table-wrapper">
            <table className="transactions-table">
              <thead>
                <tr>
                  <th>TRANSACTION ID</th>
                  <th>TYPE</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="5" className="table-message">
                      Loading transactions...
                    </td>
                  </tr>
                ) : error ? (
                  <tr>
                    <td colSpan="5" className="table-message error-message">
                      {error}
                    </td>
                  </tr>
                ) : transactions.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="table-message">
                      No transactions found.
                    </td>
                  </tr>
                ) : (
                  transactions.map((transaction) => {
                    const negative =
                      transaction.transactionType === "WITHDRAW" ||
                      (transaction.transactionType === "TRANSFER" &&
                        (transaction.description || "")
                          .toLowerCase()
                          .startsWith("transfer to"));

                    return (
                      <tr key={transaction.transactionId}>
                        <td className="transaction-id">
                          TXN{String(transaction.transactionId).padStart(4, "0")}
                        </td>

                        <td>
                          <span className={`transaction-type ${getTypeClass(transaction.transactionType)}`}>
                            <span className="type-dot"></span>
                            {formatType(transaction.transactionType)}
                          </span>
                        </td>

                        <td className="transaction-date">
                          {formatDate(transaction.transactionDate)}
                        </td>

                        <td className={`transaction-amount ${negative ? "amount-debit" : "amount-credit"}`}>
                          {formatAmount(transaction)}
                        </td>

                        <td>
                          <span className="transaction-status">
                            <span className="status-dot"></span>
                            Completed
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {!loading && !error && transactions.length > 0 && (
            <div className="transactions-footer">
              Showing {transactions.length} transaction records
              <span>All transactions are securely recorded.</span>
            </div>
          )}
        </section>

        <footer className="transactions-page-footer">
          <span>© 2026 NEXORA BANK</span>
          <span>Secure • Simple • Smart Banking</span>
        </footer>
      </main>
    </div>
  );
}

export default Transactions;
