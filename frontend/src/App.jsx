import { useMemo, useState } from "react";

const sampleInput = `A->B
A->C
B->D
C->E
E->F
X->Y
Y->Z
Z->X
P->Q
Q->R
G->H
G->H
G->I
hello
1->2
A->`;

function TreeNode({ nodeName, branch }) {
  const children = Object.entries(branch || {});

  return (
    <li>
      <span className="node-chip">{nodeName}</span>
      {children.length > 0 && (
        <ul className="tree-list">
          {children.map(([childName, childBranch]) => (
            <TreeNode key={`${nodeName}-${childName}`} nodeName={childName} branch={childBranch} />
          ))}
        </ul>
      )}
    </li>
  );
}

function parseInputToArray(rawText) {
  const text = rawText.trim();
  if (!text) {
    return [];
  }

  if (text.startsWith("[")) {
    const parsed = JSON.parse(text);
    if (!Array.isArray(parsed)) {
      throw new Error("JSON input must be an array.");
    }
    return parsed.map((item) => String(item));
  }

  return rawText
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0);
}

function normalizeBaseUrl(url) {
  return url.endsWith("/") ? url.slice(0, -1) : url;
}

export default function App() {
  const [inputValue, setInputValue] = useState(sampleInput);
  const [responseData, setResponseData] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const apiBaseUrl = useMemo(() => {
    const envUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
    return normalizeBaseUrl(envUrl);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setResponseData(null);

    let parsedEntries = [];
    try {
      parsedEntries = parseInputToArray(inputValue);
    } catch (error) {
      setErrorMessage(error.message);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiBaseUrl}/bfhl`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ data: parsedEntries })
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "API request failed.");
      }
      setResponseData(payload);
    } catch (error) {
      setErrorMessage(error.message || "Unable to reach API.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <h1>SRM Full Stack Challenge</h1>
        <p>Paste your node list and inspect trees, cycles, invalid entries, duplicates, and summary stats.</p>

        <form onSubmit={handleSubmit} className="input-panel">
          <label htmlFor="node-input">Node List Input</label>
          <textarea
            id="node-input"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Enter one edge per line, comma-separated values, or a JSON array"
            rows={10}
          />
          <button type="submit" disabled={loading}>
            {loading ? "Processing..." : "Submit to /bfhl"}
          </button>
        </form>

        {errorMessage && <div className="error-banner">{errorMessage}</div>}
      </section>

      {responseData && (
        <section className="results-grid">
          <article className="result-card">
            <h2>Identity</h2>
            <p>
              <strong>user_id:</strong> {responseData.user_id}
            </p>
            <p>
              <strong>email_id:</strong> {responseData.email_id}
            </p>
            <p>
              <strong>college_roll_number:</strong> {responseData.college_roll_number}
            </p>
          </article>

          <article className="result-card">
            <h2>Summary</h2>
            <p>
              <strong>Total Trees:</strong> {responseData.summary?.total_trees}
            </p>
            <p>
              <strong>Total Cycles:</strong> {responseData.summary?.total_cycles}
            </p>
            <p>
              <strong>Largest Tree Root:</strong> {responseData.summary?.largest_tree_root || "N/A"}
            </p>
          </article>

          <article className="result-card">
            <h2>Invalid Entries</h2>
            {responseData.invalid_entries?.length ? (
              <ul>
                {responseData.invalid_entries.map((item) => (
                  <li key={`invalid-${item}`}>{item === "" ? "(empty string)" : item}</li>
                ))}
              </ul>
            ) : (
              <p>None</p>
            )}
          </article>

          <article className="result-card">
            <h2>Duplicate Edges</h2>
            {responseData.duplicate_edges?.length ? (
              <ul>
                {responseData.duplicate_edges.map((item) => (
                  <li key={`dup-${item}`}>{item}</li>
                ))}
              </ul>
            ) : (
              <p>None</p>
            )}
          </article>
        </section>
      )}

      {responseData?.hierarchies?.length > 0 && (
        <section className="hierarchy-section">
          <h2>Hierarchies</h2>
          <div className="hierarchy-grid">
            {responseData.hierarchies.map((group, index) => {
              const rootName = Object.keys(group.tree || {})[0];
              const rootBranch = rootName ? group.tree[rootName] : {};
              return (
                <article className="hierarchy-card" key={`group-${group.root}-${index}`}>
                  <header>
                    <h3>Root: {group.root}</h3>
                    {group.has_cycle ? (
                      <span className="status-pill cycle">Cycle Detected</span>
                    ) : (
                      <span className="status-pill tree">Depth: {group.depth}</span>
                    )}
                  </header>

                  {group.has_cycle ? (
                    <p className="cycle-text">
                      This component contains a cycle, so `tree` is returned as an empty object.
                    </p>
                  ) : (
                    <ul className="tree-list">
                      <TreeNode nodeName={rootName} branch={rootBranch} />
                    </ul>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}
    </main>
  );
}

