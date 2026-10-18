require('dotenv').config();
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health-check endpoint (Also used for NFR-05 cold-start wake-up)
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'SmartRelief SL Backend API',
    timestamp: new Date().toISOString()
  });
});

// Mount Authentication & RBAC Routes (SRSL-24 & SRSL-32)
app.use('/api/auth', authRoutes);

app.listen(PORT, () => {
  console.log(`SmartRelief SL Server running on http://localhost:${PORT}`);
});