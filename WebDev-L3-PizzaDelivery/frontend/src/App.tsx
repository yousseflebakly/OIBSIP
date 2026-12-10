import { useEffect, useState } from "react";
import api from "./services/api";

function App() {
  const [status, setStatus] = useState("Connecting...");

  useEffect(() => {
    api
      .get("/health")
      .then((response) => {
        setStatus(
          response.data.database === "connected"
            ? "All systems connected successfully!"
            : "Database disconnected"
        );
      })
      .catch(() => {
        setStatus("Connection failed");
      });
  }, []);

  return (
    <main>
      <h1>Pizza Delivery Application</h1>
      <p>Oasis Infobyte - Level 3</p>
      <h2>System Status</h2>
      <p>{status}</p>
    </main>
  );
}

export default App;