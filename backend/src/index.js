require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const { connectDB } = require('./config/database');
const config = require('./config/config');
const errorHandler = require('./middleware/error');

const app = express();

app.use(cors({ origin: config.CORS_ORIGINS, credentials: true }));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

app.get('/', (req, res) => res.json({ name: 'SkillBridge API', status: 'running' }));
app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/skills', require('./routes/skills'));
app.use('/api/v1/roadmap', require('./routes/roadmap'));
app.use('/api/v1/jobs', require('./routes/jobs'));
app.use('/api/v1/portfolio', require('./routes/portfolio'));
app.use('/api/v1/chat', require('./routes/chat'));
app.use('/api/v1/ai', require('./routes/ai'));
app.use('/api/v1/users', require('./routes/users'));
app.use('/api/v1/collaboration', require('./routes/collaboration'));
app.use('/api/v1/dashboard', require('./routes/dashboard'));

app.use(errorHandler);

connectDB()
  .then(() => {
    app.listen(config.PORT, '0.0.0.0', () => {
      console.log(`SkillBridge backend running on http://0.0.0.0:${config.PORT}`);
    });
  })
  .catch(err => {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  });
