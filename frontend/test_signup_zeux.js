import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

const envFile = fs.readFileSync('.env.local', 'utf8');
const envVars = {};
envFile.split('\n').forEach(line => {
  const [key, ...val] = line.split('=');
  if (key && val.length) envVars[key.trim()] = val.join('=').trim().replace(/"/g, '');
});

const supabaseUrl = envVars['VITE_SUPABASE_URL'] || '';
const supabaseAnonKey = envVars['VITE_SUPABASE_ANON_KEY'] || '';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testSign() {
  console.log("Checking project:", supabaseUrl);
  const { data, error } = await supabase.auth.signUp({
    email: 'nischay@theboringpeople.in',
    password: 'forge@123'
  });
  console.log('nischay signup:', error ? error.message : 'Success!');

  const { data: d2, error: e2 } = await supabase.auth.signUp({
    email: 'varun@theboringpeople.in',
    password: 'forge@123'
  });
  console.log('varun signup:', e2 ? e2.message : 'Success!');
}
testSign();
