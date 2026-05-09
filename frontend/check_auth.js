import pg from 'pg';
const { Client } = pg;

async function check() {
  const client = new Client({
    host: 'db.olzghrvomdyywqsdprob.supabase.co',
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: '2846@Forge2',
    ssl: { rejectUnauthorized: false }
  });

  await client.connect();
  const res = await client.query("SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'auth' AND table_name = 'identities';");
  console.log('Columns:', res.rows);
  await client.end();
}
check();
