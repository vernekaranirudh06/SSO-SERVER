import { Router } from "express";
import {registerClient,listClients,getClient,listUsers,getUser,toggleUser,deleteClient,adminLogin} from './admin.controller.js';

import {dtoValidate} from '../../../comman/middleware/validate.js'
import {registerClientSchema,adminLoginSchema} from '../dto/admin.dto.js'

import {adminAuth} from '../../../comman/middleware/adminAuth.middleware.js'


const router= Router();

router.post('/login', dtoValidate(adminLoginSchema), adminLogin);

// CLient manageent
router.post('/clients',adminAuth,dtoValidate(registerClientSchema),registerClient);
router.get('/clients',adminAuth,listClients);
router.get('/clients/:id',adminAuth,getClient);
router.delete('/clients/:id',adminAuth,deleteClient);

// User management

router.get('/users',adminAuth,listUsers);
router.get('/users/:id',adminAuth,getUser);
router.patch('/users/:id/toggle',adminAuth,toggleUser);


export default router;
