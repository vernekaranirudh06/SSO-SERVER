import {generateKeyPair,exportJWK,importPKCS8,importSPKI, exportPKCS8, exportSPKI} from 'jose';

import fs from 'node:fs';
import path from 'node:path';

const PRIVATE_KEY_PATH=path.resolve('keys/private.pem');
const PUBLIC_KEY_PATH=path.resolve('keys/public.pem');


export async function generateAndSaveKeyPair(){
    const { privateKey , publicKey }= await generateKeyPair('RS256',{extractable: true});

    const privatePem= await exportPKCS8(privateKey);
    const publicPem= await exportSPKI(publicKey);

    fs.mkdirSync('keys',{recursive: true});

    fs.writeFileSync(PRIVATE_KEY_PATH,privatePem);
    fs.writeFileSync(PUBLIC_KEY_PATH,publicPem);

    console.log("RS256 key pair generated and saved ");
}

export async function loadPrivateKey(){
    const pem=fs.readFileSync(PRIVATE_KEY_PATH,'utf-8'); //Plain text

    return importPKCS8(pem,'RS256');// return the plain text into crypto key

    // Imports a private key from PEM text(plain text).
//     What is PKCS8?

// A standard format for private keys.

// Looks like:

// -----BEGIN PRIVATE KEY-----
// ....
// -----END PRIVATE KEY-----

// Stored as text in a file.

// This function converts:

// text key -> usable crypto key
}

export async function loadPublicKey(){
    const pem = fs.readFileSync(PUBLIC_KEY_PATH,'utf-8');
    return importSPKI(pem,'RS256'); // returns the plain text to crypto key  
}


export async function getJWKS(){
    const publicKey= await loadPublicKey();// Gets the crypto key
    // Now convert this key into JWK (Json Web Key)
    const jwk=await exportJWK(publicKey);
    return {
        keys:[{...jwk,use:'sig',alg:'RS256'}]
    };
}