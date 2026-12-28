export function AgentCard({ agent }) {
  const name = agent.name ?? 'Unnamed agent';

  return (
    <article className="agent-card">
      <div className="card-top">
        <span className="avatar" aria-hidden="true">{name[0]}</span>
        <span className={'badge ' + (agent.status === 'Active' ? 'active' : '')}>{agent.status}</span>
      </div>
      <h3>{name}</h3>
      <p>{agent.team}</p>
      <small>Agent #{agent.id}</small>
    </article>
  );
}
