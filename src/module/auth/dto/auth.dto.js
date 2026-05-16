import Joi from 'joi';

export const registerSchema = Joi.object({
    name: Joi.string().trim().min(2).max(50).required(),
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().min(6).max(32).required(),
});

export const loginSchema = Joi.object({
    email: Joi.string().email().lowercase().trim().required(),
    password: Joi.string().required(),
});

export const authorizeSchema = Joi.object({
    client_id: Joi.string().required(),
    redirect_uri: Joi.string().uri().required(),
    response_type: Joi.string().valid('code').required(),
    scope: Joi.string().required(),
    state: Joi.string().required(),
    code_challenge: Joi.string().optional(),
    code_challenge_method: Joi.string().valid('S256', 'plain').optional(),
    nonce: Joi.string().optional(),
});

export const tokenSchema = Joi.object({
    grant_type: Joi.string().valid('authorization_code', 'refresh_token').required(),
    code: Joi.string().when('grant_type', {
    is: 'authorization_code',
    then: Joi.required(),
    otherwise: Joi.optional()
    }),
    redirect_uri: Joi.string().uri().when('grant_type', {
    is: 'authorization_code',
    then: Joi.required(),
    otherwise: Joi.optional()
    }),
    client_id: Joi.string().required(),
    client_secret: Joi.string().required(),
    refresh_token: Joi.string().when('grant_type', {
    is: 'refresh_token',
    then: Joi.required(),
    otherwise: Joi.optional()
    }),
    code_verifier: Joi.string().optional(),
});