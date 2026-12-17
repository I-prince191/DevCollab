const navigation = [
  { label: 'Overview', icon: '◫', active: true },
  { label: 'Collections', icon: '▤' },
  { label: 'Environments', icon: '◇' },
  { label: 'History', icon: '↺' },
]

function App() {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="/" aria-label="DevCollab home">
          <span className="brand-mark">D</span>
          <span>Dev<span className="brand-accent">Collab</span></span>
        </a>

        <button className="workspace-switcher">
          <span className="workspace-avatar">P</span>
          <span className="workspace-copy">
            <strong>Personal workspace</strong>
            <small>Free plan</small>
          </span>
          <span className="muted">⌄</span>
        </button>

        <div className="nav-label">WORKSPACE</div>
        <nav className="navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a className={item.active ? 'nav-item active' : 'nav-item'} href="#" key={item.label}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <a className="nav-item" href="#"><span className="nav-icon">⚙</span>Settings</a>
          <div className="profile">
            <div className="profile-avatar">P</div>
            <div><strong>Developer</strong><small>Personal account</small></div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>Overview</strong></div>
          <div className="topbar-actions">
            <span className="connection"><i /> API service not connected</span>
            <button className="avatar-button" aria-label="Account menu">P</button>
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR API WORKSPACE</p>
              <h1>Good afternoon, developer.</h1>
              <p className="subheading">Build, test and organise your APIs in one place.</p>
            </div>
            <button className="primary-button" disabled title="Request execution will be enabled in Milestone 2">＋ New request <span className="soon">Soon</span></button>
          </div>

          <div className="stats-grid">
            <article className="stat-card"><span className="stat-icon purple">▤</span><span className="stat-label">Collections</span><strong>0</strong><small>Organise your API requests</small></article>
            <article className="stat-card"><span className="stat-icon blue">⌘</span><span className="stat-label">Requests</span><strong>0</strong><small>Your saved endpoints</small></article>
            <article className="stat-card"><span className="stat-icon green">◇</span><span className="stat-label">Environments</span><strong>0</strong><small>Local, development and production</small></article>
          </div>

          <section className="panel quick-panel">
            <div className="panel-heading"><div><h2>Get started</h2><p>Your API workspace is ready to be set up.</p></div><span className="progress-label">Milestone 1 · Foundation</span></div>
            <div className="setup-list">
              <div className="setup-item done"><span className="check">✓</span><div><strong>Project workspace created</strong><small>DevCollab repository and documentation are in place.</small></div><span className="status">Complete</span></div>
              <div className="setup-item"><span className="empty-check" /><div><strong>Connect the backend</strong><small>Spring Boot API and MySQL configuration.</small></div><span className="status pending">In progress</span></div>
              <div className="setup-item"><span className="empty-check" /><div><strong>Build your first API request</strong><small>Coming in Milestone 2.</small></div><span className="status pending">Upcoming</span></div>
            </div>
          </section>

          <section className="panel activity-panel">
            <div className="panel-heading"><div><h2>Recent activity</h2><p>Your latest workspace changes will appear here.</p></div></div>
            <div className="empty-state"><span className="empty-illustration">↗</span><strong>No activity yet</strong><p>Create a collection or save a request to start building your API workspace.</p></div>
          </section>
          <footer>DevCollab <span>·</span> API development, made collaborative.</footer>
        </section>
      </main>
    </div>
  )
}

export default App
