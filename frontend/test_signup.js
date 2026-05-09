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

async function signUpTest() {
  const { data, error } = await supabase.auth.signUp({
    email: 'test_create@theboringpeople.in',
    password: 'forge@123'
  });
  console.log('SignUp Response:', error ? error.message : 'Success!');
}
signUpTest();
