const overlap = (have, wanted) =>
  have.filter((skill) =>
    wanted.some((x) => x.toLowerCase() === skill.toLowerCase()),
  );
export function rank(me, students) {
  if (!me) return students;
  return students
    .filter((p) => p.id !== me?.id)
    .map((p) => {
      const give = overlap(me.teach, p.learn),
        get = overlap(p.teach, me.learn);
      const score = Math.round(
        50 *
          (give.length / (p.learn.length || 1) +
            get.length / (me.learn.length || 1)),
      );
      return {
        ...p,
        give,
        get,
        score,
        mutual: Boolean(give.length && get.length),
      };
    })
    .sort((a, b) => Number(b.mutual) - Number(a.mutual) || b.score - a.score);
}
