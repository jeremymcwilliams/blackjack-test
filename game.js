// Game State
const gameState = {
    balance: 100,
    currentWager: 0,
    deck: [],
    playerHand: [],
    dealerHand: [],
    gamePhase: 'start', // start, wager, playing, result, gameover
    playerTurn: true,
    hasPlayerActed: false, // Tracks if player has hit (disables surrender)
    dealerHoleCardRevealed: false
};

// Card creation and deck management
const SUITS = ['♠', '♥', '♦', '♣'];
const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
const SUIT_COLORS = { '♠': 'black', '♥': 'red', '♦': 'red', '♣': 'black' };

// Create a standard 52-card deck
function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
        for (const rank of RANKS) {
            deck.push({ suit, rank });
        }
    }
    return deck;
}

// Fisher-Yates shuffle algorithm
function shuffleDeck(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

// Deal a card from the deck (reshuffle if empty)
function dealCard() {
    if (gameState.deck.length === 0) {
        gameState.deck = shuffleDeck(createDeck());
    }
    return gameState.deck.pop();
}

// Calculate hand value with proper Ace handling
function calculateHandValue(hand) {
    let value = 0;
    let aces = 0;

    // First pass: count non-Aces and count Aces
    for (const card of hand) {
        if (card.rank === 'A') {
            aces++;
        } else if (['J', 'Q', 'K'].includes(card.rank)) {
            value += 10;
        } else {
            value += parseInt(card.rank);
        }
    }

    // Add Aces (start with all as 11, then convert to 1 if needed)
    for (let i = 0; i < aces; i++) {
        if (value + 11 <= 21) {
            value += 11;
        } else {
            value += 1;
        }
    }

    return value;
}

// Check if a hand is blackjack (Ace + 10-value, exactly 2 cards)
function isBlackjack(hand) {
    if (hand.length !== 2) return false;
    const hasAce = hand.some(card => card.rank === 'A');
    const hasTen = hand.some(card => ['10', 'J', 'Q', 'K'].includes(card.rank));
    return hasAce && hasTen;
}

// UI Functions
function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.add('hidden');
    });

    // Show target screen
    document.getElementById(screenId).classList.remove('hidden');
    gameState.gamePhase = screenId.replace('-screen', '');
}

function updateBalance(newBalance) {
    gameState.balance = newBalance;
    // Update all balance displays
    document.querySelectorAll('[id*="balance"]').forEach(el => {
        el.textContent = gameState.balance;
    });
}

function createCardElement(card, isHidden = false) {
    const cardEl = document.createElement('div');
    cardEl.classList.add('card');

    if (isHidden) {
        cardEl.classList.add('card-back');
        cardEl.innerHTML = ''; // Kitten emoji is added via CSS ::before
    } else {
        cardEl.classList.add('card-face');
        if (SUIT_COLORS[card.suit] === 'red') {
            cardEl.classList.add('red');
        }

        cardEl.innerHTML = `
            <div class="card-rank">${card.rank}</div>
            <div class="card-suit">${card.suit}</div>
            <div class="card-rank" style="transform: rotate(180deg);">${card.rank}</div>
        `;
    }

    // Add dealing animation
    cardEl.classList.add('dealing');

    return cardEl;
}

function renderHand(hand, containerId, hideHoleCard = false) {
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    hand.forEach((card, index) => {
        const isHidden = hideHoleCard && index === 1; // Hide second card for dealer
        const cardEl = createCardElement(card, isHidden);
        container.appendChild(cardEl);
    });
}

function updateHandValues() {
    const playerValue = calculateHandValue(gameState.playerHand);
    const dealerVisibleValue = gameState.dealerHoleCardRevealed ?
        calculateHandValue(gameState.dealerHand) :
        calculateHandValue([gameState.dealerHand[0]]);

    document.getElementById('player-value').textContent = playerValue;
    document.getElementById('dealer-value').textContent = dealerVisibleValue;
}

function updateGameUI() {
    renderHand(gameState.playerHand, 'player-cards');
    renderHand(gameState.dealerHand, 'dealer-cards', !gameState.dealerHoleCardRevealed);
    updateHandValues();

    document.getElementById('current-wager').textContent = gameState.currentWager;
    updateBalance(gameState.balance);
}

