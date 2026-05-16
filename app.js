import express from "express";
import http from 'node:http';
import dotenv from "dotenv";

import { generateAndSaveKeyPair } from "./src/comman/utils/crypto.js";
import connectDb from "./src/comman/config/db.js";
import fs from 'node:fs'

import  authRouter from './src/module/auth/auth.routes.js'
import { discoveryDocument, jwks } from './src/module/auth/auth.controller.js';
import adminRouter from './src/module/auth/admin/admin.routes.js'


import helmet from 'helmet';
import { generalLimiter } from './src/comman/middleware/rateLimiter.middleware.js';
import cors from 'cors';
import { corsOptions } from './src/comman/config/cors.js';


dotenv.config()


async function  main(){
    try {
        if(!fs.existsSync('keys/private.pem')){
            await generateAndSaveKeyPair();
        }

    await connectDb()
    
    const PORT=process.env.PORT || 8000;

    const app=express();
    app.use(cors(corsOptions));
    app.use(helmet());
    app.use(generalLimiter);
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    // Express Handler 
    app.get('/health',(req,res)=>{
        res.json({healthy:true,status:200})
    })
    app.get('/',(req,res)=>{
        res.json({status:200,message:"Hello from app.js"})
    })

    // Auth route
    app.use('/auth',authRouter);
    app.get('/.well-known/openid-configuration', discoveryDocument);
    app.get('/.well-known/jwks.json', jwks);


    //Admin Route
    app.use('/admin',adminRouter);


    // 404 handler
app.use((req, res) => {
    return res.status(404).json({
    error: 'not_found',
    message: `Route ${req.method} ${req.path} not found`
    });
});

// Global error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    return res.status(500).json({
        error: 'server_error',
        message: err.message || 'Something went wrong'
    });
});

    const server= http.createServer(app);
    server.listen(PORT,()=>{
        console.log(`Server running on the port ${PORT}`);
    })
    } catch (error) {
        console.log("Server side error : ",error.message)
    }
    
}
main().catch(console.error);

