import pg from 'pg';
import fs from 'fs';
import path from 'path';

// Load .env.local to get correct database credentials
let dbPassword = process.env.SUPABASE_DB_PASSWORD || 'your-db-password';
let dbHost = 'db.zeuxeftbjqnvehrnxofb.supabase.co'; // Assuming zeux... based on .env.local

try {
  const envContent = fs.readFileSync('.env.local', 'utf8');
  if (envContent.includes('VITE_SUPABASE_URL=')) {
     const urlLine = envContent.split('\n').find(l => l.startsWith('VITE_SUPABASE_URL='));
     if (urlLine) {
        const urlId = urlLine.split('//')[1].split('.')[0];
        dbHost = `db.${urlId}.supabase.co`;
     }
  }
} catch(e) {}

const { Client } = pg;

async function runSql() {
  const client = new Client({
    host: dbHost,
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: dbPassword,
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();
    console.log('Connected to Supabase DB successfully!');

    // Read schema.sql
    const schemaPath = path.resolve('..', 'backend', 'supabase', 'schema.sql');
    console.log('Reading:', schemaPath);
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');

    console.log('Executing schema.sql...');
    await client.query(schemaSql);
    console.log('Schema applied successfully.');

    // Read seed.sql
    const seedPath = path.resolve('..', 'backend', 'supabase', 'seed.sql');
    console.log('Reading:', seedPath);
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('Executing seed.sql...');
    await client.query(seedSql);
    console.log('Seed data applied successfully.');

  } catch (err) {
    console.error('Execution Failed:', err.message);
  } finally {
    await client.end();
  }
}

runSql();
