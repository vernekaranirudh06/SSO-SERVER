/**
 * Extremely Important Difference
Token	Intended Receiver
ID Token	Client App 
Access Token	API / Resource Server

This is the BIGGEST distinction. 
 */
/**
 * 
 * ID TOKEN → “Who logged in?”

Purpose:

Authentication

It is for the CLIENT APPLICATION.


Google login
↓
Your app receives ID Token
↓
Your app knows:
- user id
- email
- name
- login successful
 */


import {SignJWT,jwtVerify} from 'jose'
import {loadPrivateKey,loadPublicKey} from './crypto.js';

const ISSUER= process.env.ISSUER ||  'http://localhost:8000';


export async function generateAccessToken(user,clientId,scope){
    const privateKey = await loadPrivateKey();

    return new SignJWT({
        sub: user._id.toString(),
        email: user.email,
        name:user.name,
        scope:scope.join(' '),
        client_id: clientId,
        role: user.role || 'user'
    })
        .setProtectedHeader({alg:'RS256'})
        .setIssuer(ISSUER)
        .setAudience(clientId)
        .setIssuedAt()
        .setExpirationTime('15m')
        .sign(privateKey);



}

export async function generateIdToken(user,clientId,nonce=null){
    const privateKey = await loadPrivateKey();

    const payload={
        sub: user._id.toString(),
        email: user.email,
        name: user.name,
        
    }
    if(nonce) payload.nonce=nonce;
    return new SignJWT(payload)
        .setProtectedHeader({alg: 'RS256'})
        .setIssuer(ISSUER)
        .setAudience(clientId)
        .setExpirationTime('1h')
        .setIssuedAt()
        .sign(privateKey);
                
}

export async function verifyAccessToken(token){
    if(!token) throw new Error("Token is required for verification")

    const publicKey= await loadPublicKey();

    const {payload}= await jwtVerify(token,publicKey,{issuer:ISSUER})
    if(!payload) throw new Error("Token Verification failed");

    return payload;

}