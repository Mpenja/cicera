# Cicera

**Install:** open https://mpenja.github.io/cicera/ in Safari, tap Share, then Add to Home Screen.

The card game of Brescia: you and a computer partner against two opponents. A sister of [Cirulla](https://github.com/Mpenja/cirulla). Works offline from the home screen.

- `src/engine.ts` the rules, `src/ai.ts` the computer players (they never see hidden cards), `src/main.ts` the screens
- `npm run dev` to try it, `npm test` for the rules, `npm run build && CHROME=/path/to/chrome npm run e2e` for whole hands in a browser
- `PAGE=1 npm run build` makes a plain web page with relative paths
- `tools/cut_cards.py` re-cuts the 52 card scans, `tools/make_backs.py` draws the 12 backs, `tools/make_tables.py` the 6 tables, `tools/make_ending.py` the bell strikers for the end of a game, `tools/icons.py spade` the app icon

Rules follow [pagat.com](https://www.pagat.com/fishing/cicera.html). Card scans: Dal Negro Bresciane from [Italian-decks](https://github.com/mhamilt/Italian-decks), listed there as GPL-3.0.

## License

GPL-3.0, see `LICENSE`. The Bresciane card design belongs to Dal Negro, and the typefaces are under the SIL Open Font License.
