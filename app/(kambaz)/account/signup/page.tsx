"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { emptyUser, useAccountContext } from "../AccountContext";
import * as client from "../client";
const field = "mb-2 w-full rounded border border-neutral-300 px-3 py-2";
export default function Signup() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [verify, setVerify] = useState("");
  const [role, setRole] = useState("STUDENT");
  const [error, setError] = useState("");
  const { setCurrentUser } = useAccountContext();
  const router = useRouter();
  const signup = async () => {
    if (!username || !password) {
      setError("Username and password are required");
      return;
    }
    if (password !== verify) {
      setError("Passwords do not match");
      return;
    }
    try {
      const { _id: _ignored, ...defaults } = emptyUser;
      void _ignored;
      const current = await client.signup({ ...defaults, username, password, role });
      setCurrentUser(current);
      router.push("/account/profile");
    } catch (error) {
      setError(client.errorMessage(error, "Unable to sign up"));
    }
  };
  return (
    <div id="wd-signup-screen" className="max-w-sm">
      <h1 className="mb-3 text-2xl font-semibold">Sign up</h1>
      {error && <p className="mb-2 rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <input
        id="wd-username"
        placeholder="username"
        className={`wd-username ${field}`}
        value={username}
        onChange={(e) => setUsername(e.target.value)}
      />
      <input
        id="wd-password"
        placeholder="password"
        type="password"
        className={`wd-password ${field}`}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <input
        placeholder="verify password"
        type="password"
        className={`wd-password-verify ${field}`}
        value={verify}
        onChange={(e) => setVerify(e.target.value)}
      />
      <label htmlFor="wd-signup-role" className="mb-1 block text-sm">
        Account type
      </label>
      <select
        id="wd-signup-role"
        className={field}
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        <option value="STUDENT">Student</option>
        <option value="FACULTY">Faculty</option>
      </select>
      <button
        type="button"
        onClick={signup}
        id="wd-signup-btn"
        className="mb-2 block w-full rounded bg-blue-600 px-3 py-2 text-center text-white"
      >
        Sign up
      </button>
      <Link href="/account/signin" id="wd-signin-link" className="text-blue-600 underline">
        Sign in
      </Link>
    </div>
  );
}
