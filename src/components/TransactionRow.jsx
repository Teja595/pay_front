export default function TransactionRow({ transaction, refresh }) {
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

  const callAction = async (endpoint) => {
    await fetch(`${BACKEND_URL}${endpoint}`, { method: "POST" });
    refresh();
  };

  return (
    <tr>
      <td>
        {transaction.TransactionDate
          ? new Date(transaction.TransactionDate).toLocaleDateString()
          : "—"}
      </td>

      <td>{transaction.Description}</td>

      <td>${transaction.Amount}</td>

      <td>{transaction.MatchedInvoiceID || "—"}</td>

      <td>
        {typeof transaction.ConfidenceScore === "number"
          ? `${transaction.ConfidenceScore.toFixed(1)}%`
          : "—"}
      </td>

      <td>
        {(transaction.Status || "pending").replace("_", " ")}
      </td>

      <td>
        {transaction.Status === "needs_review" && (
          <>
            <button
              onClick={() =>
                callAction(`/api/transactions/${transaction.ID}/confirm`)
              }
            >
              Confirm
            </button>

            <button
              onClick={() =>
                callAction(`/api/transactions/${transaction.ID}/reject`)
              }
            >
              Reject
            </button>
          </>
        )}

        {transaction.Status === "auto_matched" && (
          <button
            onClick={() =>
              callAction(`/api/transactions/${transaction.ID}/confirm`)
            }
          >
            Confirm
          </button>
        )}

        {transaction.Status === "unmatched" && (
          <>
            <button disabled>Find Match</button>

            <button
              onClick={() =>
                callAction(`/api/transactions/${transaction.ID}/external`)
              }
            >
              External
            </button>
          </>
        )}
      </td>
    </tr>
  );
}