function setGameMessage(message) {
    document.getElementById('game-message').textContent = message;
}

function updateActionButtons() {
    const hitBtn = document.getElementById('hit-btn');
    const standBtn = document.getElementById('stand-btn');
    const surrenderBtn = document.getElementById('surrender-btn');

    // Enable/disable based on game state
    const canAct = gameState.playerTurn && calculateHandValue(gameState.playerHand) < 21;

    hitBtn.disabled = !canAct;
    standBtn.disabled = !canAct;

    // Surrender only available before first hit
    surrenderBtn.disabled = !canAct || gameState.hasPlayerActed;
}

// Game Flow Functions
function startNewGame() {
    gameState.balance = 100;
    updateBalance(100);
    showScreen('start-screen');
}

function startWager() {
    showScreen('wager-screen');
    document.getElementById('wager-input').value = '';
    document.getElementById('wager-input').max = gameState.balance;
    document.getElementById('wager-error').classList.add('hidden');
}

function validateWager() {
    const wagerInput = document.getElementById('wager-input');
    const wagerAmount = parseInt(wagerInput.value);
    const errorEl = document.getElementById('wager-error');

    if (!wagerAmount || wagerAmount <= 0) {
        errorEl.textContent = 'Please enter a positive wager amount.';
        errorEl.classList.remove('hidden');
        return false;
    }

    if (wagerAmount > gameState.balance) {
        errorEl.textContent = 'Wager cannot exceed your current balance.';
        errorEl.classList.remove('hidden');
        return false;
    }

    errorEl.classList.add('hidden');
    return true;
}

function dealHand() {
    if (!validateWager()) return;

    // Set up new hand
    gameState.currentWager = parseInt(document.getElementById('wager-input').value);

    // Deduct wager from balance immediately
    updateBalance(gameState.balance - gameState.currentWager);

    gameState.deck = shuffleDeck(createDeck());
    gameState.playerHand = [];
    gameState.dealerHand = [];
    gameState.playerTurn = true;
    gameState.hasPlayerActed = false;
    gameState.dealerHoleCardRevealed = false;

    // Deal initial cards (player gets 2 face-up, dealer gets 1 face-up + 1 face-down)
    gameState.playerHand.push(dealCard(), dealCard());
    gameState.dealerHand.push(dealCard(), dealCard());

    showScreen('playing-screen');
    updateGameUI();
    updateActionButtons();

    // Check for immediate blackjack
    if (isBlackjack(gameState.playerHand)) {
        setGameMessage('Blackjack! Checking dealer...');
        setTimeout(endHand, 1000);
    } else {
        setGameMessage('Choose your action');
    }
}

function playerHit() {
    gameState.hasPlayerActed = true;
    gameState.playerHand.push(dealCard());
    updateGameUI();

    const playerValue = calculateHandValue(gameState.playerHand);

    if (playerValue > 21) {
        setGameMessage('Bust! You lose.');
        gameState.playerTurn = false;
        updateActionButtons();
        setTimeout(endHand, 1500);
    } else if (playerValue === 21) {
        setGameMessage('21! Standing automatically.');
        gameState.playerTurn = false;
        updateActionButtons();
        setTimeout(endHand, 1500);
    } else {
        setGameMessage('Choose your action');
        updateActionButtons();
    }
}

function playerStand() {
    setGameMessage('Standing. Dealer\'s turn...');
    gameState.playerTurn = false;
    updateActionButtons();
    setTimeout(endHand, 1000);
}

function playerSurrender() {
    const refund = Math.floor(gameState.currentWager / 2);
    updateBalance(gameState.balance + refund);

    showResult('surrender', `You surrendered and recovered $${refund}.`);
}

function dealerPlay() {
    gameState.dealerHoleCardRevealed = true;
    updateGameUI();

    const dealerTurn = () => {
        const dealerValue = calculateHandValue(gameState.dealerHand);

        if (dealerValue < 17) {
            setTimeout(() => {
                gameState.dealerHand.push(dealCard());
                updateGameUI();
                dealerTurn();
            }, 1000);
        } else {
            // Dealer stands
            determineWinner();
        }
    };

    setTimeout(dealerTurn, 1000);
}

