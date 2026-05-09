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

async function test() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'nischay@theboringpeople.in',
    password: 'forge@123'
  });
  console.log('Mentor Login Response:', error ? error.message : 'Success! User ID: ' + data.user.id);

  if (data?.user) {
    const { data: userProfile, error: profileError } = await supabase
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .single();
    console.log('Profile:', profileError ? profileError.message : userProfile);
  }

  const { data: data2, error: error2 } = await supabase.auth.signInWithPassword({
    email: 'varun@theboringpeople.in',
    password: 'forge@123'
  });
  console.log('Student Login Response:', error2 ? error2.message : 'Success! User ID: ' + data2.user.id);
}
test();
