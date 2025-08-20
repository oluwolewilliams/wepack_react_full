import * as esbuild from "esbuild-wasm";
import React, { useState, useEffect, useRef } from "react";
import ReactDOM from "react-dom/client";

const el = document.getElementById("root");
if (!el) {
  throw new Error("Root element not found. Make sure <div id='root'></div> exists in index.html");
}
const root = ReactDOM.createRoot(el);

const App: React.FC = () => {
  const initialized = useRef(false);
  const [input, setInput] = useState("");
  const [code, setCode] = useState("");
  const [ready, setReady] = useState(false);

  // Initialize esbuild once
  useEffect(() => {
    (async () => {
      if (initialized.current) return;
      await (esbuild as any).initialize({
        worker: true,
        wasmURL: "/esbuild.wasm", // make sure this file is in your public/ folder
      });
      initialized.current = true;
      setReady(true); // ✅ mark as ready
    })();
  }, []);

  const onClick = async () => {
    if (!initialized.current) return;

    const result = await esbuild.transform(input, {
      loader: "jsx",
      target: "es2015",
    });

    setCode(result.code); // save output code
  };

  return (
    <div style={{ padding: "1rem" }}>
      <h2>Type JSX Below:</h2>
      <textarea
        value={input}
        onChange={(e) => setInput(e.target.value)}
        cols={40}
        rows={10}
        style={{ display: "block", marginBottom: "1rem" }}
      />
      <button onClick={onClick} disabled={!ready}>
        {ready ? "Submit" : "Loading..."}
      </button>

      <h3>Output:</h3>
      <pre
        style={{
          background: "#f4f4f4",
          padding: "1rem",
          borderRadius: "8px",
          whiteSpace: "pre-wrap",
        }}
      >
        {code}
      </pre>
    </div>
  );
};

root.render(<App />);
