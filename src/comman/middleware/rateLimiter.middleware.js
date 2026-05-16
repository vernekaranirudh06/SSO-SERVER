import rateLimit from 'express-rate-limit';

// Strict limiter for auth endpoints (login, token)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 attempts per window
    message: {
        error: 'too_many_requests',
        message: 'Too many attempts, please try again after 15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
});

// Looser limiter for general endpoints
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
    max: 100,
    message: {
        error: 'too_many_requests',
        message: 'Too many requests, please slow down'
    },
    standardHeaders: true,
    legacyHeaders: false
});