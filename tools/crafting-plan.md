# Crafting at the smith

Planned and built 24 December 2026 (save version 26). Rob approved the plan with one change: **the old piece's upgrades do not carry over.** Later
the same day Rob changed the promise: **beating the best found is a chance, not a guarantee, and the more is spent the likelier it is.** This page now says what was built, and its numbers come from the finished game. The balance report (`sim-report.md`) has the full tables.

## The idea in one paragraph

Once a day, the smith makes one piece for the slot you pick. It may beat the best piece this hero has ever found for that slot. You
choose how much gold and dust to put in: more brings a better chance of that, and better odds of a higher rarity and a stronger piece. It is never Mythic.

It answers two things the measuring showed. **One slot always lags:** at level 40 a hero's weakest piece is about half as strong as
their middle one, and all they can do is wait for luck. **Dust has nowhere to go:** a hero who draws no sigils holds about 2,000 at level 60
and 7,600 by level 100.

## The rules

1. **Where and when.** A Craft section in the smith's tab, from level 10. Like the rest of the smith, it waits while the hero is in a run.
2. **Pick a slot,** any of the seven, then one of three levels of work.
3. **The chance.** Plain work beats the best this hero has found for the slot 40% of the time, fine work 65% and a masterwork 90%. A piece that does has at least 5%
   more base power and never a lower rarity. One that falls short is of the best's own rarity, with 75% to 100% of its base power. With nothing found for a slot
   yet, any piece does. "Found" means from anywhere: questing, runs, the shop, or a piece reforged. Selling or salvaging the best one does not lower the bar.
4. **It starts fresh, at +0.** Nothing moves across from the old piece: a new relic has a random property of its own, and other pieces have none. If the new
   piece is stronger already, it goes on. If not, it waits in the bag, and the smith shows both side by side: base power, power now and power at +5, with how many
   upgrades it needs to pass the old one and what they cost.
5. **Nothing is destroyed.** The old piece keeps its upgrades and goes to the bag. A crafted piece with more base power than what is worn is safe from the salvage buttons and from a full bag; one that fell short is not, and
   its card offers its salvage at once.
6. **One craft a day,** new at midnight, when the Daily Decree changes. Days missed do not save up.
7. **There is a top.** The smith's best is the strongest Legendary a dungeon in the hero's best zone could drop. When nothing the smith
   makes could beat what you have, the slot says so and takes no payment.
8. **Mythic stays with the Forgotten Beyond.** A Mythic weapon is stronger than the smith's top, so its slot closes by itself.
9. **Its own dice.** The result is fixed for that hero and that craft, so reloading cannot change it, and crafting changes no other find or roll.

A crafted piece is drawn and named like any piece of its rarity, so it needs no new art. It can be upgraded, reforged once and enchanted. It
belongs to no set. It goes with its hero at the rite, so no power crosses to the next one.

## What it costs, and the odds

The price follows the rarity of the piece to beat. Gold is in hours of the best zone's gold, like the smith's other prices.

| Best found | Plain work | Fine work | Masterwork |
| --- | --- | --- | --- |
| Common | 0.1 hours, 20 dust | 0.2 hours, 40 dust | 0.4 hours, 80 dust |
| Uncommon | 0.2 hours, 50 dust | 0.4 hours, 100 dust | 0.8 hours, 200 dust |
| Rare | 0.5 hours, 120 dust | 1 hour, 240 dust | 2 hours, 480 dust |
| Epic | 1 hour, 250 dust | 2 hours, 500 dust | 4 hours, 1,000 dust |
| Legendary | 2 hours, 400 dust | 4 hours, 800 dust | 8 hours, 1,600 dust |

| | Plain work | Fine work | Masterwork |
| --- | --- | --- | --- |
| Beats the best found | 40% | 65% | 90% |
| When it does: one rarity up | 5% | 20% | 40% |
| Two rarities up | never | 3% | 10% |
| Its power | one roll | the better of two | the best of four |

If a rarity could not beat the old piece, its share goes to the next one up. A Tiefling's 10% off and the Decree's prices apply to the gold.

**A level-40 hero** whose best gloves are Epic with 50 base power (the last three columns are for a piece that beats them):

| | Price | Beats them | Epic (53 to 67) | Legendary (76 to 114) | On average |
| --- | --- | --- | --- | --- | --- |
| Plain work | 1,725 gold, 250 dust | 40% | 95% | 5% | 62, up 24% |
| Fine work | 3,450 gold, 500 dust | 65% | 77% | 23% | 71, up 43% |
| Masterwork | 6,900 gold, 1,000 dust | 90% | 50% | 50% | 85, up 71% |

**A level-60 hero** whose best is already a Legendary with 98 base power gets a Legendary from 103 to 138 when the craft beats it, 121, 126 or
131 on average. Near the top it is the chance, not the size of the gain, that the extra spending buys.

