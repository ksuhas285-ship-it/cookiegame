// JS FILE HERE: main.js
// Use ES modules so we can import Firebase from CDN
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.13.0/firebase-analytics.js";
import {
    getFirestore,
    collection,
    getDocs,
    setDoc,
    doc
} from "https://www.gstatic.com/firebasejs/10.13.0/firebase-firestore.js";

/* ---------- Firebase INIT ---------- */
const firebaseConfig = {
    apiKey: "AIzaSyAw1dsMPmNqfDCA9iRP-YNLLyXvZ4zw0Gg",
    authDomain: "gameee-a1a55.firebaseapp.com",
    projectId: "gameee-a1a55",
    storageBucket: "gameee-a1a55.firebasestorage.app",
    messagingSenderId: "343194869758",
    appId: "1:343194869758:web:d3979c4bd22786f9036aaf",
    measurementId: "G-ZL5JJWLX9M"
};

const app = initializeApp(firebaseConfig);
// Analytics will only work on HTTPS/localhost
getAnalytics(app);
const db = getFirestore(app);

/* ---------- LOCAL KEYS & STATE ---------- */
const STORAGE_PREFIX = "cg_";
const SAVE_PREFIX = STORAGE_PREFIX + "save_";
const LAST_PLAYER_KEY = STORAGE_PREFIX + "lastPlayer";

let currentPlayerName = null;
let game = null;
let leaderboard = [];

// Cookie skins (unlock with total clicks)
const cookieSkins = [
    {
        id: "classic",
        name: "Classic",
        fill: "#d08b55",
        swatch: "linear-gradient(145deg,#d08b55,#b86a3b)",
        clicksRequired: 0,
        description: "Standard grandma cookie."
    },
    {
        id: "choco",
        name: "Dark Choco",
        fill: "#5d4037",
        swatch: "linear-gradient(145deg,#6d4c41,#3e2723)",
        clicksRequired: 20,
        description: "Rich dark chocolate dough."
    },
    {
        id: "strawberry",
        name: "Strawberry",
        fill: "#ff6b81",
        swatch: "linear-gradient(145deg,#ff8fa3,#ff4b6e)",
        clicksRequired: 60,
        description: "Sweet pink strawberry cookie."
    },
    {
        id: "mint",
        name: "Mint Chip",
        fill: "#1abc9c",
        swatch: "linear-gradient(145deg,#34d3b6,#159d82)",
        clicksRequired: 120,
        description: "Cool mint-flavored dough."
    },
    {
        id: "ice",
        name: "Ice",
        fill: "#93c5fd",
        swatch: "linear-gradient(145deg,#bfdbfe,#60a5fa)",
        clicksRequired: 180,
        description: "Chilled cookie from a frozen nebula."
    },
    {
        id: "galaxy",
        name: "Galaxy",
        fill: "url(#skinGalaxy)",
        swatch: "radial-gradient(circle at 20% 20%,#60a5fa,transparent 55%),radial-gradient(circle at 80% 80%,#a855f7,transparent 60%),radial-gradient(circle at 50% 50%,#020617,#020617)",
        clicksRequired: 250,
        description: "Swirls of stardust and nebulae."
    },
    {
        id: "shadow",
        name: "Shadow",
        fill: "url(#skinShadow)",
        swatch: "radial-gradient(circle at 30% 20%,#4b5563,transparent 60%),radial-gradient(circle at 70% 80%,#020617,#020617)",
        clicksRequired: 500,
        description: "The cookie that lurks in the dark."
    },
    {
        id: "lava",
        name: "Lava",
        fill: "url(#skinLava)",
        swatch: "radial-gradient(circle at 20% 20%,#fb923c,transparent 55%),radial-gradient(circle at 70% 80%,#b91c1c,#7f1d1d)",
        clicksRequired: 900,
        description: "Molten hot cookie core."
    },
    {
        id: "void",
        name: "Void",
        fill: "#020617",
        swatch: "radial-gradient(circle at 50% 50%,#020617,#000000)",
        clicksRequired: 1200,
        description: "A cookie that swallowed the stars."
    },
    {
        id: "aurora",
        name: "Aurora",
        fill: "#22c55e",
        swatch: "linear-gradient(145deg,#22c55e,#0ea5e9)",
        clicksRequired: 1500,
        description: "Glowing with cosmic auroras."
    },
    {
        id: "golden",
        name: "Golden",
        fill: "#facc15",
        swatch: "linear-gradient(145deg,#fde68a,#facc15)",
        clicksRequired: 2000,
        description: "Legendary golden cookie."
    }
];

