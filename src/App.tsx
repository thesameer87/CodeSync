
import './index.css';

function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', padding: 'var(--space-4)', height: '100%' }}>
      <h1>CodeSync</h1>
      <p style={{ color: 'var(--text-secondary)', marginTop: 'var(--space-2)' }}>
        Sync. Explain. Showcase.
      </p>
      
      <div style={{ marginTop: 'auto', padding: 'var(--space-4)', backgroundColor: 'var(--bg-secondary)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
        <h2 style={{ color: 'var(--success)' }}>Hello World</h2>
        <p>Extension is successfully loaded and running.</p>
      </div>
    </div>
  );
}

export default App;
