// Moves one item to sit after "prevId" (or before "nextId") and renumbers the list.
export function moveItem(list, id, prevId, nextId) {
  const moved = list.find((x) => x.id === id);
  const rest = list.filter((x) => x !== moved);
  let at = rest.length;
  if (prevId) at = rest.findIndex((x) => x.id === prevId) + 1;
  else if (nextId) at = rest.findIndex((x) => x.id === nextId);
  rest.splice(at, 0, moved);
  return rest.map((x, order) => ({ ...x, order }));
}
