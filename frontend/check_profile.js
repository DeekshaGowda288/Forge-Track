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

async function checkUserProfile() {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: 'nischay@theboringpeople.in',
    password: 'forge@123'
  });
  if (error) {
    console.error("Login failed:", error.message);
    return;
  }
  
  console.log("Logged in:", data.user.email, data.user.id);

  const { data: profile, error: pError } = await supabase
    .from('users')
    .select('*')
    .eq('id', data.user.id)
    .single();
    
  console.log("Profile DB:", pError ? pError.message : profile);
}
checkUserProfile();
