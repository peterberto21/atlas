import { COUNTRIES, COUNTRY_BY } from '../src/engine/countries.ts';
import { LAB_PUZZLES, computeRankingOrder } from '../src/data/labPuzzles.ts';
import { shortestDistance } from '../src/engine/graph.ts';

let errors = 0;
function check(cond: boolean, msg: string) {
  if (!cond) {
    console.error('FAIL:', msg);
    errors++;
  }
}

for (const p of LAB_PUZZLES) {
  if (p.type === 'logic') {
    const matches = COUNTRIES.filter((c) => p.conditions.every((cond) => cond.check(c)));
    check(
      matches.length === 1 && matches[0].code === p.answerCode,
      `Lab Logic ${p.id}: expected unique match [${p.answerCode}], got [${matches.map((m) => m.code).join(', ')}]`,
    );
  } else if (p.type === 'odd') {
    check(p.options.includes(p.answerCode), `Lab Odd ${p.id}: answerCode ${p.answerCode} not in options`);
  } else if (p.type === 'map') {
    check(Boolean(COUNTRY_BY[p.answerCode]), `Lab Map ${p.id}: unknown answerCode`);
  } else if (p.type === 'ranking') {
    const ordered = computeRankingOrder(p.countries, p.metric);
    check(ordered.length === p.countries.length, `Lab Ranking ${p.id}: invalid ordering`);
    console.log(`Ranking ${p.id} (${p.metric}):`, ordered.join(' > '));
  } else if (p.type === 'border_sieve') {
    const matches = COUNTRIES.filter(
      (c) =>
        p.mustBorder.every((req) => c.borders.includes(req)) &&
        !(p.mustNotBorder ?? []).some((ban) => c.borders.includes(ban)),
    );
    check(
      matches.length === 1 && matches[0].code === p.answerCode,
      `Lab BorderSieve ${p.id}: expected unique match [${p.answerCode}], got [${matches.map((m) => m.code).join(', ')}]`,
    );
  } else if (p.type === 'coord_hunt') {
    const target = COUNTRY_BY[p.answerCode];
    check(
      Boolean(target && Number.isFinite(target.capital.lat) && Number.isFinite(target.capital.lng)),
      `Lab CoordHunt ${p.id}: invalid answerCode/capital coords for ${p.answerCode}`,
    );
  } else if (p.type === 'stat_match') {
    const codes = p.pairs.map((pr) => pr.code);
    check(
      codes.length === 4 &&
        new Set(codes).size === 4 &&
        p.pairs.every((pr) => Boolean(COUNTRY_BY[pr.code]) && pr.clueIt.length > 0 && pr.clueEn.length > 0),
      `Lab StatMatch ${p.id}: invalid 4-country pairs`,
    );
  }
}

// Verify sample Borderlink across all 5 difficulties
for (const d of ['easy', 'medium', 'hard', 'expert', 'impossible'] as const) {
  const dist = shortestDistance('PRT', d === 'easy' ? 'DEU' : d === 'medium' ? 'POL' : d === 'hard' ? 'TUR' : d === 'expert' ? 'IND' : 'MYS');
  check(dist > 0, `Borderlink sample ${d} invalid distance`);
}

console.log(`Lab & engine verification complete. Errors: ${errors}`);
if (errors > 0) process.exit(1);
