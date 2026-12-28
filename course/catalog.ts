import definition from "./catalog.json" with { type: "json" };

// IDs are one-based and permanent. Only positions in arrays are zero-based.
export function indexCatalog(config: typeof definition) {
  const { stages, subjects, areas, researchRounds } = config;
  const count = subjects.length;
  const known = (id: number) => Number.isInteger(id) && id >= 1 && id <= count;
  const areaKeys = new Set(areas.map((a) => a.key));
  if (!count || !stages.length || stages.at(-1)?.through !== count)
    throw Error("The last stage must end at the last subject");
  for (const [i, stage] of stages.entries()) {
    if (
      !known(stage.through) ||
      (i && stage.through <= stages[i - 1].through) ||
      !stage.name.trim() ||
      !stage.goal.trim() ||
      new Set(stage.ontology).size !== stage.ontology.length
    )
      throw Error("Invalid stage " + stage.name);
  }
  if (new Set(stages.map((s) => s.name)).size !== stages.length)
    throw Error("Duplicate stage name");
  for (const [i, s] of subjects.entries()) {
    if (s.id !== i + 1)
      throw Error("Expected consecutive subject ID " + (i + 1));
    if (!Number.isInteger(s.baseLessons) || s.baseLessons < 1)
      throw Error("Invalid base lesson count for subject " + s.id);
    if (
      !s.areas.length ||
      new Set(s.areas).size !== s.areas.length ||
      s.areas.some((key) => !areaKeys.has(key))
    )
      throw Error("Invalid score areas for subject " + s.id);
  }
  for (const { key, paper } of areas) {
    if (
      areaKeys.size !== areas.length ||
      !known(paper) ||
      !subjects.some((s) => s.areas.includes(key))
    )
      throw Error("Invalid score area " + key);
  }
  if (
    researchRounds.length !== 6 ||
    researchRounds.some(
      (id, i) => !known(id) || (i && id < researchRounds[i - 1]),
    )
  )
    throw Error("Invalid research round order");

  const ends = stages.map((s) => s.through);
  const capstones = ends.map((id) => id + "-cap-0");
  const finalCapstone = capstones.at(-1)!;
  const projects = subjects.flatMap(({ id }) => [
    id + "-project-0",
    ...(ends.includes(id) ? [id + "-cap-0"] : []),
  ]);
  const inventions = ends.map((id) => id + "-invention");
  return {
    ...config,
    count,
    ends,
    projects,
    inventions,
    finalCapstone,
    stageFor(id: number) {
      if (!known(id)) throw Error("Unknown subject " + id);
      return ends.findIndex((end) => end >= id);
    },
    replayIds(id: string) {
      if (id === finalCapstone) return inventions;
      const stage = capstones.indexOf(id);
      return stage === -1 ? [] : [inventions[stage]];
    },
  };
}

export const catalog = indexCatalog(definition);
