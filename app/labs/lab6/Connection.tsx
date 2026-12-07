"use client";
import { useState } from "react";
import * as client from "./client";
export default function Connection() {
  const [status, setStatus] = useState<client.ConnectionStatus | null>(null);
  const [error, setError] = useState("");
  const readStatus = async () => {
    try {
      setStatus(await client.fetchStatus());
      setError("");
    } catch {
      setStatus(null);
      setError("Unable to reach the server");
    }
  };
  return (
    <div id="wd-lab6-connection" className="mb-6">
      <h3 className="text-xl font-semibold">MongoDB connection</h3>
      <p className="my-2">
        The Express server reads <code>DATABASE_CONNECTION_STRING</code> and reports its database
        connection at{" "}
        <a
          id="wd-lab6-status-link"
          href={`${client.LAB6_API}/status`}
          className="text-blue-700 underline"
          target="_blank"
          rel="noreferrer"
        >
          {`${client.LAB6_API}/status`}
        </a>
        .
      </p>
      <button
        type="button"
        id="wd-lab6-read-status"
        onClick={() => void readStatus()}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Read connection status
      </button>
      {error && <p className="mt-2 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      {status ? (
        <pre id="wd-lab6-status" className="mt-2 rounded bg-neutral-100 p-2 text-sm">
          {JSON.stringify(status, null, 2)}
        </pre>
      ) : (
        !error && <p className="mt-2 text-sm text-neutral-600">Click to read the connection status.</p>
      )}
    </div>
  );
}
