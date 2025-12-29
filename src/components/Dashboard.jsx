import { useEffect, useState } from "react";
import TransactionRow from "./TransactionRow";

export default function Dashboard({ batchId }) {
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const [cursorStack, setCursorStack] = useState([]);
  const [currentCursor, setCurrentCursor] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  const [stats, setStats] = useState({
    total: 0,
    auto_matched: 0,
    needs_review: 0,
    unmatched: 0,
    confirmed: 0,
  });

const fetchTransactions = async (cursor = null, status = statusFilter, search = searchQuery) => {
  setLoading(true);
  let url = `${BACKEND_URL}/api/reconciliation/${batchId}/transactions?limit=50`;
  if (cursor) url += `&cursor=${cursor}`;
  if (status !== "all") url += `&status=${status}`;
  if (search) url += `&search=${encodeURIComponent(search)}`;

  const res = await fetch(url);
  const data = await res.json();

  setTransactions(data.items|| []);
  setNextCursor(data.next_cursor);
  setHasMore(data.has_more);
  setStats(data.stats);
  setLoading(false);
};
useEffect(() => {
  const handler = setTimeout(() => {
    setDebouncedSearch(searchQuery);
  }, 300); // wait 300ms after typing stops

  return () => clearTimeout(handler);
}, [searchQuery]);

// fetch whenever debouncedSearch changes
useEffect(() => {
  fetchTransactions(null, statusFilter, debouncedSearch);
}, [debouncedSearch, statusFilter]);


useEffect(() => {
  if (!batchId) return;
  setCursorStack([]);
  setCurrentCursor(null);
  fetchTransactions(null, statusFilter, searchQuery);
}, [batchId, statusFilter]);

  const handleNext = () => {
    if (!hasMore || !nextCursor) return;
    setCursorStack((prev) => [...prev, currentCursor]);
    setCurrentCursor(nextCursor);
    fetchTransactions(nextCursor);
  };

  const handlePrev = () => {
    if (cursorStack.length === 0) return;
    const newStack = [...cursorStack];
    const prevCursor = newStack.pop();
    setCursorStack(newStack);
    setCurrentCursor(prevCursor);
    fetchTransactions(prevCursor);
  };

  // ===== Bulk Actions =====
  const handleBulkConfirm = async () => {
    await fetch(`${BACKEND_URL}/api/transactions/bulk-confirm`, {
      method: "POST",
      body: JSON.stringify({ batch_id: batchId }),
      headers: { "Content-Type": "application/json" },
    });
    fetchTransactions(currentCursor); // refresh
  };

  const handleExportUnmatched = () => {
    const url = `${BACKEND_URL}/api/reconciliation/${batchId}/export-unmatched`;
    window.open(url, "_blank"); // download CSV
  };

  if (loading) return <p>Loading transactions...</p>;

  return (
    <div style={{ padding: "20px" }}>
      <h1>Reconciliation Dashboard</h1>

      {/* Summary Cards */}
     <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
  <div>Total Transactions: {stats.total} (${stats.total_amount})</div>
  <div>Auto-Matched: {stats.auto_matched_count} (${stats.auto_matched_sum})</div>
  <div>Needs Review: {stats.needs_review_count} (${stats.needs_review_sum})</div>
  <div>Unmatched: {stats.unmatched_count} (${stats.unmatched_sum})</div>
  <div>Confirmed: {stats.confirmed_count} (${stats.confirmed_sum})</div>
</div>


      {/* Bulk Actions */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <button onClick={handleBulkConfirm}>Confirm All Auto-Matched</button>
        <button onClick={handleExportUnmatched}>Export Unmatched</button>
      </div>

      {/* Status Tabs */}
      <div style={{ display: "flex", gap: "5px", marginBottom: "15px" }}>
        {["all", "auto_matched", "needs_review", "unmatched", "confirmed", "external"].map(
          (s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              style={{ fontWeight: statusFilter === s ? "bold" : "normal" }}
            >
              {s.replace("_", " ")}
            </button>
          )
        )}
      </div>
{/* Search Bar */}
<div style={{ marginBottom: "15px" }}>
  <input
    type="text"
    placeholder="Search transactions..."
    value={searchQuery}
    onChange={(e) => {
      setSearchQuery(e.target.value)
    }}
    style={{ padding: "5px", width: "300px" }}
  />
</div>
      {/* Transaction Table */}
      <table border="1" cellPadding="5" cellSpacing="0">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Matched To</th>
            <th>Confidence</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length ? (
            transactions.map((tx) => (
              <TransactionRow
                key={tx.ID}
                transaction={tx}
                refresh={() => fetchTransactions(currentCursor)}
              />
            ))
          ) : (
            <tr>
              <td colSpan="7" style={{ textAlign: "center" }}>
                No transactions found
              </td>
            </tr>
          )}
        </tbody>
      </table>



      {/* Pagination */}
      <div style={{ marginTop: "12px", display: "flex", gap: "10px" }}>
        <button onClick={handlePrev} disabled={cursorStack.length === 0 || loading}>
          Prev
        </button>
        <button onClick={handleNext} disabled={!hasMore || loading}>
          Next
        </button>
      </div>
    </div>
  );
}
