# CLAUDE.md — Blackjack Game

This file provides guidance for Claude Code when developing and maintaining this project.

---

## Project Summary

A browser-based single-player Blackjack game (player vs. computer dealer) built in plain HTML, CSS, and JavaScript. Hosted on GitHub Pages. See `specs.md` for full gameplay requirements.

---

## Tech Stack & Constraints

- **Vanilla HTML5, CSS3, JavaScript only.** No frameworks (no React, Vue, Svelte, etc.), no build tools (no Webpack, Vite, etc.), no npm, no TypeScript.
- Everything must work by opening `index.html` directly in a browser, with no local server required.
- External dependencies are not allowed. All assets (images, fonts, icons) must be embedded or sourced from a CDN-free approach (e.g., data URIs, system fonts, Unicode suit symbols).
- The game must deploy correctly to **GitHub Pages** using only the repository's static files.

---

## File Structure

```
/
├── index.html       # Single HTML entry point; game markup and screen templates
├── style.css        # All styling, layout, card visuals, animations
├── game.js          # All game logic, state management, DOM interactions
└── CLAUDE.md        # This file
└── specs.md         # Full project specifications
```

Do not add subdirectories, module bundlers, or additional HTML pages unless explicitly requested.

---

## Coding Conventions

- Use **ES6+** JavaScript (const/let, arrow functions, template literals, classes or plain objects — your choice).
- Keep game state in a single plain JavaScript object (e.g., `gameState`) rather than scattered globals.
- Separate concerns cleanly: card/deck logic, game rules logic, and DOM rendering should be distinct functions or sections, not interleaved.
- Use **CSS custom properties** (variables) for colors and card dimensions so the theme is easy to adjust.
- Comment non-obvious logic, especially: Ace soft/hard value calculation, dealer hit/stand rules, payout math, and surrender half-wager logic.
- Do not use `alert()`, `confirm()`, or `prompt()`. All UI must be rendered in the DOM.
- Do not use `localStorage` or any persistent browser storage — all state is in-memory.

---

## Key Implementation Notes

### Deck
- Standard 52-card deck. Four suits (♠ ♥ ♦ ♣), ranks A 2–10 J Q K. No Jokers.
- Shuffle using the Fisher-Yates algorithm.
- Reshuffle when the deck is exhausted.

### Hand Value
- Number cards = face value; J/Q/K = 10; Ace = 11 or 1.
- Ace defaults to 11. If the total exceeds 21 and there is a soft Ace in the hand, demote one Ace from 11 to 1 and recalculate.
- The `calculateHandValue(hand)` function must handle multiple Aces correctly.

### Dealer Logic
- Reveal hole card at the start of the dealer's turn.
- Dealer hits on ≤ 16, stands on ≥ 17 (including soft 17).

### Payout Logic
- Blackjack (Ace + 10-value on first deal, 2 cards): pays 3:2. `Math.floor(wager * 1.5)`.
- Win: player receives wager back plus equal winnings.
- Push: wager returned unchanged.
- Surrender: player receives `Math.floor(wager / 2)` back.
- Loss/Bust: wager is lost.

### Player Actions
- **Hit**: available after initial deal, until bust or stand.
- **Stand**: available after initial deal.
- **Surrender**: only available as the first action of the player's turn (before any hit). Disable this button after the first hit.

### Screens / States
The game has distinct UI states managed by showing/hiding DOM sections:
1. `start` — landing screen with Start button
2. `wager` — wager input + Deal button + current balance display
3. `playing` — card table with player/dealer hands + Hit/Stand/Surrender buttons
4. `result` — outcome display + Play Again / Quit buttons
5. `gameover` — $0 balance screen + restart option

---

## What NOT to Implement (v1 scope)

- Insurance, Double Down, Split, Side bets
- Sound effects
- Animations beyond simple CSS transitions
- Mobile-specific responsive breakpoints (desktop-first is fine)
- Persistent scores, accounts, or leaderboards
- Multi-player

---

## Testing

There is no automated test suite. To verify correctness manually:

1. Open `index.html` in a browser (Chrome or Firefox).
2. Confirm the start screen renders and the Start button works.
3. Test wager validation: try $0, a negative number, and a number exceeding balance.
4. Play through a full hand to win, lose, push, and surrender.
5. Verify Blackjack pays 3:2.
6. Verify the dealer correctly hits on 16 and stands on 17.
7. Run the balance down to $0 and confirm the Game Over screen appears (no Quit option).
8. Confirm no JavaScript errors appear in the browser console during normal play.

---

## GitHub Pages Deployment

- The repo must have a single default branch (typically `main`).
- GitHub Pages should be configured to serve from the root of the `main` branch.
- No build step is needed; the static files are deployed as-is.
- Ensure all asset paths are **relative** (not absolute) so the site works at any GitHub Pages subdomain path.