## Why one a day

I first let heroes craft as often as they could pay. Two things went wrong:

- **Cheap work always won.** Each craft has to beat the last, so four plain crafts in a row end up stronger than one masterwork. Spending more
  was never the right choice, which is the opposite of what you asked for.
- **It ran away.** At those first, lower prices heroes made about 18 pieces by level 60 and had 14% more power.

With one a day, each craft counts. (That was measured when every craft beat the last. With a chance instead, the limit still keeps a hero from rolling plain
work until it lands.)

## What it does to the game

Morning-and-evening heroes who craft every day, against the same heroes never crafting (90 each to level 60, 36 each for a month):

| | Without | With crafting |
| --- | --- | --- |
| Pieces made by level 60, and worn there | none | 7, and 1 |
| Hero's power at level 40 and 60 | | 0.1% and 0.8% more (too close to call) |
| Hero's power at level 80 and 100 | | 6% and 14% more |
| Runs cleared on the way to 60 | 76% | 75% (too close to call) |
| Level 60 reached | day 7.19 | day 7.18 |
| Most gold held to 60, in hours (the rule is 3) | 1.0 | 0.9 |
| Dust held at level 60 and 100 | 2,000 and 7,700 | 500 and 1,000 |
| After a month: World Boss rung 5 | 65% | 84% |
| World Boss rung 8 | 27% | 60% |
| World Boss rung 11, the last | 1% | 26% |
| The Shattered Throne at Ascended I | 78% | 89% |
| The Shattered Throne at Ascended II | 1% | 33% |

Up to level 60 it is a gamble on a weak slot that leaves the game no easier. Heroes who save for masterworks come out best there: two or three pieces, 2% more
power. After 60 it opens doors that were nearly shut.

**How often it lands.** In play the three levels of work beat the best found as often as the card says: 40%, 65% and 94% of the crafts in the report, and 92% of 636
masterworks made by other heroes to be sure of the last one.

**The class forks.** Every pair stays within the 3% for a first hero who crafts (widest 2.7%) and for a later one at the far end (every boon twice, the keep at 7; widest 2.6%).
The first version of this page had three pairs just outside. That came from a slip in the measuring as well as from the guarantee: every hero in that survey had the same crafting luck. Each now
has their own.

**Sigils, the Arena and duels** were measured too. Heroes who also draw every sigil can still pay for about 6 crafts by level 60, and the Arena and duels hardly change: the tenth duel is won 76% of the time
at level 60, against 75%.

## How it looks

- **The smith's tab** gets a switch at the top: **Upgrade** (today's list) and **Craft**. Below seven upgrade rows, crafting would be lost.
- **Craft** shows the seven slots as tiles, as on the Hero tab, each with its best base power. A slot at the top is dimmed. The weakest
  slot is marked, as the likeliest pick.
- **Tap a slot:** the piece to beat, then the three levels of work, each with its chance to beat it, its price, and what it comes to when it does.
- **Pay,** and the piece comes off the anvil in the same reveal as opening a find, with the light for Epic and better.
- **A dot on the Smith tab** while today's craft is unused and the hero can pay for one. No tile on the Map, since a daily one would nag.

## The vows

- **The Plain Blade** and **the Empty Purse:** any craft breaks them, and the smith asks first.
- **The First Blade** and **the Threadbare:** crafting does not break them. The piece waits in the bag, and putting it on is what asks. This differs from the first
  plan, which had the craft itself ask.

## The words

- The section: "Pick a slot, and the smith tries to beat the best {first} has ever found for it. The more you spend, the better the odds. One try a day. The
  piece starts at +0 and needs upgrades of its own."
- The piece to beat: "Best found: Epic Riveted Coif, 50 base power."
- Used today: "The forge is cooling. The smith makes one piece a day; come back after midnight."
- A slot at the top: "Nothing the smith can make would beat this."
- The reveal: "Off the anvil: {piece}." and for Epic or better, "The sparks are still falling: {piece}."
- A craft that falls short: "It falls short: {piece}." and "It does not beat the best {first} has found, at {n} base power."
- The Chronicle: "The smith made {first} {a piece}, better than any they had found ({gold} gold, {dust} dust)." A highlight when Legendary. Or: "The smith made {first} {a piece}, but it fell short
  of the best they had found ({gold} gold, {dust} dust)."

# What Rob decided

1. One craft a day.
2. The old piece's upgrades do **not** move across. A crafted piece needs its own, and the comparison of base power shows why it is the better one to keep.
3. The runs' difficulty is left alone.
4. The top is the best a dungeon in the hero's best zone could drop.
5. After it was built: beating the best found is not guaranteed; a more expensive craft has the better odds of it.
