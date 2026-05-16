import { Router } from "express";
import {registerSchema,loginSchema,authorizeSchema,tokenSchema} from './dto/auth.dto.js'
import {dtoValidate} from '../../comman/middleware/validate.js';
import {authenticate} from '../../comman/middleware/authenticate.js';
import { authLimiter } from '../../comman/middleware/rateLimiter.middleware.js';

import {authorizeSubmit,register,login,authorize,token,userinfo,logout} from './auth.controller.js'
// Validate is do Dto
const router=Router();


// Self Auth routes
router.post('/register',dtoValidate(registerSchema),register);
router.post('/login',authLimiter,dtoValidate(loginSchema),login);

// OIDC/OAuth
router.get('/authorize',authorize);
router.post('/authorize',authLimiter, authorizeSubmit); 

router.post('/token',authLimiter,dtoValidate(tokenSchema),token);

//Protected Routes
router.get('/userinfo',authenticate,userinfo);
router.get('/logout', authenticate, logout);



export default router;