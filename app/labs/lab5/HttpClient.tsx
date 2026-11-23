"use client";
import { useEffect, useState } from "react";
import * as client from "./client";
export default function HttpClient() {
  const [welcomeOnClick, setWelcomeOnClick] = useState("");
  const [welcomeOnLoad, setWelcomeOnLoad] = useState("");
  const [error, setError] = useState("");
  const fetchWelcomeOnClick = async () => {
    try {
      const message = await client.fetchWelcomeMessage();
      setWelcomeOnClick(message);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    }
  };
  useEffect(() => {
    const fetchWelcomeOnLoad = async () => {
      try {
        const welcome = await client.fetchWelcomeMessage();
        setWelcomeOnLoad(welcome);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Request failed");
      }
    };
    fetchWelcomeOnLoad();
  }, []);
  return (
    <div id="wd-http-client">
      <h3>HTTP Client</h3>
      <h4>Requesting on Click</h4>
      <button
        type="button"
        id="wd-fetch-welcome"
        onClick={fetchWelcomeOnClick}
        className="rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Fetch Welcome
      </button>
      <p>
        Response from server: <b>{welcomeOnClick}</b>
      </p>
      <h4>Requesting on Load</h4>
      <p>
        Response from server: <b>{welcomeOnLoad}</b>
      </p>
      {error && <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <hr />
    </div>
  );
}
