"use strict";
// Read-only inventory of built-in GLSL parts. No registration, migration or rendering.
// Run: node tools/effect-creator/component-reuse-audit.cjs
function audit(C) {
  const definitions = C.definitions();
  const groups = new Map();
  for (const d of definitions) {
    if (!d.body || C.isComposite(d)) continue;
    // Exact body and ordered dependencies, with matching parameter schema.
    // Ignore defaults only for finding configurable variants; preserve all other fields.
    const key = JSON.stringify([d.body, d.dependencies, d.view, d.duration,
      d.params.map(({default: ignored, ...p}) => p)]);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(d);
  }
  const id = d => d.id + "@" + d.version;
  const symbol = d => "part_" + d.id.replace(/-/g, "_") + "_v" + d.version;
  const exact = [], configurable = [];
  const variants = [{}, {x:-.2, y:.1, endX:.3, endY:.2, arc:.2, arcX:.1,
    rotation:90, flipX:true, flipY:true, scale:.7, speed:1.3,
    tint:"#8040c0", tintMix:.45, opacity:.7}];
  function compare(a,b) {
    let checks = 0, equal = true;
    for (const view of ["TOP","SIDE"].filter(v => a.view === "BOTH" || a.view === v)) {
      for (const changes of variants) {
        const params = Object.fromEntries(a.params.map(p => [p.id,p.default]));
        const build = d => {
          const c = C.create(d.duration,view);
          c.parts = [{...C.instance(d.id,"audit",0,d.duration,d.version), ...changes, params:{...params}}];
          const roundtrip = C.validate(JSON.parse(JSON.stringify(c)));
          return C.compile(roundtrip).source.replaceAll(symbol(d),"part_AUDIT");
        };
        const matches = build(a) === build(b);
        equal = equal && matches;
        checks++;
      }
    }
    return {from:id(a), to:id(b), checks, equal};
  }
  for (const group of groups.values()) {
    if (new Set(group.map(d => d.id)).size < 2) continue;
    const defaults = new Map();
    for (const d of group) {
      const key = JSON.stringify(d.params);
      if (!defaults.has(key)) defaults.set(key, []);
      defaults.get(key).push(d);
    }
    for (const subset of defaults.values()) {
      if (new Set(subset.map(d => d.id)).size < 2) continue;
      exact.push({parts:subset.map(id), comparisons:subset.slice(1).map(d => compare(subset[0],d))});
    }
    if (defaults.size > 1) {
      configurable.push({parts:group.map(id), comparisons:group.slice(1).map(d => compare(group[0],d)),
        differingDefaults:group[0].params.filter(p => group.some(d => d.params.find(a => a.id === p.id).default !== p.default)).map(p => p.id)});
    }
  }
  return {definitions:definitions.length, distinctIds:new Set(definitions.map(d => d.id)).size,
    exact, configurable,
    comparisonCount:[...exact,...configurable].flatMap(g => g.comparisons).reduce((n,c)=>n+c.checks,0),
    allSourceComparisonsEqual:[...exact,...configurable].every(g => g.comparisons.every(c => c.equal))};
}
module.exports = {audit};
if (require.main === module) {
  const result = audit(require("./effect-components.js"));
  console.log(JSON.stringify(result,null,2));
  if (!result.allSourceComparisonsEqual) process.exitCode = 1;
}