// Upgrades (click power & CPS)
const upgradeDefs = [
    {
        id: "up_click_1",
        name: "Reinforced Index Finger",
        icon: "☝️",
        desc: "+1 cookie per click.",
        cost: 100,
        requirement: g => g.totalClicks >= 50,
        type: "click",
        effect: g => { g.clickPower += 1; }
    },
    {
        id: "up_click_2",
        name: "Carpal Tunnel Prevention Cream",
        icon: "💪",
        desc: "Double cookies per click.",
        cost: 1000,
        requirement: g => g.totalClicks >= 300,
        type: "click",
        effect: g => { g.clickPower *= 2; }
    },
    {
        id: "up_cps_cursor",
        name: "Better Mouse Batteries",
        icon: "🔋",
        desc: "+25% Cursor CPS.",
        cost: 500,
        requirement: g => g.buildings[0].count >= 10,
        type: "cps",
        effect: g => { g.buildings[0].cps *= 1.25; }
    },
    {
        id: "up_cps_grandma",
        name: "Grandma's Secret Recipe",
        icon: "📜",
        desc: "Grandma CPS x2.",
        cost: 2500,
        requirement: g => g.buildings[1].count >= 5,
        type: "cps",
        effect: g => { g.buildings[1].cps *= 2; }
    }
];

// Achievements
const achievementDefs = [
    { id: "click1",   name: "Wake Up",           desc: "Click the cookie for the first time.", icon: "🖱️", check: g => g.totalClicks >= 1 },
    { id: "bake100",  name: "Humble Beginnings", desc: "Bake 100 cookies total.",              icon: "🍪", check: g => g.totalCookies >= 100 },
    { id: "bake1k",   name: "Cookie Novice",     desc: "Bake 1,000 cookies total.",            icon: "🥉", check: g => g.totalCookies >= 1000 },
    { id: "buyCursor",name: "Autoclick",         desc: "Buy your first Cursor.",               icon: "👆", check: g => g.buildings[0].count >= 1 },
    { id: "buyGrandma",name:"Grandma's Love",    desc: "Hire a Grandma.",                      icon: "👵", check: g => g.buildings[1].count >= 1 }
];

/* ---------- DOM ELEMENTS ---------- */
const scoreEl        = document.getElementById("score");
const cpsEl          = document.getElementById("cps");
const clicksEl       = document.getElementById("clicks-counter");
const playerNameDisplay = document.getElementById("player-name-display");
const bigCookie      = document.getElementById("big-cookie");
const cookieSvg      = document.getElementById("cookie-svg");
const cookieDough    = document.getElementById("cookie-dough");
const buildingsList  = document.getElementById("buildings-list");
const upgradesList   = document.getElementById("upgrades-list");
const achievementList= document.getElementById("achievement-list");
const leaderboardList= document.getElementById("leaderboard-list");
const toastContainer = document.getElementById("toast-container");
const animToggle     = document.getElementById("anim-toggle");
const skinsGrid      = document.getElementById("skins-grid");
const nextSkinProgressEl = document.getElementById("next-skin-progress");
const nameOverlay    = document.getElementById("name-overlay");
const nameForm       = document.getElementById("name-form");
const nameInput      = document.getElementById("player-name-input");

// Scoreboard
const bestScoreEl    = document.getElementById("best-score-value");
const totalBakedEl   = document.getElementById("total-baked-value");
const rankValueEl    = document.getElementById("rank-value");

let gameLoopInterval = null;
let autoSaveInterval = null;

/* ---------- GAME CREATION ---------- */
function createDefaultGame() {
    return {
        cookies: 0,
        totalCookies: 0,
        totalClicks: 0,
        cps: 0,
        clickPower: 1,
        buildings: [
            { id: "cursor",   name: "Cursor",   cost: 15,      baseCost: 15,      count: 0, cps: 0.1, icon: "👆" },
            { id: "grandma",  name: "Grandma",  cost: 100,     baseCost: 100,     count: 0, cps: 1,   icon: "👵" },
            { id: "farm",     name: "Farm",     cost: 1100,    baseCost: 1100,    count: 0, cps: 8,   icon: "🚜" },
            { id: "mine",     name: "Mine",     cost: 12000,   baseCost: 12000,   count: 0, cps: 47,  icon: "⛏️" },
            { id: "factory",  name: "Factory",  cost: 130000,  baseCost: 130000,  count: 0, cps: 260, icon: "🏭" }
        ],
        achievements: [],
        upgrades: [],
        settings: {
            currentSkinId: "classic",
            unlockedSkins: ["classic"],
            isDancing: false
        }
    };
}

