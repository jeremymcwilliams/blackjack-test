# Blackjack Game — Project Specifications

## Overview

A single-page browser-based Blackjack card game where one human player competes against a computer dealer. The game is implemented in plain HTML, CSS, and JavaScript (no frameworks, no build tools) so it can be hosted directly on GitHub Pages.

---

## Technology Stack

- **HTML5** — semantic markup, single `index.html` entry point
- **CSS3** — styling and card layout (can use a separate `style.css`)
- **Vanilla JavaScript** — all game logic (can use a separate `game.js`)
- No external libraries, frameworks, or package managers
- No backend; all state lives in-memory in the browser

---

## Game Flow

### 1. Landing / Start Screen
- Display the game title and a **Start** button.
- Clicking **Start** transitions to the Wager screen.

### 2. Wager Screen
- Player begins with **$100**.
- Player must enter a wager before each hand is dealt.
- Wager must be a positive integer, and cannot exceed the player's current balance.
- A **"Deal"** button confirms the wager and begins the hand.

### 3. Dealing
- The dealer shuffles a standard 52-card deck (no Jokers) at the start of each hand (or when the deck is exhausted).
- Two cards are dealt face-up to the player.
- Two cards are dealt to the dealer: one face-up, one face-down (the "hole card").

### 4. Player Turn
The player chooses one action per turn until they stand, bust, or surrender:

| Action | Description |
|--------|-------------|
| **Hit** | Draw one additional card. If the hand value exceeds 21, the player busts and loses the wager. |
| **Stand** | Keep the current hand; end the player's turn. |
| **Surrender** | Forfeit the hand and recover half the wager (rounded down). Only available as the player's first action (before hitting). |

> **Note:** Double Down and Split are not implemented in this version.

### 5. Dealer Turn
- The dealer's hole card is revealed.
- Dealer **must hit** on any hand totaling 16 or less.
- Dealer **must stand** on any hand totaling 17 or more (including soft 17).
- If the dealer busts, the player wins.

### 6. Outcome Resolution

| Result | Payout |
|--------|--------|
| Player Blackjack (Ace + 10-value on initial deal) | Pays **3:2** (wager × 1.5, rounded down). Dealer Blackjack results in a push. |
| Player wins (higher hand, dealer busts) | Pays **1:1** (wager returned + equal winnings) |
| Dealer wins (higher hand, player busts) | Player loses wager |
| Push (tie) | Wager returned, no gain/loss |
| Player surrenders | Player recovers half the wager (rounded down) |

### 7. End-of-Hand Screen
- Display the outcome (win, loss, push, bust, surrender, blackjack).
- Show updated balance.
- Two options:
  - **Play Again** — return to the Wager screen with the current balance.
  - **Quit** — return to the Start screen (balance resets to $100).

### 8. Game Over
- If the player's balance reaches **$0**, display a "Game Over" screen.
- Only a **"Play Again"** button is shown, which resets the balance to $100 and returns to Start.
- The "Play Again / Quit" choice from the end-of-hand screen is **not** available at $0.

---

## Card Design

### Card Backs
- Display a **kitten image** on the back of every face-down card.
- The kitten image should be a friendly, recognizable illustration or photo.
- Acceptable sources: a free-to-use image embedded as a data URI, or a simple CSS-drawn placeholder with a kitten emoji (`🐱`) if no image is available.

### Card Faces
- Standard playing card design: suit symbol, rank label (A, 2–10, J, Q, K), in the four suits: ♠ ♥ ♦ ♣.
- Red suits (Hearts ♥, Diamonds ♦) rendered in red; black suits (Spades ♠, Clubs ♣) in black/dark.
- Cards should be clearly readable at the sizes used in the layout.
- No Jokers in the deck.

---

## Card Values

| Card | Value |
|------|-------|
| 2–10 | Face value |
| Jack, Queen, King | 10 |
| Ace | 11, or 1 if 11 would cause a bust (soft/hard Ace logic) |

---

## UI / UX Requirements

- Responsive layout that works on desktop browsers (mobile is a nice-to-have, not required).
- Clearly show at all times:
  - Player's current balance
  - Current wager
  - Player's hand and running hand value
  - Dealer's visible card(s) (hole card hidden until dealer's turn)
  - Dealer's hand value (only the visible cards counted until reveal)
- Action buttons (Hit / Stand / Surrender) should be clearly visible and disabled when not applicable.
- Smooth visual feedback when cards are dealt (e.g., a brief CSS transition or animation).
- Color scheme: casino-green felt aesthetic preferred, but not strictly required.

---

## Edge Cases & Rules

- **Soft Ace**: An Ace counts as 11 unless doing so would bust the hand, in which case it counts as 1. This applies to both player and dealer hands.
- **Multiple Aces**: If a player holds two Aces, only one can count as 11 at a time.
- **Dealer Blackjack check**: If the dealer's face-up card is an Ace or a 10-value card, the game should check for dealer Blackjack after the player's turn (no Insurance option is offered).
- **Deck exhaustion**: Shuffle a fresh 52-card deck whenever the current deck runs out of cards mid-shoe.
- **Wager validation**: Prevent wagering more than the current balance; prevent wagering $0 or negative amounts.

---

## Out of Scope (v1)

- Insurance
- Double Down
- Split
- Side bets
- Multi-player
- Persistent storage (localStorage, accounts, leaderboards)
- Mobile-specific UI optimizations
- Sound effects
