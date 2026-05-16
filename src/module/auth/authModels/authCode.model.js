import mongoose from 'mongoose';

const authCodeSchema = new mongoose.Schema({
    code: {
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
    codeChallenge: {
        type: String,
        default: null       
    },
    codeChallengeMethod: {
        type: String,
        enum: ['S256', 'plain', null],
        default: null
    },
    expiresAt: {
        type: Date,
        required: true
    },
    used: {
        type: Boolean,
        default: false
    }
}, { timestamps: true });

// Auto delete expired codes from MongoDB
authCodeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AuthCode = mongoose.model('AuthCode', authCodeSchema);