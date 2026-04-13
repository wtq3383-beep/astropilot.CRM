const express = require('express');
const cors = require('cors');

const authRoutes = require('./modules/auth/routes');
const profileRoutes = require('./modules/profiles/routes');
const reportRoutes = require('./modules/reports/routes');
const ocrRoutes = require('./modules/ocr/routes');
const analysisRoutes = require('./modules/analysis/routes');
const fileRoutes = require('./modules/files/routes');
const reminderRoutes = require('./modules/reminders/routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({
    code: 0,
    message: 'ok',
    data: {
      service: 'jiandangguanjia-server',
      status: 'running'
    }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/ocr', ocrRoutes);
app.use('/api/analysis', analysisRoutes);
app.use('/api/reminders', reminderRoutes);

app.use((req, res) => {
  res.status(404).json({
    code: 404,
    message: 'Not Found',
    data: null
  });
});

app.listen(PORT, () => {
  console.log(`康档管家后端已启动: http://localhost:${PORT}`);
});
