import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Client } from './src/module/auth/authModels/client.model.js';
import { User } from './src/module/auth/authModels/user.model.js';

dotenv.config();

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);


  // Create admin user
  const existingAdmin = await User.findOne({ email: 'admin@sso.com' });
  if (!existingAdmin) {
    await User.create({
      name: 'Admin',
      email: 'admin@sso.com',
      password: 'AdminPass@999',
      role: 'admin'
    });
    console.log('✅ Admin user created');
    console.log('email: admin@sso.com');
    console.log('password: AdminPass@999');
  }

  const clientId = 'test-client-001';
  const clientSecret = 'super-secret-123';

  const existing = await Client.findOne({ clientId });
  if (existing) {
    console.log('Client already exists');
    process.exit(0);
  }

  await Client.create({
    clientId,
    clientSecret,
    name: 'Test App',
    redirectUris: ['http://localhost:3000/callback'],
    allowedScopes: ['openid', 'profile', 'email']
  });

  console.log('✅ Test client created');
  console.log(`clientId: ${clientId}`);
  console.log(`clientSecret: ${clientSecret}`);
  process.exit(0);
}

seed().catch(console.error);