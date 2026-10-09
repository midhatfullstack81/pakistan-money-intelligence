import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import pg from 'pg';
import { rateFileSchema } from './validators/rateFile';

const rootDir = fileURLToPath(new URL('../../../', import.meta.url));
loadEnv({ path: resolve(rootDir, '.env') });

interface SourceInput {
  url: string;
  documentReference: string;
  type: string;
}

async function getSourceId(
  client: pg.Client,
  provider: string,
  source: SourceInput
): Promise<string> {
  const found = await client.query('select id from rate_sources where source_url = $1 limit 1', [
    source.url
  ]);
  const existingId = found.rows[0]?.id as string | undefined;

  if (existingId) {
    await client.query('update rate_sources set last_checked_at = now() where id = $1', [
      existingId
    ]);
    return existingId;
  }

  const created = await client.query(
    `insert into rate_sources (provider, source_url, document_reference, source_type, last_checked_at)
     values ($1, $2, $3, $4, now())
     returning id`,
    [provider, source.url, source.documentReference, source.type]
  );
  return created.rows[0].id as string;
}

async function run(): Promise<void> {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const fileArg = args.find((arg) => !arg.startsWith('--'));

  if (!fileArg) {
    throw new Error('Usage: import-rates <file path from the repo root> [--dry-run]');
  }

  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is not set in the .env file');

  const parsed = rateFileSchema.safeParse(
    JSON.parse(await readFile(resolve(rootDir, fileArg), 'utf8'))
  );
  if (!parsed.success) {
    throw new Error(`Invalid rate file:\n${JSON.stringify(parsed.error.issues, null, 2)}`);
  }

  const file = parsed.data;
  const status = file.verified ? 'verified' : 'unverified';

  const caFile = process.env.DATABASE_SSL_CA_FILE;
  const client = new pg.Client({
    connectionString: databaseUrl,
    ssl: caFile
      ? { ca: await readFile(resolve(rootDir, caFile), 'utf8'), rejectUnauthorized: true }
      : { rejectUnauthorized: false }
  });
  await client.connect();

  try {
    await client.query('begin');

    const newRateIds: string[] = [];
    let skipped = 0;

    for (const rate of file.rates) {
      const label = `${rate.provider} / ${rate.product} ${rate.rate}% from ${rate.effectiveFrom}`;

      const product = await client.query(
        `select p.id
         from financial_products p
         join providers v on v.id = p.provider_id
         where v.name = $1 and p.name = $2`,
        [rate.provider, rate.product]
      );
      const productId = product.rows[0]?.id as string | undefined;
      if (!productId) throw new Error(`Unknown product: ${rate.provider} / ${rate.product}`);

      if (file.verified) {
        const duplicate = await client.query(
          `select 1 from product_rates
           where product_id = $1
             and effective_from = $2
             and coalesce(tenor_months, 0) = coalesce($3::int, 0)
             and coalesce(minimum_balance, 0) = coalesce($4::numeric, 0)
             and verification_status = 'verified'`,
          [productId, rate.effectiveFrom, rate.tenorMonths, rate.minimumBalance]
        );
        if (duplicate.rows.length > 0) {
          console.log(`skipped (already recorded): ${label}`);
          skipped += 1;
          continue;
        }
      }

      const sourceId = await getSourceId(client, rate.provider, rate.source);

      const inserted = await client.query(
        `insert into product_rates
           (product_id, rate, rate_type, payout_frequency, tenor_months, minimum_balance,
            maximum_balance, effective_from, published_at, source_id, verification_status,
            fetched_at, verified_at, notes)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, now(), $12, $13)
         returning id`,
        [
          productId,
          rate.rate,
          rate.rateType,
          rate.payoutFrequency,
          rate.tenorMonths,
          rate.minimumBalance,
          rate.maximumBalance,
          rate.effectiveFrom,
          rate.publishedAt,
          sourceId,
          status,
          file.verified ? new Date() : null,
          rate.notes
        ]
      );
      newRateIds.push(inserted.rows[0].id as string);
      console.log(`inserted (${status}): ${label}`);
    }

    if (newRateIds.length > 0) {
      const changes = await client.query(
        `select v.name as provider, p.name as product,
                c.old_rate::float8 as old_rate, c.new_rate::float8 as new_rate
         from rate_changes c
         join financial_products p on p.id = c.product_id
         join providers v on v.id = p.provider_id
         where c.new_rate_id = any($1::uuid[])`,
        [newRateIds]
      );
      if (changes.rows.length === 0) {
        console.log('No rate changes detected.');
      }
      for (const change of changes.rows) {
        console.log(
          `RATE CHANGE: ${change.provider} / ${change.product}: ${change.old_rate}% -> ${change.new_rate}%`
        );
      }
    } else {
      console.log('No new rates. No rate changes detected.');
    }

    if (dryRun) {
      await client.query('rollback');
      console.log('Dry run: nothing was saved.');
    } else {
      await client.query('commit');
      console.log(`Done: ${newRateIds.length} inserted, ${skipped} skipped.`);
    }
  } catch (err) {
    await client.query('rollback');
    throw err;
  } finally {
    await client.end();
  }
}

run().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});