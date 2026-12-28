import { AgentCard } from './AgentCard.jsx';
import { filterAgents } from '../utils/filterAgents.js';

export function AgentList({ agents, query }) {
  const matches = filterAgents(agents, query);
  return (
    <section aria-label="Search results">
      <p className="count">{matches.length} {matches.length === 1 ? 'agent' : 'agents'}</p>
      {matches.length === 0 ? <p className="empty">No matching agents.</p> : (
        <div className="cards">
          {matches.map(agent => <AgentCard key={agent.id} agent={agent} />)}
        </div>
      )}
    </section>
  );
}
