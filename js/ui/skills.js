// The skill trees on the Hero tab (Phase 4, step 4): a tree for each class of the hero's line, newest first. Each has
// three branches of five ranks (at rank 3 the player picks one of two versions), the class's signature move (at 5 points
// in the tree) and, in a level-40 tree, its capstone (at 10). Points are spent one at a time, never in a run; the temple
// in Millbrook unbinds them all. The rules are in js/skills.js, the trees in data/skills.js.

import { CLASSES } from '../../data/classes.js';
import { TREES } from '../../data/skills.js';
import { SKILLS, MAX_RANK, FORK_AT, MOVE_POINTS, CAPSTONE_POINTS, treesOf, tierOf, treeSize, rankOf, forkOf, spentIn, pointsLeft,
  pointsEarned, pointsToSpend, pointsWaiting, learnBlocked, fxWords, branchNow } from '../skills.js';
import { el, btn } from './dom.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// The rank pips: five, a gap before the fork.
const pips = (rank) => el('span', { className: 'sk-pips', attrs: { 'aria-label': `rank ${rank} of ${MAX_RANK}` } },
  ...Array.from({ length: MAX_RANK }, (_, i) => el('i', { className: (i < rank ? 'on' : '') + (i === FORK_AT - 1 ? ' fork' : '') })));

function branchRow(hero, id, app, busy) {
  const b = SKILLS[id], r = rankOf(hero, id), pick = forkOf(hero, id), v = b[pick];
  const now = branchNow(hero, id);
  const row = el('div', { className: 'sk-row' + (r ? ' has' : '') },
    el('p', { className: 'sk-name' }, el('b', { textContent: b.name }), v ? el('span', { textContent: ` · ${v.name}` }) : null, pips(r)),
    now ? el('p', { className: 'sk-now', textContent: `Now: ${now}.` }) : null);
  if (r >= MAX_RANK) return row;
  // at the fork: the two versions, each a button; before or after it: one button for the next rank
  if (r + 1 === FORK_AT && !pick) {
    row.append(el('p', { className: 'sk-hint', textContent: 'Rank 3 picks one of two ways for ranks 3 to 5, each rank:' }),
      el('div', { className: 'sk-fork' }, ['a', 'b'].map((p) => {
        const blocked = busy || learnBlocked(hero, id, p);
        const pickBtn = btn('', () => app.learn(id, p), 'btn sk-pick', { disabled: !!blocked });
        pickBtn.append(el('b', { textContent: b[p].name }), el('small', { textContent: fxWords(b[p].fx) }));
        return pickBtn;
      })));
    return row;
  }
  const next = r + 1 < FORK_AT ? fxWords(b.base) : fxWords(v.fx);
  const blocked = busy || learnBlocked(hero, id);
  row.append(el('div', { className: 'sk-next' },
    el('span', { className: 'sk-hint', textContent: r + 1 < FORK_AT ? `Rank ${r + 1}: ${next}${r + 1 === FORK_AT - 1 ? '; at rank 3, pick a way' : ''}.` : `Rank ${r + 1}: another ${next}.` }),
    btn('+1', () => app.learn(id, ''), 'btn sk-up', { disabled: !!blocked, attrs: { 'aria-label': `Train ${b.name} to rank ${r + 1}` } })));
  return row;
}

function specialRow(hero, id, app, busy, need) {
  const s = SKILLS[id], has = rankOf(hero, id) > 0;
  const spent = spentIn(hero, s.tree);
  const blocked = busy || learnBlocked(hero, id);
  return el('div', { className: `sk-row sk-${s.kind}` + (has ? ' has' : '') },
    el('p', { className: 'sk-name' }, el('span', { className: 'sk-kind', textContent: s.kind === 'move' ? 'Move' : 'Capstone' }), el('b', { textContent: ` ${s.name}` })),
    el('p', { className: 'sk-now', textContent: s.text }),
    has ? el('p', { className: 'sk-hint', textContent: 'Learned.' })
      : el('div', { className: 'sk-next' },
        el('span', { className: 'sk-hint', textContent: spent < need ? `Opens at ${need} points in this tree (${spent} so far).` : 'One point.' }),
        btn('Learn', () => app.learn(id, ''), 'btn sk-up', { disabled: !!blocked })));
}

// The whole card. `busy`: the hero is in a run, so nothing can be learned until it is over.
export function skillsCard(save, app) {
  const hero = save.hero, busy = save.activity.kind === 'run';
  const left = pointsToSpend(hero), waiting = pointsWaiting(hero);
  const head = el('p', { className: 'sk-head' }, el('b', { textContent: 'Skills' }),
    el('span', { textContent: left ? `: ${plural(left, 'point')} to spend` : '' }));
  const note = busy && left ? `${hero.name} is in a run: points can be spent once it is over.`
    : !treesOf(hero).some((t) => pointsEarned(hero.level, tierOf(t))) ? `The first skill point comes at level 2, then one every two levels. Skills work only in runs.`
      : 'Skills work only in runs. The temple in Millbrook can unbind them all, to spend again.';
  const trees = [...treesOf(hero)].reverse().map((tree) => {
    const t = TREES[tree], spent = spentIn(hero, tree);
    const earned = Math.min(pointsEarned(hero.level, tierOf(tree)), treeSize(tree));
    const open = earned > 0 || spent > 0;
    const part = el('details', { className: 'sk-tree', attrs: tree === hero.cls || pointsLeft(hero, tree) ? { open: '' } : {} },
      el('summary', {}, el('b', { textContent: `${CLASSES[tree].name}` }),
        el('span', { textContent: ` · ${spent} of ${treeSize(tree)}${pointsLeft(hero, tree) ? ` · ${pointsLeft(hero, tree)} to spend` : ''}` })));
    if (!open) {
      part.append(el('p', { className: 'sk-hint', textContent: `Points for this tree come from level ${CLASSES[tree].level + (tierOf(tree) ? 0 : 2)}.` }));
    }
    part.append(...t.branches.map((b) => branchRow(hero, b.id, app, busy)), specialRow(hero, t.move.id, app, busy, MOVE_POINTS));
    if (t.capstone) part.append(specialRow(hero, t.capstone.id, app, busy, CAPSTONE_POINTS));
    return part;
  });
  const fork = CLASSES[hero.cls].level < 40 && waiting
    ? el('p', { className: 'sk-hint', textContent: `${plural(waiting, 'point')} earned for the next class's tree wait until ${hero.name} evolves.` }) : null;
  return el('div', { className: 'sk-card' }, head, el('p', { className: 'sub', textContent: note }), fork, ...trees);
}
