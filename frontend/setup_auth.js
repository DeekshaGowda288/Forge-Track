import pg from 'pg';
const { Client } = pg;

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

async function setup() {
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
    console.log('Connected to database.');

    // Ensure pgcrypto is enabled
    await client.query('CREATE EXTENSION IF NOT EXISTS pgcrypto');

    const users = [
      {
        id: '00000000-0000-0000-0000-000000000001',
        email: 'nischay@theboringpeople.in',
        password: 'forge@123'
      },
      {
        id: '00000000-0000-0000-0000-000000000002',
        email: 'varun@theboringpeople.in',
        password: 'forge@123'
      }
    ];

    for (const user of users) {
      console.log(`Creating/Updating auth account for ${user.email}...`);

      // Check if user exists
      const { rowCount } = await client.query('SELECT id FROM auth.users WHERE email = $1', [user.email]);

      if (rowCount === 0) {
        // Insert new user
        await client.query(`
          INSERT INTO auth.users (
            instance_id, id, aud, role, email, encrypted_password, 
            email_confirmed_at, recovery_sent_at, last_sign_in_at, 
            raw_app_meta_data, raw_user_meta_data, created_at, updated_at, 
            confirmation_token, email_change, email_change_token_new, recovery_token
          ) VALUES (
            '00000000-0000-0000-0000-000000000000',
            $1,
            'authenticated',
            'authenticated',
            $2,
            crypt($3, gen_salt('bf', 10)),
            now(),
            now(),
            now(),
            '{"provider":"email","providers":["email"]}',
            '{}',
            now(),
            now(),
            '',
            '',
            '',
            ''
          )
        `, [user.id, user.email, user.password]);
      } else {
        // Update existing user safely
        await client.query(`
          UPDATE auth.users 
          SET encrypted_password = crypt($2, gen_salt('bf', 10)),
              updated_at = now()
          WHERE email = $1
        `, [user.email, user.password]);
      }

      // Also ensure public.users has the right entry (though seed should have done this)
      // For student, we also need to link to students table
      // Let's assume seed.sql was run and these IDs match.
    }

    console.log('✅ Auth setup complete. Password for all accounts is: forge@123');

  } catch (err) {
    console.error('❌ Setup Failed:', err.message);
  } finally {
    await client.end();
  }
}

setup();
