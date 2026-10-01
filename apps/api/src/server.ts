import express from 'express';

const app = express();
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'pakistan-money-intelligence-api' });
});

app.get('/api/v1/products', (_req, res) => {
  res.json({ data: [], message: 'Product directory coming from the normalized database.' });
});

app.get('/api/v1/rates/latest', (_req, res) => {
  res.json({ data: [] });
});

app.get('/api/v1/fuel/latest', (_req, res) => {
  res.json({ data: null });
});

app.post('/api/v1/calculations/profit', (req, res) => {
  const { amount, annualRate, taxRate = 0 } = req.body;
  const gross = Number(amount) * Number(annualRate) / 100;
  const tax = gross * Number(taxRate) / 100;
  res.json({
    amount,
    grossProfit: gross,
    tax,
    netProfit: gross - tax
  });
});

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => {
  console.log(`PMI API running on port ${port}`);
});
