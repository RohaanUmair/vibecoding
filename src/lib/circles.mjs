// Each edge points from a teacher to a learner. Keep one concrete skill per edge.
export function discover(id, people) {
  const learners = new Map();
  for (const p of people)
    for (const name of p.learn) {
      const skill = name.trim().toLowerCase();
      if (!learners.has(skill)) learners.set(skill, []);
      learners.get(skill).push(p.id);
    }
  const graph = new Map();
  for (const p of people) {
    const edges = new Map();
    for (const skill of p.teach) {
      for (const next of learners.get(skill.trim().toLowerCase()) || []) {
        if (next !== p.id && !edges.has(next)) edges.set(next, skill);
      }
    }
    graph.set(p.id, edges);
  }
  const cycles = new Map();
  for (const [b, first] of graph.get(id) || []) {
    for (const [c, second] of graph.get(b)) {
      const third = graph.get(c).get(id);
      if (!third) continue;
      const trio = [id, b, c].sort((x, y) => x - y).join(":");
      const members = [
        { student: id, skill: first },
        { student: b, skill: second },
        { student: c, skill: third },
      ];
      const distinct = new Set(members.map((m) => m.skill.toLowerCase())).size;
      if (!cycles.has(trio) || cycles.get(trio).distinct < distinct)
        cycles.set(trio, { trio, members, distinct });
    }
  }
  return [...cycles.values()].sort((a, b) => b.distinct - a.distinct);
}