/* ---------- NAME OVERLAY / STARTUP ---------- */
nameForm.addEventListener("submit", (e) => {
    e.preventDefault();
    let name = nameInput.value.trim();
    if (!name) {
        alert("Please enter a name.");
        return;
    }
    name = name.slice(0, 16);
    currentPlayerName = name;
    localStorage.setItem(LAST_PLAYER_KEY, name);
    playerNameDisplay.textContent = name;
    nameOverlay.classList.add("hidden");
    startGameForCurrentPlayer();
});

// Prefill last name if available
const lastName = localStorage.getItem(LAST_PLAYER_KEY);
if (lastName) {
    nameInput.value = lastName;
}

/* ---------- CORE GAME START ---------- */
async function startGameForCurrentPlayer() {
    loadGame();
    await loadLeaderboardFromFirebase();
    recalculateCPS();
    checkSkinUnlocks();
    renderStore();
    renderUpgrades();
    renderAchievements();
    renderSkinsPanel();
    applyVisualSettings();
    updateDisplay();
    startLoops();
}

function startLoops() {
    if (gameLoopInterval) return;

    gameLoopInterval = setInterval(() => {
        if (!game) return;
        const earnings = game.cps / 10;
        game.cookies += earnings;
        game.totalCookies += earnings;
        checkAchievements();
        updateDisplay();
    }, 100);

    autoSaveInterval = setInterval(saveGame, 30000);
}

window.addEventListener("beforeunload", () => saveGame());

/* ---------- COOKIE INTERACTION ---------- */
bigCookie.addEventListener("click", (e) => {
    if (!game) return;
    game.cookies += game.clickPower;
    game.totalCookies += game.clickPower;
    game.totalClicks += 1;

    createFloatingText(e.clientX, e.clientY, `+${game.clickPower}`);
    createClickRing();

    checkAchievements();
    checkSkinUnlocks();
    updateDisplay();
});

function createClickRing() {
    const ring = document.createElement("div");
    ring.className = "click-ring";
    bigCookie.appendChild(ring);
    setTimeout(() => ring.remove(), 450);
}

function createFloatingText(x, y, text) {
    const el = document.createElement("div");
    el.classList.add("floating-text");
    el.innerText = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.transform = `translateX(${(Math.random() - 0.5) * 20}px)`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 900);
}

/* ---------- SKINS & VISUAL SETTINGS ---------- */
animToggle.addEventListener("change", (e) => {
    if (!game) return;
    game.settings.isDancing = e.target.checked;
    if (game.settings.isDancing) {
        cookieSvg.classList.add("cookie-dance");
    } else {
        cookieSvg.classList.remove("cookie-dance");
    }
});

function selectSkin(skinId) {
    if (!game) return;
    if (!game.settings.unlockedSkins.includes(skinId)) return;
    game.settings.currentSkinId = skinId;
    applyCurrentSkin();
    renderSkinsPanel();
    saveGame();
}

function applyCurrentSkin() {
    if (!game) return;
    const skin = cookieSkins.find(s => s.id === game.settings.currentSkinId) || cookieSkins[0];
    cookieDough.setAttribute("fill", skin.fill);
}

function applyVisualSettings() {
    if (!game) return;
    applyCurrentSkin();
    animToggle.checked = !!game.settings.isDancing;
    if (game.settings.isDancing) {
        cookieSvg.classList.add("cookie-dance");
    } else {
        cookieSvg.classList.remove("cookie-dance");
    }
}

