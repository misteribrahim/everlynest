// Pin imports with very little text stay out of search results until you add more in /admin.
export function isThin(p) {
  if (!p.pinId) return false;
  const text = [p.intro, ...(p.items || []).flat()].join(' ');
  return text.split(/\s+/).filter(Boolean).length < 60;
}
