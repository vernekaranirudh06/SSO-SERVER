import Joi from 'joi';

export const registerClientSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required(),
    redirectUris: Joi.array().items(Joi.string().uri()).min(1).required(),
    allowedScopes: Joi.array()
        .items(Joi.string().valid('openid', 'profile', 'email', 'offline_access'))
        .default(['openid', 'profile', 'email']),
});

export const adminLoginSchema = Joi.object({
  email: Joi.string().email().lowercase().trim().required(),
  password: Joi.string().required(),
});