function renderSkinsPanel() {
    if (!skinsGrid || !game) return;
    skinsGrid.innerHTML = "";

    cookieSkins.forEach(skin => {
        const unlocked = game.settings.unlockedSkins.includes(skin.id) || skin.clicksRequired === 0;

        if (skin.clicksRequired === 0 && !game.settings.unlockedSkins.includes(skin.id)) {
            game.settings.unlockedSkins.push(skin.id);
        }

        const btn = document.createElement("button");
        btn.className = "skin-option " + (unlocked ? "unlocked" : "locked");
        if (skin.id === game.settings.currentSkinId) {
            btn.classList.add("selected");
        }

        const statusText = unlocked
            ? "Click to equip"
            : `Unlock at ${skin.clicksRequired.toLocaleString()} clicks`;

        btn.innerHTML = `
            <div class="skin-swatch" style="background:${skin.swatch};"></div>
            <div class="skin-name">${skin.name}</div>
            <div class="skin-status">${statusText}</div>
        `;

        if (unlocked) {
            btn.addEventListener("click", () => selectSkin(skin.id));
        }

        skinsGrid.appendChild(btn);
    });

    updateNextSkinProgress();
}

function checkSkinUnlocks() {
    if (!game) return;
    let unlockedNew = false;

    cookieSkins.forEach(skin => {
        if (skin.clicksRequired > 0 &&
            game.totalClicks >= skin.clicksRequired &&
            !game.settings.unlockedSkins.includes(skin.id)) {

            game.settings.unlockedSkins.push(skin.id);
            unlockedNew = true;
            showToast("New Cookie Skin Unlocked!", `${skin.name} skin is now available in the Cookie Lab.`, "🎨");
        }
    });

    if (unlockedNew) {
        renderSkinsPanel();
    }
}

function updateNextSkinProgress() {
    if (!nextSkinProgressEl || !game) return;

    const clicks = game.totalClicks;
    const remaining = cookieSkins
        .filter(s => !game.settings.unlockedSkins.includes(s.id))
        .sort((a, b) => a.clicksRequired - b.clicksRequired);

    if (remaining.length === 0) {
        nextSkinProgressEl.innerHTML = "All cookie skins unlocked! 🎉";
        return;
    }

    const next = remaining[0];
    const toGo = Math.max(0, next.clicksRequired - clicks);
    const percent = Math.min(100, (clicks / next.clicksRequired) * 100);

    nextSkinProgressEl.innerHTML = `
        Next skin: <span style="color:var(--gold)">${next.name}</span> at ${next.clicksRequired.toLocaleString()} clicks
        <div class="progress-bar">
            <div class="progress-fill" style="width:${percent}%;"></div>
        </div>
        <div class="progress-small">
            ${Math.min(clicks, next.clicksRequired).toLocaleString()} / ${next.clicksRequired.toLocaleString()} clicks
            (${toGo > 0 ? toGo.toLocaleString() + " to go" : "ready!"})
        </div>
    `;
}

/* ---------- UPGRADES ---------- */
function renderUpgrades() {
    if (!upgradesList || !game) return;
    upgradesList.innerHTML = "";

    upgradeDefs.forEach(upg => {
        const bought = game.upgrades.includes(upg.id);
        const unlocked = upg.requirement(game);
        const affordable = game.cookies >= upg.cost;

        const card = document.createElement("div");
        card.className = "upgrade-card";
        if (!unlocked) card.classList.add("locked");
        if (bought) card.classList.add("bought");
        if (unlocked && !bought && affordable) card.classList.add("highlight");

        const tagText = bought
            ? "Bought"
            : upg.type === "click"
                ? "Click upgrade"
                : "CPS upgrade";

        const lockText = !unlocked
            ? "Locked"
            : bought
                ? "Purchased"
                : "Available";

        card.innerHTML = `
            <div class="upgrade-icon">${upg.icon}</div>
            <div class="upgrade-main">
                <div class="upgrade-title-row">
                    <span class="upgrade-name">${upg.name}</span>
                    <span class="upgrade-cost">🍪 ${upg.cost.toLocaleString()}</span>
                </div>
                <div class="upgrade-desc">${upg.desc}</div>
                <div class="upgrade-meta">
                    <span class="upgrade-tag">${tagText}</span>
                    <span>${lockText}</span>
                </div>
            </div>
        `;

        if (unlocked && !bought) {
            card.addEventListener("click", () => buyUpgrade(upg.id));
        }

        upgradesList.appendChild(card);
    });
}

