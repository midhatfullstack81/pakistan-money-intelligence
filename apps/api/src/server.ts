import { app } from './app';
import { config } from './config';

app.listen(config.PORT, () => {
  console.log(`PMI API running on port ${config.PORT} (${config.NODE_ENV})`);
});