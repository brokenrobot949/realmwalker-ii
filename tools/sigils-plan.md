# Sigils: set bonuses that last (a plan for Rob to read)

Written 11 December 2026, after Rob found that set pieces are replaced by better finds before a set can ever be finished.
Nothing here is built yet. Every number and line below is a proposal; Rob reads it and says what to change.

## The problem

- A set piece has the power of a find at its run's level. A few levels later ordinary finds and the smith beat it, and the game
  puts the better piece on at once (Rob's Phase 1 rule), so the set's bonus is lost.
- Finishing a set means keeping old pieces in the bag for about 33 clears of a dungeon (17 of a raid), by which time the hero has
  moved a region on and the set's run is behind them.
- The simulator says the same: careers that wear what has the most power find 3 set pieces by level 60 (1 to 5), and none of them
  wears two of one set at 60.

## The idea in one paragraph

The enchanter in Millbrook can draw a set piece's **sigil** out of it, for dust. The sigil goes into the hero's **Sigil Book** for
good, and the piece is left as it was (keep wearing it, sell it or salvage it). The hero **carries** up to four sigils, one for each
set slot: helm, armour, gloves, boots. Carried sigils do exactly what worn set pieces do today: two of one set answer its trait in
every run, four add its role and +2% power in its own run. What the hero wears no longer counts toward a set. So gear is chosen for
power, sets are chosen for the run, and nothing has to be carried in the bag.

## The rules

1. **Drawing a sigil.** At the enchanter, every set piece worn or in the bag whose sigil this hero has not drawn has "Draw its
   sigil". The piece is untouched. Not in a run (the enchanter is closed then, as now). A sealed piece is opened first ("Open it
   first.", as the enchanter already says).
2. **The price,** in dust, by the level of the set's run: 10 + 2 x that level for each sigil. The Ashwarden set (level 1) 12 a sigil,
   48 for all four; the Thornwall set (10) 30, 120; the Rimelock set (30) 70, 280; the Watchfire set (60) 130, 520. The keep's
   Runeworks takes its share off, as it does every enchantment. For scale: a typical career gathers about 3,250 dust by level 60.
   Before building, the simulator checks each set's price against the dust a typical hero has at that level; if a full set takes
   more than about a day of morning-and-evening play to afford, the price comes down.
3. **The Sigil Book is the hero's own.** It starts empty for each new hero and empties at the rite, like gear and gold. The
   Bestiary still records every set piece seen by any hero, as an honour only. So the hard rule holds: only rebirth boons carry
   power from one hero to the next.
4. **Carrying.** Four places: helm, armour, gloves, boots, each holding one sigil of that slot from the book, or none. Free to
   change at any time outside a run (like choosing who goes along), so a run's odds never change in the middle of it. One tap
   carries every sigil of a set at once. A newly drawn sigil is carried at once if its place is empty.
5. **What carried sigils do:** exactly today's rules, read from the sigils instead of the pieces worn. Two of one set answer its
   trait, after the companion's answer, never counting twice. Four add the set's role at a rank-1 companion's strength (the
   stronger counting when the companion along has the same role) and +2% power in the set's own run and its Ascended tiers. Two
   sets of two at once still work, as two pairs of pieces worn do now.
6. **No repeated drops.** A set drop is always a slot whose sigil this hero has not drawn, so a full set takes 4 drops: about 16
   clears of a dungeon or 8 of a raid (about 33 and 17 today). Once all four are drawn, drops come in any slot again (still useful
   for their power).
7. **Uncaptured pieces are kept safe** until their sigil is drawn: never auto-salvaged (as now), skipped by the Bag's "salvage
   everything no better than worn" button, and a full bag salvages them last. Once the sigil is drawn the piece is ordinary gear,
   and goes the way any piece does.
8. **Looks don't change.** Carrying sigils draws nothing on the sprite. The set's look is kept in the wardrobe as now, so a hero
   can still show off a full set.
9. **Achievement "Matched"** becomes "Carry all four sigils of one set". Anyone who already earned it keeps it.

## Where it shows

- **The enchanter's tab** in Millbrook: under the weapon and relic, a list of set pieces worn or in the bag with sigils not yet
  drawn, each with its price, and the pieces already drawn marked as such.
- **The Map:** a tile with the others (finds to open, skill points): "2 set pieces to draw." It opens the enchanter.
- **The Hero tab, Gear:** the Sigil Book under the paper doll. Four places with the sigil carried in each, tap one to pick another
  drawn sigil for it, and a row for each set with sigils drawn ("Carry the Rimelock sigils").