function buyUpgrade(id) {
    if (!game) return;
    const upg = upgradeDefs.find(u => u.id === id);
    if (!upg) return;
    if (game.upgrades.includes(id)) return;
    if (!upg.requirement(game)) return;
    if (game.cookies < upg.cost) return;

    game.cookies -= upg.cost;
    game.upgrades.push(id);
    upg.effect(game);
    recalculateCPS();
    renderUpgrades();
    updateDisplay();
    showToast("Upgrade purchased!", `${upg.name} acquired.`, "⬆️");
    saveGame();
}

/* ---------- BUILDINGS / STORE ---------- */
function buyBuilding(index) {
    if (!game) return;
    const building = game.buildings[index];
    if (game.cookies >= building.cost) {
        game.cookies -= building.cost;
        building.count++;
        building.cost = Math.ceil(building.baseCost * Math.pow(1.15, building.count));
        recalculateCPS();
        checkAchievements();
        renderStore();
        updateDisplay();
    }
}

function recalculateCPS() {
    if (!game) return;
    let cps = 0;
    game.buildings.forEach(b => cps += b.count * b.cps);
    game.cps = cps;
}

function renderStore() {
    if (!buildingsList || !game) return;
    buildingsList.innerHTML = "";
    game.buildings.forEach((b, index) => {
        const div = document.createElement("div");
        div.className = "building";
        div.id = `building-${index}`;
        div.onclick = () => buyBuilding(index);
        div.innerHTML = `
            <div class="building-icon">${b.icon}</div>
            <div class="building-info">
                <div class="building-name">${b.name}</div>
                <div class="building-cost">🍪 ${b.cost.toLocaleString()}</div>
            </div>
            <div class="building-count">${b.count}</div>
        `;
        buildingsList.appendChild(div);
    });
}

/* ---------- ACHIEVEMENTS ---------- */
function checkAchievements() {
    if (!game) return;
    achievementDefs.forEach(ach => {
        if (!game.achievements.includes(ach.id) && ach.check(game)) {
            unlockAchievement(ach);
        }
    });
}

function unlockAchievement(ach) {
    game.achievements.push(ach.id);
    showToast(ach.name, ach.desc, ach.icon);
    renderAchievements();
    saveGame();
}

function renderAchievements() {
    if (!achievementList || !game) return;
    if (game.achievements.length === 0) {
        achievementList.innerHTML = '<div class="locked-placeholder">Play to unlock achievements...</div>';
        return;
    }

    achievementList.innerHTML = "";
    achievementDefs.forEach(def => {
        if (game.achievements.includes(def.id)) {
            const div = document.createElement("div");
            div.className = "achievement";
            div.innerHTML = `
                <div class="achievement-icon">${def.icon}</div>
                <div class="achievement-details">
                    <h4>${def.name}</h4>
                    <p>${def.desc}</p>
                </div>
            `;
            achievementList.appendChild(div);
        }
    });
}

/* ---------- LEADERBOARD (Firebase) ---------- */
async function loadLeaderboardFromFirebase() {
    try {
        const snap = await getDocs(collection(db, "leaderboard"));
        leaderboard = [];
        snap.forEach(docSnap => {
            const data = docSnap.data();
            leaderboard.push({
                name: data.name || docSnap.id,
                bestCookies: data.score || 0
            });
        });
        leaderboard.sort((a, b) => b.bestCookies - a.bestCookies);
        renderLeaderboard();
    } catch (err) {
        console.error("Error loading leaderboard:", err);
    }
}

async function updateLeaderboardFromGame() {
    if (!currentPlayerName || !game) return;
    try {
        const best = Math.floor(game.totalCookies || 0);
        await setDoc(doc(db, "leaderboard", currentPlayerName), {
            name: currentPlayerName,
            score: best
        }, { merge: true });
        await loadLeaderboardFromFirebase();
    } catch (err) {
        console.error("Error updating leaderboard:", err);
    }
}

