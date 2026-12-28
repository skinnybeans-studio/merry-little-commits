import { useEffect, useState } from 'react';
import { getAgents } from './data/getAgents.js';
import { AgentList } from './components/AgentList.jsx';
import { ResultsBoundary } from './components/ResultsBoundary.jsx';

export function App() {
  const [source, setSource] = useState('sample');
  const [query, setQuery] = useState('');
  const [result, setResult] = useState({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    getAgents(source, controller.signal).then(
      agents => {
        if (!controller.signal.aborted) setResult({ status: 'ready', agents });
      },
      error => {
        if (!controller.signal.aborted) setResult({ status: 'error', message: error.message });
      },
    );
    return () => controller.abort();
  }, [source]);

  function changeSource(event) {
    setSource(event.target.value);
    setQuery('');
    setResult({ status: 'loading' });
  }

  return (
    <main>
      <header>
        <p className="eyebrow">FIELDWORK / DAY 03</p>
        <h1>Agent Directory</h1>
        <p className="intro">Find agents across your workspace.</p>
      </header>
      <div className="toolbar">
        <label className="search">
          Search agents
          <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Try Atlas" />
        </label>
        <button type="button" onClick={() => setQuery('')} disabled={!query}>Clear</button>
        <label>
          Data source
          <select value={source} onChange={changeSource}>
            <option value="sample">Sample data</option>
            <option value="imported">Imported data</option>
          </select>
        </label>
      </div>
      {result.status === 'loading' && <p role="status">Loading agents…</p>}
      {result.status === 'error' && <p role="alert" className="error">{result.message}</p>}
      {result.status === 'ready' && (
        <ResultsBoundary key={query}>
          <AgentList agents={result.agents} query={query} />
        </ResultsBoundary>
      )}
    </main>
  );
}
