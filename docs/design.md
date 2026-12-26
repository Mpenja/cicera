# Cicera: design and plan (approved in chat, 25 Dec 2026)
**What:** an offline phone app for Cicera, the Brescian game of the Scopa family. A sibling to Cirulla: same table, feel and sounds.
**Decided by the owner:** 12-card hand in two rows (6+6 as an option); you and a computer partner against two computer opponents; to 51;
bonus points called out in Brescian; Bresciane cards only; NO corner numbers; English only for now; 12 card backs, all about Brescia.
**Rules:** pagat.com/fishing/cicera.html. Where Wikipedia differs (26-26 in cards = 1 each there), Pagat wins: nobody scores.
**My calls:** separate app, not a mode of Cirulla; tapping a card lifts and names it, a second tap plays it (small cards, no numbers);
capturing is always optional, so "Leave it" is always offered; hand sorted by rank.
**Approaches considered:** a mode inside Cirulla (its engine is built round 40 cards and 3-card hands); a new app reusing its parts (chosen); from scratch (wasteful).
## Tasks
1. 52 cards re-cut to one size with even paper. 2. 12 backs at the deck's own shape. 3. `engine.ts` test-first. 4. `ai.ts`, with a time budget.
5. `main.ts` screens. 6. Whole hands played in a browser, at three phone sizes. 7. Publish a private playable page.
## Most likely to go wrong
many cards on the table (12+); ties at 51; last card clears the table vs. leftovers; picada after a capture (must not score); saved game reopened mid-hand.