function renderLeaderboard() {
    if (!leaderboardList) return;

    if (!leaderboard || leaderboard.length === 0) {
        leaderboardList.innerHTML = '<div class="leaderboard-empty">No scores yet. Be the first baker!</div>';
        if (bestScoreEl) bestScoreEl.textContent = "0";
        if (rankValueEl) rankValueEl.textContent = "–";
        if (totalBakedEl && game) totalBakedEl.textContent = Math.floor(game.totalCookies).toLocaleString();
        return;
    }

    leaderboardList.innerHTML = "";
    const top = leaderboard.slice(0, 5);
    let yourIndex = -1;

    leaderboard.forEach((e, i) => {
        if (e.name === currentPlayerName) yourIndex = i;
    });

    top.forEach((entry, index) => {
        const row = document.createElement("div");
        row.className = "leader-row" + (entry.name === currentPlayerName ? " me" : "");
        row.innerHTML = `
            <div class="leader-rank">#${index + 1}</div>
            <div class="leader-name">${entry.name}</div>
            <div class="leader-score">${entry.bestCookies.toLocaleString()} cookies</div>
        `;
        leaderboardList.appendChild(row);
    });

    const totalPlayers = leaderboard.length;

    const summary = document.createElement("div");
    summary.className = "leader-summary";
    if (yourIndex === -1) {
        summary.innerHTML = `You haven't appeared on the leaderboard yet. Start baking!`;
    } else {
        summary.innerHTML = `You are <span>#${yourIndex + 1}</span> out of ${totalPlayers} bakers.`;
    }
    leaderboardList.appendChild(summary);

    // Update scoreboard
    const meEntry = leaderboard.find(e => e.name === currentPlayerName);
    const bestScore = meEntry ? meEntry.bestCookies : (game ? Math.floor(game.totalCookies) : 0);
    if (bestScoreEl) bestScoreEl.textContent = bestScore.toLocaleString();
    if (totalBakedEl && game) totalBakedEl.textContent = Math.floor(game.totalCookies).toLocaleString();
    if (rankValueEl) rankValueEl.textContent = yourIndex === -1 ? "–" : `#${yourIndex + 1}`;
}

/* ---------- TOASTS ---------- */
function showToast(title, desc, icon) {
    const toast = document.createElement("div");
    toast.className = "toast";
    toast.innerHTML = `
        <div style="font-size: 2rem;">${icon}</div>
        <div>
            <div style="font-weight:bold; color:var(--gold); margin-bottom:2px;">${title}</div>
            <div style="font-size:0.85rem; color:#ddd;">${desc}</div>
        </div>
    `;
    toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 4800);
}

/* ---------- UI UPDATE ---------- */
function updateDisplay() {
    if (!game) return;

    scoreEl.innerText = Math.floor(game.cookies).toLocaleString() + " cookies";
    cpsEl.innerText = "per second: " + game.cps.toFixed(1);
    clicksEl.innerText = "total clicks: " + game.totalClicks.toLocaleString();
    document.title = Math.floor(game.cookies).toLocaleString() + " cookies";

    game.buildings.forEach((b, index) => {
        const row = document.getElementById(`building-${index}`);
        if (!row) return;
        if (game.cookies < b.cost) row.classList.add("locked");
        else row.classList.remove("locked");
    });

    updateNextSkinProgress();
    renderUpgrades();

    // Update local part of scoreboard
    if (totalBakedEl) totalBakedEl.textContent = Math.floor(game.totalCookies).toLocaleString();
}

/* ---------- SAVE / LOAD / RESET ---------- */
function saveGame() {
    if (!currentPlayerName || !game) return;
    const key = SAVE_PREFIX + currentPlayerName;
    localStorage.setItem(key, JSON.stringify(game));
    // Fire-and-forget leaderboard update
    updateLeaderboardFromGame();
}

function loadGame() {
    const key = SAVE_PREFIX + currentPlayerName;
    const savedStr = localStorage.getItem(key);
    if (!savedStr) {
        game = createDefaultGame();
        return;
    }
    try {
        const parsed = JSON.parse(savedStr);
        game = Object.assign(createDefaultGame(), parsed);
        if (!game.settings) game.settings = createDefaultGame().settings;
        if (!Array.isArray(game.settings.unlockedSkins)) game.settings.unlockedSkins = ["classic"];
        if (!Array.isArray(game.achievements)) game.achievements = [];
        if (!Array.isArray(game.upgrades)) game.upgrades = [];
    } catch (e) {
        console.error("Failed to load save, using default.", e);
        game = createDefaultGame();
    }
}

function resetGame() {
    const confirmReset = confirm(
        "This will delete ALL local players and progress on this device.\nGlobal leaderboard data in Firebase is not deleted.\nAre you sure?"
    );
    if (!confirmReset) return;

    for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX)) {
            localStorage.removeItem(key);
        }
    }
    location.reload();
}

/* ---------- EXPOSE BUTTON FUNCTIONS ---------- */
window.saveGame = saveGame;
window.resetGame = resetGame;