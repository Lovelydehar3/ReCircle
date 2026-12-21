const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const env = require('./config/env');
const apiRouter = require('./routes');
const healthRoutes = require('./routes/health.routes');
const AppError = require('./utils/AppError');
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();
app.locals.allowedEmailDomains = env.allowedEmailDomains;

if (env.nodeEnv === 'production') {
  app.set('trust proxy', 1);
}
app.disable('x-powered-by');

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (env.clientUrls.includes(normalized)) return callback(null, true);
      return callback(
        new AppError(403, 'Origin not allowed by CORS', { code: 'CORS_ORIGIN_NOT_ALLOWED' }),
      );
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use('/api/v1/uploads', express.json({ limit: '2mb' }));
app.use(express.json({ limit: '100kb' }));

app.use('/health', healthRoutes);
app.use('/api/v1/health', healthRoutes);
app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
