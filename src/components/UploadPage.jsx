import { useEffect, useState } from "react";

export default function UploadPage({ onUploadComplete }) {
  const [file, setFile] = useState(null);
  const [batchId, setBatchId] = useState(null);
  const [progress, setProgress] = useState(null);
  const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;

  const handleUpload = async () => {
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch(`${BACKEND_URL}/api/reconciliation/upload`, {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Upload failed");

      const data = await res.json();
      setBatchId(data.batch_id);
      setProgress({ percent: 0, processed: 0, total: 0, status: "processing" });
    } catch (err) {
      console.error(err);
      alert("Upload failed");
    }
  };

  // Polling batch progress
  useEffect(() => {
    if (!batchId) return;

    const interval = setInterval(async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/reconciliation/${batchId}`);
        const data = await res.json();

        const percent = data.total
          ? Math.floor((data.processed_count / data.total) * 100)
          : 0;

        setProgress({
          percent,
          processed: data.processed_count,
          total: data.total,
          status: data.status,
        });

        if (data.status === "completed") {
          clearInterval(interval);
          onUploadComplete(batchId);
        }
      } catch (err) {
        console.error("Error fetching batch progress:", err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [batchId, onUploadComplete]);

  return (
    <div style={{ padding: "20px", maxWidth: "500px" }}>
      <h1>Upload Bank Transactions</h1>

      {!batchId && (
        <>
          <input
            type="file"
            onChange={(e) => setFile(e.target.files[0])}
            style={{ marginBottom: "10px" }}
          />
          <br />
          <button onClick={handleUpload}>Upload</button>
        </>
      )}

      {progress && (
        <div style={{ marginTop: "20px" }}>
          <p>
            {progress.status === "completed"
              ? "Upload completed!"
              : `Processing ${progress.processed} of ${progress.total} rows`}
          </p>

          <div
            style={{
              width: "100%",
              height: "25px",
              background: "#eee",
              borderRadius: "4px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${progress.percent}%`,
                height: "100%",
                background: "blue",
                color: "white",
                textAlign: "center",
                lineHeight: "25px",
              }}
            >
              {progress.percent}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
