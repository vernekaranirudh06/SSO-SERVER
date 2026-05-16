import {randomBytes} from "node:crypto"
import {RefreshToken} from './authModels/refreshToken.model.js'
import {AuthCode} from './authModels/authCode.model.js'

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export async function generateRefreshToken(user,clientId,scope){
    const rawToken=  randomBytes(32).toString('hex');
    
    const expiresAt= new Date();

    expiresAt.setDate(expiresAt.getDate() + REFRESH_TOKEN_EXPIRY_DAYS);


    await RefreshToken.create({
        tokenHash:rawToken,
        userId:user._id,
        clientId,
        scope,
        expiresAt
    });
    return rawToken;
}

export async function generateAuthCode(userId,clientId,scope,codeChallenge = null, codeChallengeMethod = null){
    const code =randomBytes(32).toString('hex');

    const expiresAt= new Date(Date.now()+10*60*1000);

    await AuthCode.create({
        code,
        userId,
        clientId,
        scope,
        codeChallenge,
        codeChallengeMethod,
        expiresAt
    });

    return code;


}