export async function getAgents(source, signal) {
  const response = await fetch(import.meta.env.BASE_URL + 'fixtures/' + source + '.json', { signal });
  if (!response.ok) throw new Error('Request failed (' + response.status + ')');
  return response.json();
}
