"use client";
import { useState } from "react";
const SYMBOLS: Record<string, string> = { add: "+", subtract: "-", multiply: "×", divide: "÷" };
const field = "mb-2 block rounded border border-neutral-300 px-2 py-1";
export default function CalculatorNextWebApiClient() {
  const [a, setA] = useState("3");
  const [b, setB] = useState("5");
  const [operation, setOperation] = useState("add");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const calculate = async (op = operation) => {
    setError("");
    setResult("");
    try {
      const params = new URLSearchParams({ a, b, operation: op });
      const response = await fetch(`/api/lab5/calculator?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? `HTTP ${response.status}`);
        return;
      }
      setResult(`${data.a} ${SYMBOLS[data.operation]} ${data.b} = ${data.result}`);
    } catch {
      setError("Unable to reach /api/lab5/calculator");
    }
  };
  return (
    <div id="wd-calculator-next-web-api">
      <h3>Calculator (Next.js Web API)</h3>
      <label htmlFor="wd-calculator-a">A:</label>
      <input id="wd-calculator-a" className={field} placeholder="A" value={a} onChange={(e) => setA(e.target.value)} />
      <label htmlFor="wd-calculator-b">B:</label>
      <input id="wd-calculator-b" className={field} placeholder="B" value={b} onChange={(e) => setB(e.target.value)} />
      <label htmlFor="wd-calculator-operation">Operation:</label>
      <select
        id="wd-calculator-operation"
        className={field}
        value={operation}
        onChange={(e) => {
          setOperation(e.target.value);
          calculate(e.target.value);
        }}
      >
        <option value="add">+</option>
        <option value="subtract">-</option>
        <option value="multiply">×</option>
        <option value="divide">÷</option>
        <option value="power">^ (unsupported, shows the error)</option>
      </select>
      <button
        type="button"
        id="wd-calculator-calculate"
        onClick={() => calculate()}
        className="mb-2 rounded bg-blue-600 px-3 py-1.5 text-sm text-white"
      >
        Calculate
      </button>
      <input id="wd-calculator-result" className={field} readOnly value={result} placeholder="Result" />
      {error && <p className="rounded bg-red-100 px-3 py-2 text-red-800">{error}</p>}
      <hr />
    </div>
  );
}
