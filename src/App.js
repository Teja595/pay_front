import { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import UploadPage from "./components/UploadPage";
import Dashboard from "./components/Dashboard";

function App() {
  const [batchId, setBatchId] = useState(null);

  return (
    <Router>
      <Routes>
        <Route path="/reconciliation/new" element={<UploadPage />} />
        <Route path="/reconciliation/:batchId" element={<Dashboard />} />
        <Route
          path="/"
          element={
            batchId ? (
              <Dashboard batchId={batchId} />
            ) : (
              <UploadPage onUploadComplete={setBatchId} />
            )
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
