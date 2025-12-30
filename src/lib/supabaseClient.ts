import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  console.error('Invalid Supabase URL:', supabaseUrl);
}

export const supabase = createClient(
  supabaseUrl || '',
  supabaseAnonKey || ''
);

// TEMP: comment out dev auto-login
// if (import.meta.env.DEV === true) {
//   (async () => {
//     const { data } = await supabase.auth.getSession();
//     if (!data.session) {
//       // eslint-disable-next-line no-console
//       console.log("DEV AUTO-LOGIN ACTIVE");
//       await supabase.auth.signInWithPassword({
//         email: "dev@transaction.local",
//         password: "DevPassword123!"
//       });
//     }
//   })();
// }
