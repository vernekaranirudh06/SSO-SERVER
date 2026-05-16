import mongoose from 'mongoose';
import bcrypt from 'bcrypt'

const refreshTokenSchema = new mongoose.Schema({
    tokenHash: {
        type: String,
        required: true,
        unique: true
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    clientId: {
        type: String,
        required: true
    },
    scope: {
        type: [String],
        required: true
    },
    expiresAt: {
        type: Date,
        required: true
    },
    revoked: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });


refreshTokenSchema.pre('save',async function(){
    if(!this.isModified('tokenHash')) return 
    this.tokenHash= await bcrypt.hash(this.tokenHash,12)
})

refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model('RefreshToken', refreshTokenSchema);