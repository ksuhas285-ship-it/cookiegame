# 🍪 Cookie Clicker Galaxy - Deployment Files

## Overview
This folder contains all the files needed to deploy the Cookie Clicker Galaxy game.

## Files Included
- **index.html** - Main HTML structure
- **main.js** - Game logic with Firebase integration
- **style.css** - Enhanced styling with animations and effects

## Features
✨ Beautiful space-themed design with gradient effects
🎨 Unlockable cookie skins (11 unique designs)
🏆 Achievement system
📊 Global leaderboard with Firebase
🏗️ Building system (5 types)
⬆️ Upgrade system for enhanced gameplay
💾 Auto-save functionality
🎭 Dance mode animation toggle
📱 Fully responsive design

## Deployment Instructions

### Option 1: Direct Deployment
1. Upload all three files (index.html, main.js, style.css) to your web server
2. Ensure they are in the same directory
3. Access via your domain

### Option 2: Local Testing
1. Open `index.html` directly in a modern web browser
2. Or use a local server:
   ```bash
   # Python 3
   python -m http.server 8000
   
   # Node.js (using http-server)
   npx http-server -p 8000
   ```
3. Navigate to http://localhost:8000

## Browser Requirements
- Modern browsers with ES6 module support
- Chrome, Firefox, Safari, Edge (latest versions)
- JavaScript must be enabled
- Cookies/localStorage must be enabled for save functionality

## Firebase Configuration
The game uses Firebase for the global leaderboard. The configuration is already set up in `main.js`. If you want to use your own Firebase project:

1. Create a Firebase project at https://firebase.google.com
2. Enable Firestore Database
3. Replace the Firebase config in `main.js` (lines 14-22)
4. Update Firestore security rules if needed

## Notes
- Player progress is saved locally using localStorage
- Global leaderboard requires an internet connection
- Game works offline except for leaderboard features
- No backend server required (uses Firebase)

## Gameplay Tips
- Click the cookie to earn cookies
- Buy buildings for passive income
- Purchase upgrades to boost your efficiency
- Unlock new cookie skins by clicking
- Compete on the global leaderboard

## Credits
Created with ❤️ by Lovable AI
Enhanced UI/UX with modern web technologies

Enjoy baking cookies across the galaxy! 🌌🍪
