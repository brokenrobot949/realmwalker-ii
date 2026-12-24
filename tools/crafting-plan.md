# Crafting at the smith

Planned and built 24 December 2026 (save version 26). Rob approved the plan with one change: **the old piece's upgrades do not carry over.** This
page now says what was built, and its numbers come from the finished game. The balance report (`sim-report.md`) has the full tables.

## The idea in one paragraph

Once a day, the smith makes one piece for the slot you pick. It always beats the best piece this hero has ever found for that slot. You
choose how much gold and dust to put in: more brings better odds of a higher rarity and a stronger piece. It is never Mythic.

It answers two things the measuring showed. **One slot always lags:** at level 40 a hero's weakest piece is about half as strong as
their middle one, and all they can do is wait for luck. **Dust has nowhere to go:** a hero who draws no sigils holds about 2,000 at level 60
and 7,600 by level 100.

## The rules

1. **Where and when.** A Craft section in the smith's tab, from level 10. Like the rest of the smith, it waits while the hero is in a run.
2. **Pick a slot,** any of the seven, then one of three levels of work.
3. **The promise.** The new piece has at least 5% more base power than the best this hero has found for the slot, and never a lower rarity.
   "Found" means from anywhere: questing, runs, the shop, or a piece reforged. Selling or salvaging the best one does not lower the bar.
4. **It starts fresh, at +0.** Nothing moves across from the old piece: a new relic has a random property of its own, and other pieces have none. If the new
   piece is stronger already, it goes on. If not, it waits in the bag, and the smith shows both side by side: base power, power now and power at +5, with how many
   upgrades it needs to pass the old one and what they cost.
5. **Nothing is destroyed.** The old piece keeps its upgrades and goes to the bag. A crafted piece waiting in the bag is safe from the salvage buttons and from a full bag.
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
| One rarity up | 5% | 20% | 40% |
| Two rarities up | never | 3% | 10% |
| Its power | one roll | the better of two | the best of four |

If a rarity could not beat the old piece, its share goes to the next one up. A Tiefling's 10% off and the Decree's prices apply to the gold.

**A level-40 hero** whose best gloves are Epic with 50 base power:

| | Price | Epic (53 to 67) | Legendary (76 to 114) | On average |
| --- | --- | --- | --- | --- |
| Plain work | 1,725 gold, 250 dust | 95% | 5% | 62, up 24% |
| Fine work | 3,450 gold, 500 dust | 77% | 23% | 71, up 43% |
| Masterwork | 6,900 gold, 1,000 dust | 50% | 50% | 85, up 71% |

**A level-60 hero** whose best is already a Legendary with 98 base power always gets a Legendary, from 103 to 138. The averages are 121, 126
and 131. The nearer a piece is to the top, the less the extra spending adds. The card shows the average so nobody pays for nothing.

## Why one a day

I first let heroes craft as often as they could pay. Two things went wrong:

- **Cheap work always won.** Each craft has to beat the last, so four plain crafts in a row end up stronger than one masterwork. Spending more
  was never the right choice, which is the opposite of what you asked for.
- **It ran away.** At those first, lower prices heroes made about 18 pieces by level 60 and had 14% more power.

With one a day, each craft counts. Heroes in the trial used all three levels of work.

## What it does to the game

Morning-and-evening heroes who craft every day, against the same heroes never crafting (90 each to level 60, 36 each for a month):

| | Without | With crafting |
| --- | --- | --- |
| Pieces made by level 60, and worn there | none | 7, and 2 |
| Hero's power at level 40, 60, 80 and 100 | | 3%, 3%, 6% and 17% more |
| Runs cleared on the way to 60 | 76% | 77% (too close to call) |
| Level 60 reached | day 7.19 | day 7.20 |
| Most gold held to 60, in hours (the rule is 3) | 1.0 | 0.9 |
| Dust held at level 60 and 100 | 2,000 and 7,700 | 500 and 1,200 |
| After a month: World Boss rung 5 | 65% | 84% |
| World Boss rung 8 | 27% | 61% |
| World Boss rung 11, the last | 1% | 25% |
| The Shattered Throne at Ascended I | 78% | 89% |
| The Shattered Throne at Ascended II | 1% | 30% |

Up to level 60 it mends a weak slot without making the game easier. After 60 it opens doors that were nearly shut.

**The class forks.** For a first hero who crafts every pair stays within the 3% (widest 2.3%). For a later hero at the far end (every boon twice, the keep at
7, crafting daily) three pairs are just outside: Paladin and Dragoon 3.3%, Warlord and Raider 3.2%, Assassin and Shadowdancer 3.2%. The class bonuses were left alone: the
first two pairs lean the other way for a hero who does not craft, so moving a bonus would only move the gap.

**Sigils, the Arena and duels** were measured too. Heroes who also draw every sigil can still pay for about 6 crafts by level 60, and the Arena and duels change little: the tenth duel is won 80% of the time
at level 60, against 75%.

## How it looks

- **The smith's tab** gets a switch at the top: **Upgrade** (today's list) and **Craft**. Below seven upgrade rows, crafting would be lost.
- **Craft** shows the seven slots as tiles, as on the Hero tab, each with its best base power. A slot at the top is dimmed. The weakest
  slot is marked, as the likeliest pick.
- **Tap a slot:** the piece to beat, then the three levels of work, each with its price, odds, and lowest, average and highest power.
- **Pay,** and the piece comes off the anvil in the same reveal as opening a find, with the light for Epic and better.
- **A dot on the Smith tab** while today's craft is unused and the hero can pay for one. No tile on the Map, since a daily one would nag.

## The vows

- **The Plain Blade** and **the Empty Purse:** any craft breaks them, and the smith asks first.
- **The First Blade** and **the Threadbare:** crafting does not break them. The piece waits in the bag, and putting it on is what asks. This differs from the first
  plan, which had the craft itself ask.

## The words

- The section: "Pick a slot, and the smith makes a piece that beats the best {first} has ever found for it. One a day. It starts at +0 and needs upgrades
  of its own."
- The piece to beat: "Best found: Epic Riveted Coif, 50 base power."
- Used today: "The forge is cooling. The smith makes one piece a day; come back after midnight."
- A slot at the top: "Nothing the smith can make would beat this."
- The reveal: "Off the anvil: {piece}." and for Epic or better, "The sparks are still falling: {piece}."
- The Chronicle: "The smith made {first} {a piece}, better than any they had found ({gold} gold, {dust} dust)." A highlight when Legendary.

# What Rob decided

1. One craft a day.
2. The old piece's upgrades do **not** move across. A crafted piece needs its own, and the comparison of base power shows why it is the better one to keep.
3. The runs' difficulty is left alone.
4. The top is the best a dungeon in the hero's best zone could drop.
