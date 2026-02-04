const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// 🔧 Serve frontend files from the frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// 🔧 Serve static images (e.g., /static/images/organic.png)
app.use('/static', express.static(path.join(__dirname, '../static')));

// ------------------------------
// 🧠 Waste Classification Logic
// ------------------------------
const classificationLogs = [];

function classifyWaste(wasteName) {
  const lowerName = wasteName.toLowerCase();
  if (lowerName.includes('plastic') || lowerName.includes('bottle')) return 'Recyclable';
  if (lowerName.includes('banana') || lowerName.includes('food') || lowerName.includes('vegetable')) return 'Biodegradable';
  if (lowerName.includes('battery') || lowerName.includes('paint')) return 'Hazardous';
  return 'General';
}

// 🚀 POST /classify
app.post('/classify', (req, res) => {
  const { wasteName } = req.body;
  const category = classifyWaste(wasteName);

  let finalCategory = category;

  // Handle external model labels
  if (finalCategory === "Organic") {
    finalCategory = "Biodegradable";
  }

  let awarenessTip = "";

  if (finalCategory === "Biodegradable") {
    awarenessTip = "Biodegradable waste includes food scraps, paper, and natural materials. Compost if possible.";
  } else if (finalCategory === "Recyclable") {
    awarenessTip = "Recyclable waste includes paper, plastic, metal, and glass. Make sure to clean before recycling.";
  } else if (finalCategory === "Hazardous") {
    awarenessTip = "Hazardous waste should be disposed of at special facilities. Don't throw in regular bins.";
  } else {
    awarenessTip = "General waste includes things that can't be recycled. Reduce usage where possible.";
  }

  // Log the classification
  const logEntry = {
    waste: wasteName,
    category,
    timestamp: new Date().toISOString()
  };
  classificationLogs.push(logEntry);

  res.json({ category: finalCategory, awarenessTip });
});

// ✅ EXTRA: POST /log — Add manual log entry (e.g., from logs.html)
app.post('/log', (req, res) => {
  const { waste, category } = req.body;

  if (!waste || !category) {
    return res.status(400).json({ error: 'Waste and category are required' });
  }

  const newLog = {
    waste,
    category,
    timestamp: new Date().toISOString()
  };

  classificationLogs.push(newLog);
  res.status(201).json({ message: 'Log added successfully', log: newLog });
});

// 📊 GET /logs
app.get('/logs', (req, res) => {
  res.json(classificationLogs);
});

// 🗑️ DELETE /logs - Clear all logs
app.delete('/logs', (req, res) => {
  classificationLogs.length = 0;
  res.json({ message: '🗑️ All classification logs have been cleared.' });
});

// 🔗 Default route (homepage)
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// ✅ Start the server
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
}); 