import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';
import { authenticate } from './middleware/auth.js';
import { upload } from './middleware/upload.js';
import { sendSuccess } from './utils/apiResponse.js';

import authRoutes from './modules/auth/routes.js';
import destinationRoutes from './modules/destinations/routes.js';
import propertyRoutes from './modules/properties/routes.js';
import inventoryRoutes from './modules/inventory/routes.js';
import packageRoutes from './modules/packages/routes.js';
import transportRoutes from './modules/transport/routes.js';
import experienceRoutes from './modules/experiences/routes.js';
import bookingRoutes from './modules/bookings/routes.js';
import paymentRoutes from './modules/payments/routes.js';
import partnerRoutes from './modules/partners/routes.js';
import customerRoutes from './modules/customers/routes.js';
import operationsRoutes from './modules/operations/routes.js';
import cmsRoutes from './modules/cms/routes.js';
import servicesRoutes from './modules/services/routes.js';
import devotionalRoutes from './modules/devotional/routes.js';
import eventsRoutes from './modules/events/routes.js';
import enquiriesRoutes from './modules/enquiries/routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);
app.use(cors({ origin: env.frontendUrl, credentials: true }));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(env.nodeEnv === 'development' ? 'dev' : 'combined'));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/v1', apiLimiter);

app.use('/uploads', express.static(path.resolve(__dirname, '../uploads')));

app.get('/api/v1/health', (_req, res) => {
  return sendSuccess(res, 'Seaesta API is healthy', {
    service: 'seaesta-backend',
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/v1/uploads', authenticate, upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No file uploaded' });
  }
  return sendSuccess(res, 'File uploaded successfully', {
    filename: req.file.filename,
    url: `/uploads/${req.file.filename}`,
  }, 201);
});

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/destinations', destinationRoutes);
app.use('/api/v1/properties', propertyRoutes);
app.use('/api/v1/inventory', inventoryRoutes);
app.use('/api/v1/packages', packageRoutes);
app.use('/api/v1/transport', transportRoutes);
app.use('/api/v1/experiences', experienceRoutes);
app.use('/api/v1/bookings', bookingRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/partners', partnerRoutes);
app.use('/api/v1/customers', customerRoutes);
app.use('/api/v1/operations', operationsRoutes);
app.use('/api/v1/cms', cmsRoutes);
app.use('/api/v1/services', servicesRoutes);
app.use('/api/v1/devotional', devotionalRoutes);
app.use('/api/v1/events', eventsRoutes);
app.use('/api/v1/enquiries', enquiriesRoutes);

app.use('/api/*', (_req, res) => {
  res.status(404).json({ success: false, message: 'API route not found' });
});

// Serve built React frontend in production / Plesk single-app deployment
const frontendDistPath = path.resolve(__dirname, '../../frontend/dist');
if (fs.existsSync(path.join(frontendDistPath, 'index.html'))) {
  app.use('/assets', express.static(path.join(frontendDistPath, 'assets')));
  app.use('/images', express.static(path.join(frontendDistPath, 'images')));
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    if (req.path.startsWith('/assets/') || req.path.startsWith('/images/')) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }
    return res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
  });
}

app.use(errorHandler);

export default app;
