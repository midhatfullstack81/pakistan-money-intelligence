import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { config } from './config';
import { errorHandler, notFound } from './middleware/errorHandler';
import { calculationsRouter } from './routes/calculations';
import { catalogRouter } from './routes/catalog';
import { changesRouter } from './routes/changes';
import { compareRouter } from './routes/compare';
import { healthRouter } from './routes/health';
import { portfolioRouter } from './routes/portfolio';
import { productsRouter } from './routes/products';
import { taxRulesRouter } from './routes/taxRules';

export const app = express();

// The host puts a proxy in front of the API; trust it so each user's real address is used.
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: config.corsOrigins.length > 0 ? config.corsOrigins : false }));
app.use(
  rateLimit({
    windowMs: 60_000,
    limit: 120,
    standardHeaders: 'draft-7',
    legacyHeaders: false
  })
);
app.use(express.json());

app.use(healthRouter);
app.use('/api/v1', catalogRouter);
app.use('/api/v1', productsRouter);
app.use('/api/v1', taxRulesRouter);
app.use('/api/v1', calculationsRouter);
app.use('/api/v1', compareRouter);
app.use('/api/v1', portfolioRouter);
app.use('/api/v1', changesRouter);

app.use(notFound);
app.use(errorHandler);