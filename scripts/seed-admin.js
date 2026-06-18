'use strict';

/**
 * Seed script — creates the first admin user.
 * Run: node scripts/seed-admin.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const supabase = require('../config/supabase');
const { hash }  = require('../utils/hash');

const ADMIN_EMAIL    = process.env.SEED_ADMIN_EMAIL    || 'admin@mytuudle.com';
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || 'Admin@1234';
const ADMIN_NAME     = process.env.SEED_ADMIN_NAME     || 'Super Admin';

async function seed() {
  console.log(`🌱 Seeding admin: ${ADMIN_EMAIL}`);

  const password_hash = await hash(ADMIN_PASSWORD);

  const { data, error } = await supabase
    .from('admin_users')
    .upsert({ email: ADMIN_EMAIL, password_hash, name: ADMIN_NAME }, { onConflict: 'email' })
    .select('id, email, name')
    .single();

  if (error) {
    console.error('❌ Seed failed:', error.message);
    process.exit(1);
  }

  console.log('✅ Admin seeded:', data);
  console.log(`   Email:    ${ADMIN_EMAIL}`);
  console.log(`   Password: ${ADMIN_PASSWORD}`);
  console.log('   ⚠️  Change the password immediately after first login!');
  process.exit(0);
}

seed();
