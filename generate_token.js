import jwt from 'jsonwebtoken';

const jwtSecret = '2b7e151628aed2a6abf7158809cf4f3c';
const userId = '74776c10-9cac-4a65-9a54-5b50a4da0a75';
const email = 'buka4chocksy@gmail.com';

const payload = {
  id: userId,
  email: email,
  role: 'user', // Wait, the role in User table might be 'user' or 'admin'. Let's check from MongoDB users collection if needed. In check_screener.js, Peter was user.
  user_metadata: {
    full_name: 'Peter Ochoko'
  }
};

const token = jwt.sign(payload, jwtSecret, { expiresIn: '7d' });
console.log('--- GENERATED TOKEN ---');
console.log(token);
console.log('\n--- BROWSER LOCALSTORAGE PASTE STRING ---');
const sbObj = {
  access_token: token,
  token_type: 'bearer',
  expires_in: 604800,
  refresh_token: 'dummy_refresh_token',
  user: {
    id: userId,
    aud: 'authenticated',
    role: 'authenticated',
    email: email,
    email_confirmed_at: '2026-06-10T20:15:43.327Z',
    phone: '',
    confirmed_at: '2026-06-10T20:15:43.327Z',
    last_sign_in_at: '2026-06-10T20:15:43.327Z',
    app_metadata: { provider: 'email', providers: ['email'] },
    user_metadata: {
      full_name: 'Peter Ochoko'
    },
    identities: [],
    created_at: '2026-06-10T20:15:43.327Z',
    updated_at: '2026-06-10T21:47:45.821Z'
  },
  expires_at: Math.floor(Date.now() / 1000) + 604800
};

console.log(`localStorage.setItem('sb-sb_publishable_ACJWlzQHlZjBReguHvf0xg_3BJgxAaH-auth-token', JSON.stringify(${JSON.stringify(sbObj)}));`);
