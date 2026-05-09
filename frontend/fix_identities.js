import pg from 'pg';
const { Client } = pg;

async function setupIdentities() {
  const client = new Client({
    host: 'db.olzghrvomdyywqsdprob.supabase.co',
    port: 5432,
    database: 'postgres',
    user: 'postgres',
    password: '2846@Forge2',
    ssl: { rejectUnauthorized: false }
  });

  try {
    await client.connect();

    const users = [
      { id: '00000000-0000-0000-0000-000000000001', email: 'nischay@theboringpeople.in' },
      { id: '00000000-0000-0000-0000-000000000002', email: 'varun@theboringpeople.in' }
    ];

    for (const user of users) {
      // Check if identity exists
      const res = await client.query('SELECT 1 FROM auth.identities WHERE user_id = $1 AND provider = $2', [user.id, 'email']);

      if (res.rowCount === 0) {
        console.log(`Inserting identity for ${user.email}`);
        await client.query(`
          INSERT INTO auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
          VALUES (gen_random_uuid(), $1::text, $1::uuid, $2, 'email', now(), now(), now())
        `, [
          user.id,
          JSON.stringify({ sub: user.id, email: user.email, email_verified: true, phone_verified: false })
        ]);
      } else {
        console.log(`Identity already exists for ${user.email}`);
      }
    }
  } catch (e) {
    console.error(e);
  } finally {
    await client.end();
  }
}
setupIdentities();
