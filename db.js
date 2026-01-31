const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join(__dirname, 'data', 'feedback.json');

// Ensure data folder exists
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });

// Ensure data file exists
if (!fs.existsSync(DATA_FILE)) {
  fs.writeFileSync(DATA_FILE, JSON.stringify([]));
}

module.exports = {
  DATA_FILE,
};