- **The run card:** the set's part says how many of its sigils are drawn and carried, with "Carry them" when carrying them would
  help in this run. "Who goes along" counts a carried set's answer, as it counts a worn set's today.
- **The Record's bonuses:** the sets carried, as the "Set:" line does now.
- **The Chronicle:** one line when a sigil is drawn. Carrying sigils writes nothing (it is routine, like who goes along).

## The words (for Rob to read)

- Enchanter, under the weapon and relic: "**Sigils.** The enchanter can draw a set piece's sigil into {first}'s Sigil Book. The
  piece is left as it was."
- Each piece: "{Piece}" with "Draw its sigil: {n} dust" (or "({n} short)"); once done, "Sigil drawn".
- Nothing to draw: "No set pieces with sigils left to draw."
- The Map's tile: "{n} set pieces to draw." / "1 set piece to draw."
- The Chronicle: "{first} had the enchanter draw the sigil from {the piece}: the {Set} {slot} sigil ({n} of 4 drawn)."
- The Sigil Book's heading and line: "**Sigil Book.** {first} carries up to four sigils, one each for helm, armour, gloves and
  boots. Two of one set answer its trait in every run; four add its role, and +2% power in its own run."
- An empty place: "Nothing carried." No sigil of that slot drawn yet: "No {slot} sigil drawn yet."
- A set's row: "Carry the {Set} sigils ({n})". All carried already: "All {n} carried."
- In a run: "Sigils are changed once the run is over."
- The run card's set part (replacing today's "Your Rimelock set: 2 of 4 ..."):
  - none drawn: "No {Set} sigils drawn yet. Two carried answer {trait}; four add {role}, {role words}."
  - some: "{Set} sigils: {d} drawn, {c} carried." then "Two carried answer {trait}." or "Answers {trait}; {role}, {role words}."
  - the drop line: "One clear in four brings one of its pieces (a helm, armour, gloves or boots whose sigil {first} lacks, in their
    own style): Epic, or Legendary at an Ascended tier. A failed run brings none."
  - the button: "Carry them".
- Gear and Bag rows for a set piece: "{Set} set piece, sigil drawn" or "{Set} set piece: the enchanter can draw its sigil".
- The rite's list of what starts over gains "the Sigil Book".
- Achievement Matched: "Carry all four sigils of one set".

## Saves

Save version 21, with its upgrade and a fixture save of version 20 for the checks. Nobody loses anything: on load, every set piece
the hero wears, carries in the bag or has kept in the wardrobe is drawn into the Sigil Book free, and the sigils of the pieces worn
now are carried. So a hero wearing a full set today carries it tomorrow, and a hero who once wore pieces that were since replaced
gets those sigils back.

## Balance: one decision for Rob

Today sets sit above the baseline: every run is tuned for the typical hero who wears no set, and the simulated player never chases
one. With sigils, most players will carry a useful set by mid-game, so they will clear a few points above the targets (a full set
about +4 in its own run, two sigils about +1.5 wherever their trait is).

- **Recommended: leave the targets alone.** Sets become the reward for going back to a run, as a Halfling's luck or a good
  companion is. Nothing is retuned, so every run, chapter, fork and the gold rule stay exactly as reported. The report gains a
  section for a collector: a career that draws every sigil it finds and carries the best sets for each run, and how far above
  the targets it clears.
- Or: retune every run for a hero who collects, so the targets hold for a collector and a player who ignores sets falls below
  them. I don't recommend it: it turns an optional reward into a chore.

The set drops' slot is picked with the game's dice from fewer slots, so the simulated careers will shift slightly (as finds do
after any change to the dice); the checks and report are rerun and every target is checked again.

## Checks

`check.mjs` gains a section: drawing a sigil (price, the Runeworks' share, not in a run, not sealed, not twice); carrying and its
refusals; carried sigils giving exactly today's answers, role and home power, and worn pieces giving none; no repeated drops; the
bag's protection ending once drawn; the book emptying at the rite and power never crossing to the next hero; a run with sigils
carried in one call against a second at a time; the version-20 save upgrading with its sigils drawn and carried; the Chronicle's
line. The existing set checks are rewritten to carry sigils instead of wearing pieces.

## How it is built

One step, pushed live, tested at 375 x 812 in the browser, then a phone test:

1. On the phone, open the enchanter in Millbrook and draw a sigil from a set piece; see the dust go down and the Chronicle line.
2. Open the Hero tab's Gear: the sigil is in the Sigil Book and carried.
3. Replace or salvage that set piece: the sigil stays, and the run card still counts the set.
4. Open the set's own run card: the sigils drawn and carried, and "Carry them" if any are drawn but not carried.
5. If your hero wore set pieces before the update, check their sigils came across free.
