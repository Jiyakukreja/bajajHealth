import { useState } from 'react'

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:3001";

const DEFAULT_INPUT = `A->B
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

function TreeNode({ nodeKey, children }) {
  const childEntries = Object.entries(children || {});

  return (
    <div className="tree-node">
      <div className="tree-node-row">
        <span className="node-pill">{nodeKey}</span>
      </div>
      {childEntries.length > 0 && (
        <div className="tree-children">
          {childEntries.map(([key, value]) => (
            <TreeNode key={key} nodeKey={key} children={value} />
          ))}
        </div>
      )}
    </div>
  )
}

function HierarchyCard({ h }) {
  const isCycle = Boolean(h.has_cycle);

  return (
    <article className={`hierarchy-card ${isCycle ? 'is-cycle' : 'is-tree'}`}>
      <div className="hierarchy-header">
        <span className="hierarchy-root">{h.root}</span>
        <span className={`badge ${isCycle ? 'cycle' : 'tree'}`}>
          {isCycle ? 'CYCLE !' : 'TREE'}
        </span>
        {typeof h.depth === 'number' && <span className="depth-badge">depth {h.depth}</span>}
      </div>
      <div className="hierarchy-body">
        {isCycle ? (
          <p className="cycle-msg">Cyclic group - no tree structure available</p>
        ) : (
          Object.entries(h.tree || {}).map(([key, value]) => (
            <TreeNode key={key} nodeKey={key} children={value} />
          ))
        )}
      </div>
    </article>
  )
}

function IdentityStrip({ data }) {
  return (
    <div className="identity-strip">
      <div className="identity-pill">user_id <span>{data.user_id}</span></div>
      <div className="identity-pill">email_id <span>{data.email_id}</span></div>
      <div className="identity-pill">roll_number <span>{data.college_roll_number}</span></div>
    </div>
  )
}

function SummaryRow({ summary }) {
  return (
    <div className="summary-row">
      <div className="summary-card trees">
        <div className="label">Trees</div>
        <div className="value">{summary.total_trees}</div>
      </div>
      <div className="summary-card cycles">
        <div className="label">Cycles</div>
        <div className="value">{summary.total_cycles}</div>
      </div>
      <div className="summary-card largest">
        <div className="label">Largest Root</div>
        <div className="value">{summary.largest_tree_root || '-'}</div>
      </div>
    </div>
  )
}

function ResultsSection({ result }) {
  return (
    <section className="results">
      <IdentityStrip data={result} />
      <SummaryRow summary={result.summary} />

      <div>
        <h2 className="section-title">Hierarchies</h2>
        <div className="results">
          {result.hierarchies.map((hierarchy) => (
            <HierarchyCard key={hierarchy.root} h={hierarchy} />
          ))}
        </div>
      </div>

      {result.invalid_entries.length > 0 && (
        <div className="alert warning">
          <strong>Invalid entries</strong>
          <div className="entries">{result.invalid_entries.join(', ')}</div>
        </div>
      )}

      {result.duplicate_edges.length > 0 && (
        <div className="alert info">
          <strong>Duplicate edges</strong>
          <div className="entries">{result.duplicate_edges.join(', ')}</div>
        </div>
      )}
    </section>
  )
}

export default function App() {
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  async function handleSubmit() {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const lines = input
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const response = await fetch(`${API_URL}/bfhl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: lines })
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message || 'Request failed');
    } finally {
      setLoading(false);
    }
  }

  function handleClear() {
    setInput('');
    setResult(null);
    setError(null);
  }

  return (
    <div className="app">
      <header className="header">
        <h1>BFHL Explorer</h1>
        <p>Hierarchy Analyzer - Chitkara Full Stack Challenge</p>
      </header>

      <div className="input-card">
        <label>Node edges</label>
        <textarea
          className="textarea"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="A->B"
          spellCheck={false}
        />
        <div className="btn-row">
          <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
            {loading ? <><span className="spinner" /> Processing...</> : 'Analyze ->'}
          </button>
          <button className="btn-ghost" onClick={handleClear}>Clear</button>
        </div>
      </div>

      {error && (
        <div className="alert error" style={{ marginTop: '1.25rem' }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {result && <ResultsSection result={result} />}
    </div>
  )
}
