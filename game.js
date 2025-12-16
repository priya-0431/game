// ====================================================================
// HAPPY HELPER SORTING MACHINE - 5 LEVEL GAME LOGIC
// ====================================================================

// --- 1.  ---GAME CONFIGURATION (The Heart of the Levels)

const EMOJI_MAP = {
    'red square': '🟥', 'blue square': '🟦', 'yellow square': '🟨', 'green square': '🟩',
    'red circle': '🔴', 'blue circle': '🔵', 'yellow circle': '🟡', 'green circle': '🟢'
};

const LEVEL_CONFIG = [
    // Level 1: Shape Only (Easiest)
    { 
        zones: [
            { id: 'zone-square', accept: 'square' },
            { id: 'zone-circle', accept: 'circle' }
        ],
        items: [{ type: 'blue square' }, { type: 'red circle' }, { type: 'yellow square' }, { type: 'green circle' } ]
    },
    // Level 2: Color Only (Introducing color association)
    { 
        zones: [
            { id: 'zone-red', accept: 'red' },
            { id: 'zone-blue', accept: 'blue' },
            {id :'zone-circle' , accept:'circle'}
        ],
        items: [{ type: 'red circle' }, { type: 'blue square' }, { type: 'red square' }, { type: 'blue circle' }]
    },
    // Level 3: Shape AND Color (Mixing criteria, strict matching)
    { 
        zones: [
            { id: 'zone-red-square', accept: 'red square' }, 
            { id: 'zone-red-circle', accept: 'red circle' },
            { id: 'zone-blue-circle', accept: 'blue circle' }, 
            { id: 'zone-yellow', accept: 'yellow' }
        ],
        items: [{ type: 'red square' }, { type: 'blue circle' }, { type: 'yellow square' }, { type: 'red circle' }, { type: 'yellow circle' }]
    },
    // Level 4: 3 Zones, More Items (Increased discrimination)
    { 
        zones: [
            { id: 'zone-square', accept: 'square' },
            { id: 'zone-red', accept: 'red' },
            { id: 'zone-green', accept: 'green' },
            { id: 'zone-blue-circle', accept: 'blue circle' }
        ],
        items: [{ type: 'red square' }, { type: 'blue circle' }, { type: 'green square' }, { type: 'red circle' }, { type: 'green circle' }, { type: 'yellow square' }]
    },
    // Level 5: Maximum Items (Hardest, high volume sorting)
    { 
        zones: [
            { id: 'zone-square', accept: 'square' },
            { id: 'zone-circle', accept: 'circle' },
            { id: 'zone-red', accept: 'red' }
        ],
        items: [
            { type: 'red square' }, { type: 'blue square' }, { type: 'green square' }, { type: 'yellow square' },
            { type: 'red circle' }, { type: 'blue circle' }, { type: 'green circle' }, { type: 'yellow circle' }
        ]
    }
];


// --- 2. GLOBAL STATE AND DOM REFERENCES ---
const robotFace = document.getElementById('robot-face');
const feedbackMessage = document.getElementById('feedback-message');
const winScreen = document.getElementById('win-screen');
const zonesContainer = document.getElementById('zones-container');
const itemPile = document.getElementById('item-pile');
const levelDisplay = document.getElementById('levelDisplay'); // Assuming you add this to HTML

let currentLevel = 0;
let itemsLeft = 0;
let activeItem = null;
let initialX, initialY;
let currentX = 0, currentY = 0;


// --- 3. LEVEL RENDERING AND SETUP ---

function createLevel(levelIndex) {
    if (levelIndex >= LEVEL_CONFIG.length) {
        showFinalWinScreen();
        return;
    }
    
    currentLevel = levelIndex;
    const config = LEVEL_CONFIG[levelIndex];
    itemsLeft = config.items.length;
    
    // Update Level Display
    // levelDisplay.textContent = levelIndex + 1; // Uncomment if you add <span id="levelDisplay"></span> to HTML

    // 1. Render Zones
    zonesContainer.innerHTML = ''; // Clear old zones
    config.zones.forEach((zone) => {
        const zoneDiv = document.createElement('div');
        zoneDiv.classList.add('drop-zone');
        zoneDiv.dataset.accept = zone.accept;
        zoneDiv.id = zone.id;
        
        // Dynamically set visual cues
        const isCircle = zone.accept.includes('circle');
        let outlineClass = isCircle ? 'circle' : 'square';
        
        let outlineColor;
        if (zone.accept.includes('red')) outlineColor = '#f44336';
        else if (zone.accept.includes('blue')) outlineColor = '#3f51b5';
        else if (zone.accept.includes('green')) outlineColor = '#4caf50';
        else if (zone.accept.includes('yellow')) outlineColor = '#ffc107';
        else outlineColor = '#00bcd4'; // Default

        zoneDiv.innerHTML = `
            <span class="label">Sort: ${zone.accept.toUpperCase()}</span>
            <div class="outline ${outlineClass}" style="border-color: ${outlineColor}"></div>
        `;
        zonesContainer.appendChild(zoneDiv);
    });

    // 2. Render Items
    itemPile.innerHTML = ''; // Clear old items
    let startX = 200;
    
    config.items.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        // Ensure all necessary CSS classes are added
        itemDiv.classList.add('item', 'draggable', ...item.type.split(' ')); 
        itemDiv.dataset.type = item.type;
        itemDiv.id = `item${index}`;
        itemDiv.textContent = EMOJI_MAP[item.type] || item.type.toUpperCase();
        
        // Initial positioning
        itemDiv.style.transform = `translate(${startX}px, 0px)`;
        itemDiv.dataset.initialX = startX;
        itemDiv.dataset.initialY = 0;
        startX += 60;
        
        itemPile.appendChild(itemDiv);
    });

    // 3. Reset Feedback and Handlers
    robotFace.textContent = '😊';
    feedbackMessage.textContent = `Level ${levelIndex + 1}: Find the correct spot for all ${itemsLeft} items!`;
    
    // Re-attach drag listener to the pile (to cover newly created items)
    document.getElementById('item-pile').addEventListener('mousedown', startDrag);
}


