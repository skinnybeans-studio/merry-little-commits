export const flows={
 web:[['Browser','Click Save. Set pending state and send PATCH /agents/42.'],['API','Route the request and parse the JSON against the contract.'],['Backend','Authenticate, authorize and validate the mutation.'],['Database','Commit the allowed mutation and return the persisted record.'],['Interface','Render the confirmed result; on failure show an error and reconcile optimistic state.']],
 repo:[['README','Find setup, scripts and service boundaries.'],['Route','Find the screen using visible text or a route entry.'],['Imports','Follow dependencies into components, hooks and services.'],['Tests & owners','Find neighboring tests and check ownership before editing.']],
 ship:[['Push','A remote branch advances. CI can build and run tests.'],['Review','A maintainer checks behavior, scope and evidence in the PR.'],['Merge','The target branch integrates reviewed changes.'],['Deploy','An artifact runs in staging or production. Smoke test it.'],['Release','Expose the feature, inspect telemetry, and roll back or disable if needed.']],
 stack:[['HTML','Defines the input and its accessible label.'],['CSS','Styles layout and focus without owning search behavior.'],['JavaScript','Handles typing and derives matches.'],['TypeScript','Checks expected shapes during development.'],['React','Re-renders the UI from state and props.'],['Framework','May supply routes, bundling and server rendering.']],
 js:[['Request','await fetch("/agents") waits for a response in this async function.'],['Check','if (!res.ok) throw new Error("Could not load agents").'],['Parse','const agents = await res.json(); validate external data.'],['Filter','agents.filter(agent => matches(agent, query)) keeps matching entries.']],
 test:[['Unit','Pass data to the predicate; assert results for case, whitespace and null.'],['Integration','Type a query, see expected cards, then clear the input.'],['End to end','Exercise the real browser flow against a controlled service.'],['Smoke','Validate the deployed app and inspect logs and metrics.']]
};
export const files={
 'package.json':['Tooling and dependencies','{ "scripts": { "dev": "vite" }, "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" } }'],
 'App.tsx':['Owns query state and derives the filtered view.',`function App() {
  const [query, setQuery] = useState('');
  const agents = useAgents();
  return <>
    <SearchBar value={query} onChange={setQuery} />
    <AgentList agents={filterAgents(agents, query)} />
  </>;
}`],
 'components/SearchBar.tsx':['Displays the current query and forwards input events.',`function SearchBar({ value, onChange }) {
  return <label>Search agents
    <input value={value}
      onChange={event => onChange(event.target.value)} />
  </label>;
}`],
 'components/AgentList.tsx':['Receives the derived array as props and maps it to keyed rows.',`function AgentList({ agents }) {
  return agents.length
    ? agents.map(agent => <AgentCard key={agent.id} agent={agent} />)
    : <p>No matching agents</p>;
}`],
 'components/AgentCard.tsx':['Renders one record; does not own the search filter.',`function AgentCard({ agent }) {
  return <article>{agent.name ?? 'Unnamed agent'}</article>;
}`],
 'hooks/useAgents.ts':['Subscribes to request state. In a real app, distinguish loading, error and success.',`function useAgents() {
  const result = useQuery({ queryKey: ['agents'], queryFn: getAgents });
  return result.data ?? [];
}`],
 'services/agents.ts':['Owns the network boundary. This example omits runtime schema validation.',`async function getAgents() {
  const res = await fetch('/api/agents');
  if (!res.ok) throw new Error('Agent request failed');
  return res.json();
}`]
};
export const starter="function filterAgents(agents, query) {\n  return agents.filter(agent => agent.name.includes(query));\n}";
export const agents=[{id:'1',name:'Atlas'},{id:'2',name:'Beacon'},{id:'3',name:null}];
export const cases=[
 {label:'Mixed case',agents,query:'ATLAS',expected:[agents[0]]},
 {label:'Trim surrounding spaces',agents,query:'  beacon  ',expected:[agents[1]]},
 {label:'Blank search restores all',agents,query:'   ',expected:agents},
 {label:'Null name does not crash',agents,query:'xyz',expected:[]},
 {label:'Empty result set',agents:[],query:'atlas',expected:[]},
];
export const stages=[
 ['Issue','Product · issue tracker','Write observable acceptance criteria for case, spaces, null names and clearing.','Accept ticket','Start by editing the first component you see','That skips the evidence you need to locate the owner.'],
 ['Explore','Contributor · source search','Trace SearchBar → App → predicate → AgentList.','Identify the predicate as owner','Change shared AgentCard','AgentCard displays one record and cannot own filtering.'],
 ['Branch','Contributor · Git','Branch from updated main so work stays isolated.','git switch -c fix/agent-search','Commit directly to protected main','A review branch isolates the patch.'],
 ['Implement','Contributor · editor','Make the narrow change in the code lab and save a passing run.','Apply the tested change','Rewrite every component','The rewrite introduces risk beyond the ticket.'],
 ['Debug','Contributor · DevTools','Reproduce the original exception using a record whose name is null.','Trace input and failing string call','Hide the empty list','Hiding the symptom leaves the original exception.'],
 ['Test','Contributor · test runner','Check behavior against fixtures and save passing results from the code lab.','Record passing cases','Rely on a screenshot','A screenshot cannot verify null or mixed-case behavior.'],
 ['Commit','Contributor · Git','Inspect the diff and record a scoped snapshot.','git commit -m "Fix agent search normalization"','Commit credentials and temp files','Review what is staged first.'],
 ['Push','Contributor · remote','Update the remote review branch.','git push -u origin fix/agent-search','Force push main','Push the scoped branch so review can start.'],
 ['Open PR','Contributor · code review','Describe intent, scope, evidence and known limits.','Open PR against main','Open a PR with no context','Reviewers need expected behavior and evidence.'],
 ['Review','Simulated reviewer · PR comments','“What happens when the query is blank and a record has no name? Please show evidence.”','Acknowledge and verify blank-search case','Dismiss because CI is green','Review is asking about coverage, not just status.'],
 ['Revise','Contributor · code review','Write a response explaining the blank-query behavior and the evidence.','Save review response','Resolve without answering','The reviewer needs a reproducible answer.'],
 ['Merge','Maintainer · protected branch','Assume review approval and checks pass in this simulation.','Merge the approved patch','Bypass branch checks','Required review and checks are integration gates.'],
 ['Deploy','Release system · staging','Place the built artifact into a simulated staging environment.','Deploy to staging','Roll out to every user immediately','Validate the artifact in staging first.'],
 ['Validate','Contributor · monitoring','Simulated staging returns the expected results for case, blanks and nulls. Explain how to verify and roll back in your teach-back.','Record staging checks','Assume deploy equals validation','Verify behavior and health before declaring success.']
];
export const scenarios={
 git:['Both branches change the same label. One clarifies the scope; the other adds the team name. Git stops with a conflict.',[['Keep only yours','You lost the other engineer’s product intent. Inspect both diffs.'],['Combine intent and rerun checks','Resolved: compare against the common ancestor, incorporate both requirements and test.'],['Force push','That changes remote history and does not resolve the integration problem.']]],
 debug:['The fixture works. A production-shaped payload contains { "name": null }; the Console shows a TypeError.',[['Inspect request and paused stack','Network: 200 with a null field. Breakpoint: name is null at .includes(). The API returned successfully but the UI assumed a string.'],['Retry indefinitely','A retry returns the same shape; gather evidence before treating it as transient.'],['Change layout','The exception occurs before layout; CSS cannot repair the failed string call.']]],
 feature:['The new search looks right, but an unrelated team page loses its shared Card title.',[['Trace consumers','The shared Card API changed. Restore it and update only the search predicate.'],['Approve the diff','The unrelated page remains broken. Review the shared API change.']]],
 test:['The PR check fails on an empty query, even though typing works locally.',[['Reproduce the failing fixture','You discover clearing should return all records, including unnamed ones. Add that fixture to local verification.'],['Delete the test','You removed the signal without understanding the regression.']]],
 ship:['Staging returns 403; the change works locally. In production a flag rollout also raised errors.',[['Compare staging permissions and disable the production flag','You isolate the environment difference while containing impact. Verify telemetry recovers before retrying.'],['Rebuild the same source and hope','You changed neither authorization nor rollout exposure.']]]
};
