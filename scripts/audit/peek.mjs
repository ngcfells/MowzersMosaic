import { readFileSync } from 'node:fs';
for (const f of ['relaxing', 'thoughtful', 'challenging', 'extreme']) {
  console.log('==', f);
  const rows = readFileSync(`scripts/audit/out/${f}.jsonl`, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
  for (const r of rows) {
    const c = r.cycles;
    console.log(
      `fits=${r.fits} meas=${r.measuredLevel} att=${r.attempts} gen=${r.genMs}ms clues=${r.clueCount} z=${r.zeros} n9=${r.nines} open=${r.openingMoves}`,
      `S=${r.avgSimple} T1=${r.avgT1} T2=${r.avgT2} rank=${r.rank} stall=${r.anyStall}`,
      `A(s/t1/t2/avoid)=${c.A.simple}/${c.A.t1}/${c.A.t2}/${c.A.avoidableT1 + c.A.avoidableT2}`,
    );
  }
}
