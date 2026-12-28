export function filterAgents(agents, query) {
  if (query === '') return agents;

  const searchText = query.toLowerCase();

  return agents.filter(agent => {
    if (typeof agent.name !== 'string') return false;
    return agent.name.toLowerCase().includes(searchText);
  });
}