// --- 4. DRAG AND DROP HANDLERS (Unchanged - Core Mechanics) ---

function startDrag(e) {
    if (activeItem) return;
    activeItem = e.target.closest('.item');
    if (!activeItem) return;

    activeItem.classList.add('dragging');
    initialX = e.clientX;
    initialY = e.clientY;

    const matrix = window.getComputedStyle(activeItem).transform;
    if (matrix !== 'none') {
        const values = matrix.match(/matrix.*\((.+)\)/)[1].split(', ');
        currentX = parseFloat(values[4]);
        currentY = parseFloat(values[5]);
    } else {
        currentX = 0; currentY = 0;
    }

    document.addEventListener('mousemove', drag);
    document.addEventListener('mouseup', endDrag);
    robotFace.textContent = '👀';
}

function drag(e) {
    if (!activeItem) return;
    let dx = e.clientX - initialX;
    let dy = e.clientY - initialY;
    activeItem.style.transform = `translate(${currentX + dx}px, ${currentY + dy}px)`;
}

function endDrag() {
    if (!activeItem) return;
    
    // NOTE: document.querySelectorAll('.drop-zone') must be called here 
    // to reference the zones created for the *current* level.
    const zones = document.querySelectorAll('.drop-zone');
    const dropped = checkDropZone(activeItem, zones);

    if (dropped) {
        handleSuccess(activeItem);
    } else {
        handleFailure(activeItem);
    }

    activeItem.classList.remove('dragging');
    activeItem = null;
    document.removeEventListener('mousemove', drag);
    document.removeEventListener('mouseup', endDrag);
}


// --- 5. MATCHING LOGIC ---

// Updated to take zones as an argument because they are dynamic now
function checkDropZone(item, currentZones) {
    const itemRect = item.getBoundingClientRect();
    const itemType = item.dataset.type; // e.g., "red circle"

    for (const zone of currentZones) {
        const zoneRect = zone.getBoundingClientRect();
        const acceptType = zone.dataset.accept; // e.g., "square", "red", "red square"

        // Overlap Check (Collision)
        const overlap = (
            itemRect.left < zoneRect.right && itemRect.right > zoneRect.left &&
            itemRect.top < zoneRect.bottom && itemRect.bottom > zoneRect.top
        );

        if (overlap) {
            // Match Check: The item's type must contain the zone's acceptance criteria
            if (itemType.includes(acceptType)) {
                return true; // Correct match
            } else {
                return false; // Wrong zone
            }
        }
    }
    return false; // Not over any zone
}

function handleSuccess(item) {
    robotFace.textContent = '🥳';
    feedbackMessage.textContent = 'YAY! Perfect match!';

    item.style.transition = 'opacity 0.5s, transform 0.5s';
    item.style.opacity = '0';
    item.style.transform = item.style.transform + ' scale(0.1)';
    item.style.pointerEvents = 'none';

    itemsLeft--;
    if (itemsLeft === 0) {
        // Delay win screen to let the item disappear
        setTimeout(showWinScreen, 500); 
    }
}

function handleFailure(item) {
    robotFace.textContent = '😥';
    feedbackMessage.textContent = 'Oops! Try the other zone!';

    // Reset item to initial position
    item.style.transition = 'transform 0.5s ease-out';
    item.style.transform = `translate(${item.dataset.initialX}px, ${item.dataset.initialY}px)`;
    
    setTimeout(() => {
        item.style.transition = 'none';
        robotFace.textContent = '😊';
    }, 500);
}


// --- 6. WIN CONDITION AND INITIALIZATION ---

function showWinScreen() {
    // If there is another level, load it
    if (currentLevel < LEVEL_CONFIG.length - 1) {
        winScreen.style.display = 'flex';
        document.querySelector('#win-screen h2').textContent = `Level ${currentLevel + 1} Cleared!`;
        document.querySelector('#win-screen button').textContent = 'Go to Next Level!';
        document.querySelector('#win-screen button').onclick = () => {
            winScreen.style.display = 'none';
            createLevel(currentLevel + 1); // Load the next level
        };
    } else {
        showFinalWinScreen();
    }
}

function showFinalWinScreen() {
    winScreen.style.display = 'flex';
    document.querySelector('#win-screen h2').textContent = `👑 GAME MASTER! 👑`;
    document.querySelector('#win-screen p').textContent = `You completed all ${LEVEL_CONFIG.length} levels!`;
    document.querySelector('#win-screen button').textContent = 'Play Again!';
    document.querySelector('#win-screen button').onclick = () => window.location.reload();
}

// Ensure initial setup runs when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    createLevel(0); // Start the first level on load
});