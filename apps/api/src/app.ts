import express from 'express';
import cors from 'cors';
import path from 'path';
import { authRouter } from './routes/auth.routes.js';
import { storeRouter } from './routes/store.routes.js';
import { themeRouter } from './routes/theme.routes.js';
import { productRouter } from './routes/product.routes.js';
import { domainRouter } from './routes/domain.routes.js';
import { orderRouter } from './routes/order.routes.js';
import { storefrontRouter } from './routes/storefront.routes.js';
import { uploadRouter } from './routes/upload.routes.js';
import { categoryRouter } from './routes/category.routes.js';
import { deliveryRouter } from './routes/delivery.routes.js';
import { couponRouter } from './routes/coupon.routes.js';
import { occasionRouter } from './routes/occasion.routes.js';

export function createApp() {
  const app = express();

  // Global middleware
  app.use(cors({
    origin: '*',
    credentials: true,
  }));
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // Static uploads directory
  const uploadsDir = path.resolve(process.cwd(), 'uploads');
  app.use('/uploads', express.static(uploadsDir));

  // Root healthcheck & platform status
  app.get('/health', (req, res) => {
    res.json({
      status: 'healthy',
      platform: 'AngelStore Gifting E-Commerce API',
      timestamp: new Date().toISOString(),
    });
  });

  // Public Storefront Engine routes (resolved by Host header or query param)
  app.use('/api/storefront', storefrontRouter);

  // Authenticated & Public Upload routes
  app.use('/api/upload', uploadRouter);

  // Authenticated Store Manager routes
  app.use('/api/auth', authRouter);
  app.use('/api/stores', storeRouter);
  app.use('/api/stores/:storeId/theme', themeRouter);
  app.use('/api/stores/:storeId/products', productRouter);
  app.use('/api/stores/:storeId/domains', domainRouter);
  app.use('/api/stores/:storeId/orders', orderRouter);
  app.use('/api/stores/:storeId/categories', categoryRouter);
  app.use('/api/stores/:storeId/delivery', deliveryRouter);
  app.use('/api/stores/:storeId/coupons', couponRouter);
  app.use('/api/stores/:storeId/occasions', occasionRouter);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      error: 'Not Found',
      path: req.originalUrl,
      method: req.method,
    });
  });

  return app;
}
