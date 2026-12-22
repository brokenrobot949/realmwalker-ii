// The skill trees on the Hero tab (Phase 4, step 4): a tree for each class of the hero's line, newest first. Each has
// three branches of five ranks (at rank 3 the player picks one of two versions), the class's signature move (at 5 points
// in the tree) and, in a level-40 tree, its capstone (at 10). Points are spent one at a time, never in a run; the temple
// in Millbrook unbinds them all. The free points of levels 62 to 72 are said once, above the trees, and take any +1. The rules are in js/skills.js, the trees in data/skills.js.

import { CLASSES } from '../../data/classes.js';
import { TREES } from '../../data/skills.js';
import { SKILLS, MAX_RANK, FORK_AT, MOVE_POINTS, CAPSTONE_POINTS, treesOf, tierOf, treeSize, rankOf, forkOf, spentIn, pointsLeft,
  pointsEarned, pointsToSpend, pointsWaiting, learnBlocked, fxWords, branchNow, ownLeft, freeLeft, FREE_FROM } from '../skills.js';
import { el, btn } from './dom.js';
import { firstName } from '../chronicle.js';
import { waxed } from './seal.js';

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
        return waxed(pickBtn, hero, 'learn');
      })));
    return row;
  }
  const next = r + 1 < FORK_AT ? fxWords(b.base) : fxWords(v.fx);
  const blocked = busy || learnBlocked(hero, id);
  row.append(el('div', { className: 'sk-next' },
    el('span', { className: 'sk-hint', textContent: r + 1 < FORK_AT ? `Rank ${r + 1}: ${next}${r + 1 === FORK_AT - 1 ? '; at rank 3, pick a way' : ''}.` : `Rank ${r + 1}: another ${next}.` }),
    waxed(btn('+1', () => app.learn(id, ''), 'btn sk-up', { disabled: !!blocked, attrs: { 'aria-label': `Train ${b.name} to rank ${r + 1}` } }), hero, 'learn')));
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
        waxed(btn('Learn', () => app.learn(id, ''), 'btn sk-up', { disabled: !!blocked }), hero, 'learn')));
}

// The whole card. `busy`: the hero is in a run, so nothing can be learned until it is over.
export function skillsCard(save, app) {
  const hero = save.hero, busy = save.activity.kind === 'run';
  const left = pointsToSpend(hero), waiting = pointsWaiting(hero);
  const head = el('p', { className: 'sk-head' }, el('b', { textContent: 'Skills' }),
    el('span', { textContent: left ? `: ${plural(left, 'point')} to spend` : '' }));
  // the free points past level 60 (Rob's option A): any tree of the line takes them
  const free = freeLeft(hero) && left ? Math.min(freeLeft(hero), left) : 0;
  const freeNote = free ? `${plural(free, 'free point')}, earned past level 60, can go into any of ${firstName(hero)}'s trees.`
    : tierOf(hero.cls) === 2 && hero.level < 72 ? `From level ${FREE_FROM} to 72, each point is free: it can go into any of ${firstName(hero)}'s trees, so no hero fills them all.` : '';
  const note = busy && left ? `${hero.name} is in a run: points can be spent once it is over.`
    : !treesOf(hero).some((t) => pointsEarned(hero.level, tierOf(t))) ? `The first skill point comes at level 2, then one every two levels. Skills work only in runs.`
      : 'Skills work only in runs. The temple in Millbrook can unbind them all, to spend again.';
  const trees = [...treesOf(hero)].reverse().map((tree) => {
    const t = TREES[tree], spent = spentIn(hero, tree);
    const earned = Math.min(pointsEarned(hero.level, tierOf(tree)), treeSize(tree));
    const open = earned > 0 || spent > 0;
    const part = el('details', { className: 'sk-tree', attrs: tree === hero.cls || pointsLeft(hero, tree) ? { open: '' } : {} },
      el('summary', {}, el('b', { textContent: `${CLASSES[tree].name}` }),
        el('span', { textContent: ` · ${spent} of ${treeSize(tree)}${ownLeft(hero, tree) ? ` · ${ownLeft(hero, tree)} to spend` : free && pointsLeft(hero, tree) ? ' · free points' : ''}` })));
    if (!open) {
      part.append(el('p', { className: 'sk-hint', textContent: `Points for this tree come from level ${CLASSES[tree].level + (tierOf(tree) ? 0 : 2)}.` }));
    }
    part.append(...t.branches.map((b) => branchRow(hero, b.id, app, busy)), specialRow(hero, t.move.id, app, busy, MOVE_POINTS));
    if (t.capstone) part.append(specialRow(hero, t.capstone.id, app, busy, CAPSTONE_POINTS));
    return part;
  });
  const fork = CLASSES[hero.cls].level < 40 && waiting
    ? el('p', { className: 'sk-hint', textContent: `${plural(waiting, 'point')} earned for the next class's tree wait until ${hero.name} evolves.` }) : null;
  return el('div', { className: 'sk-card' }, head, el('p', { className: 'sub', textContent: note }), fork,
    freeNote ? el('p', { className: free ? 'sk-free' : 'sk-hint', textContent: freeNote }) : null, ...trees);
}
