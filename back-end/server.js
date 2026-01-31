
const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'database.json');

app.use(cors());
app.use(express.json());

// --- DATABASE HELPERS ---
const readDB = () => {
    if (!fs.existsSync(DB_FILE)) {
        fs.writeFileSync(DB_FILE, JSON.stringify({ students: [], attendance: [], alerts: [], busLocation: { lat: 28.61, lng: 77.2, speed: 0 }, chatHistory: [] }));
    }
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
};

const writeDB = (data) => {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
};

// --- ROUTES ---

app.get('/', (req, res) => {
    res.send("<h1>SERVER VERSION 8.0: AI CHATBOT ONLINE 🤖</h1>");
});

// 1. STUDENTS & ATTENDANCE & BUS
app.get('/api/students', (req, res) => res.json(readDB().students));
app.get('/api/attendance', (req, res) => res.json(readDB().attendance));
app.get('/api/bus-location', (req, res) => res.json(readDB().busLocation));
app.get('/api/alerts', (req, res) => res.json(readDB().alerts || []));

// 2. SOS
app.post('/api/sos', (req, res) => {
    const db = readDB();
    const newAlert = { id: Date.now(), ...req.body, timestamp: new Date().toLocaleString() };
    if(!db.alerts) db.alerts = [];
    db.alerts.unshift(newAlert);
    writeDB(db);
    res.status(201).json({ status: "ALERTS_SENT", alert: newAlert });
});

// 3. AI CHATBOT API (NEW)
app.post('/api/chat', (req, res) => {
    const { message } = req.body;
    const db = readDB();
    
    let botReply = "";
    const input = message.toLowerCase();

    // Intent-based Logic (Mock AI)
    if (input.includes("hi") || input.includes("hello")) {
        botReply = "Hello! I am SafeBot. I can help you track the bus or contact the driver.";
    } 
    else if (input.includes("where") || input.includes("location") || input.includes("bus")) {
        const loc = db.busLocation;
        botReply = `The bus is currently at Lat: ${loc.lat}, Lng: ${loc.lng}. Speed: ${loc.speed}.`;
    } 
    else if (input.includes("driver") || input.includes("call")) {
        botReply = "The driver for today is Mr. Ramesh. You can reach him at +91-9876543210.";
    }
    else if (input.includes("status") || input.includes("student")) {
        const student = db.students[0] || { name: "the student", status: "Unknown" };
        botReply = `${student.name} is currently: ${student.status}.`;
    }
    else {
        botReply = "I'm sorry, I didn't quite catch that. Try asking 'Where is the bus?' or 'Status of my child'.";
    }

    // Save chat to history
    const chatEntry = { user: message, bot: botReply, timestamp: new Date().toLocaleString() };
    db.chatHistory.push(chatEntry);
    writeDB(db);

    res.json({ reply: botReply });
});

app.listen(PORT, () => console.log(`🚀 SERVER 8.0 RUNNING ON PORT ${PORT}`));