function determineWinner() {
    const playerValue = calculateHandValue(gameState.playerHand);
    const dealerValue = calculateHandValue(gameState.dealerHand);
    const playerBJ = isBlackjack(gameState.playerHand);
    const dealerBJ = isBlackjack(gameState.dealerHand);

    let result, message, payout;

    if (playerBJ && dealerBJ) {
        result = 'push';
        message = 'Both have blackjack! Push.';
        payout = gameState.currentWager; // Return original wager
    } else if (playerBJ && !dealerBJ) {
        result = 'blackjack';
        const winnings = Math.floor(gameState.currentWager * 1.5);
        payout = gameState.currentWager + winnings; // Return wager + 3:2 winnings
        message = `Blackjack! You win $${winnings}!`;
    } else if (!playerBJ && dealerBJ) {
        result = 'loss';
        payout = 0;
        message = 'Dealer blackjack. You lose.';
    } else if (playerValue > 21) {
        result = 'bust';
        payout = 0;
        message = 'You busted. You lose.';
    } else if (dealerValue > 21) {
        result = 'win';
        payout = gameState.currentWager + gameState.currentWager; // Return wager + equal winnings
        message = `Dealer busted! You win $${gameState.currentWager}!`;
    } else if (playerValue > dealerValue) {
        result = 'win';
        payout = gameState.currentWager + gameState.currentWager; // Return wager + equal winnings
        message = `You win with ${playerValue}! You win $${gameState.currentWager}!`;
    } else if (dealerValue > playerValue) {
        result = 'loss';
        payout = 0;
        message = `Dealer wins with ${dealerValue}. You lose.`;
    } else {
        result = 'push';
        payout = gameState.currentWager; // Return original wager
        message = `Push! Both have ${playerValue}.`;
    }

    updateBalance(gameState.balance + payout);
    showResult(result, message);
}

function endHand() {
    if (gameState.playerTurn) {
        // Player's turn ended, start dealer play
        dealerPlay();
    } else {
        // Player busted or got 21
        const playerValue = calculateHandValue(gameState.playerHand);
        if (playerValue > 21) {
            updateBalance(gameState.balance + 0); // Lost wager
            showResult('bust', `You busted with ${playerValue}. You lose $${gameState.currentWager}.`);
        } else {
            // Player has 21, dealer plays
            dealerPlay();
        }
    }
}

function showResult(resultType, message) {
    document.getElementById('result-title').textContent = getResultTitle(resultType);
    document.getElementById('result-message').textContent = message;
    document.getElementById('result-balance').textContent = gameState.balance;

    // Hide Quit button if balance is 0
    const quitBtn = document.getElementById('quit-btn');
    if (gameState.balance <= 0) {
        quitBtn.style.display = 'none';
        document.getElementById('play-again-btn').textContent = 'New Game ($100)';
    } else {
        quitBtn.style.display = 'inline-block';
        document.getElementById('play-again-btn').textContent = 'Play Again';
    }

    showScreen('result-screen');
}

function getResultTitle(resultType) {
    const titles = {
        'blackjack': 'BLACKJACK!',
        'win': 'You Win!',
        'loss': 'You Lose',
        'push': 'Push',
        'bust': 'Bust!',
        'surrender': 'Surrendered'
    };
    return titles[resultType] || 'Hand Complete';
}

function playAgain() {
    if (gameState.balance <= 0) {
        startNewGame();
    } else {
        startWager();
    }
}

function quitToStart() {
    startNewGame();
}

// Event Listeners
document.getElementById('start-btn').addEventListener('click', startWager);
document.getElementById('deal-btn').addEventListener('click', dealHand);
document.getElementById('hit-btn').addEventListener('click', playerHit);
document.getElementById('stand-btn').addEventListener('click', playerStand);
document.getElementById('surrender-btn').addEventListener('click', playerSurrender);
document.getElementById('play-again-btn').addEventListener('click', playAgain);
document.getElementById('quit-btn').addEventListener('click', quitToStart);
document.getElementById('restart-btn').addEventListener('click', startNewGame);

// Handle Enter key on wager input
document.getElementById('wager-input').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        dealHand();
    }
});

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    showScreen('start-screen');
});