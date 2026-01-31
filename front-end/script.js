// --- CONFIGURATION ---
const API_URL = "http://localhost:3000/api";

// --- NAVIGATION LOGIC ---

// Helper function to hide all sections
function hideAllSections() {
    document.querySelectorAll('section').forEach(section => {
        section.classList.add('hidden');
    });
}

// Show Landing Page
function showLanding() {
    hideAllSections();
    document.getElementById('landing').classList.remove('hidden');
}

// Show Login Page
function showLogin() {
    hideAllSections();
    document.getElementById('login').classList.remove('hidden');
}

// Show Dashboard
// --- THE "WINNING" SIMULATION LOGIC ---

async function showDashboard() {
    // 1. Show the section
    hideAllSections();
    document.getElementById('dashboard').classList.remove('hidden');
    
    // 2. Get real data from your backend
    refreshDashboardData();

    // --- START THE SURPRISE TIMELINE ---

    // A. After 3 Seconds: AI Vision Check
    setTimeout(() => {
        const msg = "AI Vision confirmed: Rohan is in his seat. Identity verified.";
        addMessage(msg, 'bot');
        speakResponse(msg);
    }, 3000);

    // B. After 7 Seconds: Wellbeing Check
    simulateWellbeingCheck();

    // C. After 15 Seconds: Danger Simulation (Harsh Braking)
    setTimeout(() => {
        triggerDangerSimulation(); // Make sure this function exists from the previous step!
    }, 15000);
}
function triggerDangerSimulation() {
    // Change Speed and Score on UI
    const scoreText = document.getElementById('trust-score');
    const label = document.getElementById('trust-label');
    const card = document.querySelector('.driver-safety');
    
    if(scoreText) scoreText.innerText = "72%";
    if(label) {
        label.innerText = "Harsh Braking!";
        label.style.color = "#ff4757";
    }
    if(card) card.classList.add('warning');
    
    // Change the AI Traffic Prediction
    const trafficPill = document.getElementById('traffic-prediction');
    if(trafficPill) {
        trafficPill.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> AI: Unexpected Delay (Accident)`;
        trafficPill.style.color = "#ff4757";
    }

    // The AI Bot takes action proactively to reassure the parent
    const warningMsg = "Attention: My AI sensors detected harsh braking. I have contacted the driver; he confirmed a quick stop for a stray animal. Rohan is perfectly safe. Bus is resuming route.";
    
    addMessage(warningMsg, 'bot');
    speakResponse(warningMsg); 
}

// --- LOGIN LOGIC ---
function handleLogin(event) {
    event.preventDefault();
    const loginBtn = document.querySelector('.login-card button[type="submit"]');
    loginBtn.innerText = "Connecting to Server...";

    setTimeout(() => {
        loginBtn.innerText = "Login to Dashboard";
        showDashboard();
    }, 1000);
}

function logout() {
    if(confirm("Are you sure you want to logout?")) {
        showLanding();
    }
}

// --- BACKEND INTEGRATION: DASHBOARD REFRESH ---
async function refreshDashboardData() {
    try {
        // 1. Fetch Student Info
        const res = await fetch(`${API_URL}/students`);
        const students = await res.json();
        if (students.length > 0) {
            const student = students[0]; // Get the first student
            document.querySelector('.user-info h2').innerText = `Hello, ${student.parentName} 👋`;
            document.querySelector('.user-info .highlight').innerText = `${student.name} (Grade ${student.grade})`;
            document.getElementById('status-text').innerText = student.status;
        }

        // 2. Fetch Bus Location
        const busRes = await fetch(`${API_URL}/bus-location`);
        const busData = await busRes.json();
        console.log("Bus is at:", busData.lat, busData.lng, "Speed:", busData.speed);
        // You can update a speed UI element here if you have one!

    } catch (error) {
        console.error("Error fetching from backend:", error);
    }
}

// --- BACKEND INTEGRATION: SOS SYSTEM ---
async function triggerSOS() {
    const overlay = document.getElementById('sos-overlay');
    overlay.classList.remove('hidden');

    try {
        const response = await fetch(`${API_URL}/sos`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                studentName: "Rohan Sharma",
                message: "Emergency SOS Button Pressed via Frontend"
            })
        });
        const result = await response.json();
        console.log("Server SOS Response:", result.status);
    } catch (error) {
        console.error("SOS failed to reach server. Check if backend is running!");
    }
}

function closeSOS() {
    document.getElementById('sos-overlay').classList.add('hidden');
}

// --- BACKEND INTEGRATION: AI CHATBOT ---

function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    chatWindow.classList.toggle('hidden');
}

function handleEnter(event) {
    if (event.key === 'Enter') {
        sendMessage();
    }
}

async function sendMessage() {
    const inputField = document.getElementById('user-input');
    const message = inputField.value.trim();
    
    if (message === "") return;

    // 1. Add User Message to UI
    addMessage(message, 'user');
    inputField.value = ""; 

    // 2. Show "Typing..." effect
    const typingId = "typing-" + Date.now();
    addMessage("SafeBot is thinking...", 'bot', typingId);

    try {
        // 3. CALL REAL BACKEND API
        const response = await fetch(`${API_URL}/chat`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: message })
        });
        
        const data = await response.json();

        // 4. Replace "Typing" with Real Response
        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.remove();
        
        addMessage(data.reply, 'bot');

        // --- THIS IS STEP 2: TRIGGER THE VOICE ---
        speakResponse(data.reply); 

    } catch (error) {
        const typingElement = document.getElementById(typingId);
        if (typingElement) typingElement.innerText = "Error: Backend is offline!";
        console.error("Chat Error:", error);
    }
}

function addMessage(text, sender, id = null) {
    const chatMessages = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('message', sender);
    if(id) msgDiv.id = id;
    msgDiv.innerHTML = `<p>${text}</p>`;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}
// --- TEXT TO SPEECH FUNCTION ---
function speakResponse(text) {
    // Check if the browser supports speech
    if ('speechSynthesis' in window) {
        // Stop any current speech (so it doesn't overlap)
        window.speechSynthesis.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        
        // Optional: Customize the voice
        utterance.pitch = 1; // 0 to 2
        utterance.rate = 1;  // Speed (0.1 to 10)
        utterance.volume = 1; // 0 to 1

        // Pick a nice voice (optional)
        const voices = window.speechSynthesis.getVoices();
        // You can try to find a specific voice here, but the default is fine
        
        window.speechSynthesis.speak(utterance);
    } else {
        console.error("Speech Synthesis not supported in this browser.");
    }
}
// --- THE GAME CHANGER: AUTONOMOUS CRISIS MANAGEMENT ---

function triggerGameChanger() {
    // 1. Transform the entire UI Theme
    document.body.classList.add('crisis-mode');

    // 2. Update Bio-Shield Stats
    const airVal = document.getElementById('air-quality');
    const co2Val = document.getElementById('co2-level');
    if(airVal) airVal.innerText = "THREAT DETECTED";
    if(co2Val) {
        co2Val.innerText = "CO2: 1200ppm (DANGER)";
        co2Val.style.color = "#ff4757";
    }

    // 3. Update the AI Vision Card (From previous step)
    const visionTag = document.querySelector('.identity-tag');
    if(visionTag) {
        visionTag.innerText = "PROTOCOL: LOCKDOWN ACTIVE";
        visionTag.style.background = "red";
    }

    // 4. The AI Voice takes complete control
    const crisisMsg = "CRITICAL ALERT. My external sensors have detected a hazardous incident on the primary route. I have autonomously locked the bus doors, activated the internal air filtration shield, and re-routed the driver to the nearest safe zone. Emergency services have been sent the bus's encrypted black-box data. Rohan is in safe-mode.";

    addMessage(crisisMsg, 'bot');
    speakResponse(crisisMsg);

    // 5. Update the Map (Visual feedback)
    const trafficPill = document.getElementById('traffic-prediction');
    if(trafficPill) {
        trafficPill.innerHTML = `<i class="fa-solid fa-shield-virus"></i> AI: BI-PASS ROUTE ENGAGED`;
        trafficPill.style.color = "#ff4757";
    }
}
// ==========================================
// NEW UNIQUE FEATURES LOGIC
// ==========================================

// This function runs when you click the "Authenticate Now" button
async function triggerHandover() {
    const btn = document.getElementById('auth-btn');
    const status = document.getElementById('handover-status');
    const card = document.querySelector('.handover-card');

    // 1. Start the "Scanning" effect
    btn.innerText = "Scanning Face ID...";
    status.innerText = "Proximity Syncing...";
    card.classList.add('handover-active');

    setTimeout(() => {
        // 2. Mid-way point: Parent is found
        status.innerText = "Parent Verified ✔";
        btn.innerText = "Unlocking Bus Door...";
        
        // AI Voice explains what's happening
        const handoverMsg = "Proximity Match Found. SafePass Biometric Authenticated. Unlocking rear door for Rohan's secure handover.";
        addMessage(handoverMsg, 'bot');
        speakResponse(handoverMsg);

        setTimeout(() => {
            // 3. Success: Handover done
            status.innerText = "Handover Complete";
            btn.style.display = "none";
            card.classList.remove('handover-active');
            card.classList.add('handover-success');
            
            // Update the main status to show child is home
            document.getElementById('status-text').innerText = "Safe with Parent";
            document.querySelector('.safe').style.borderLeft = "5px solid #2ecc71";
        }, 3000); // Wait 3 seconds to "unlock"
        
    }, 3000); // Wait 3 seconds to "scan"
}

// This function automatically triggers the mood update
function simulateWellbeingCheck() {
    setTimeout(() => {
        const moodMsg = "Safebot Insight: I've noticed Rohan has been unusually quiet today. I suggest asking him about his day.";
        addMessage(moodMsg, 'bot');
        speakResponse(moodMsg);
        
        const moodStatus = document.getElementById('mood-status');
        if(moodStatus) {
            moodStatus.innerText = "Slightly Stressed";
            document.getElementById('mood-detail').innerText = "AI Analysis: Social Fatigue";
            document.getElementById('mood-detail').style.color = "#f39c12";
        }
    }, 7000); // Happens 7 seconds after dashboard opens
}