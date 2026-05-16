import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const clientSchema = new mongoose.Schema({
  clientId: {
    type: String,
    required: true,
    unique: true
  },
  clientSecret: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  redirectUris: {
    type: [String],
    required: true
  },
  allowedScopes: {
    type: [String],
    default: ['openid', 'profile', 'email']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, { timestamps: true });

clientSchema.pre('save', async function() {
  if (!this.isModified('clientSecret')) return;
  this.clientSecret = await bcrypt.hash(this.clientSecret, 12);
});

clientSchema.methods.compareSecret = async function(secret) {
  if (!secret) throw new Error('Secret is required');
  return bcrypt.compare(secret, this.clientSecret);
};

export const Client = mongoose.model('Client', clientSchema);