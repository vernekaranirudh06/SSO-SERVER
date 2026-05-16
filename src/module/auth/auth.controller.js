import {User} from './authModels/user.model.js'
import {RefreshToken} from './authModels/refreshToken.model.js'
import {AuthCode} from './authModels/authCode.model.js'
import {Client} from './authModels/client.model.js'
import {generateAccessToken,generateIdToken} from '../../comman/utils/jwt.js'
import {generateRefreshToken,generateAuthCode} from './auth.service.js'

import {URLSearchParams} from 'url'
import { getJWKS } from '../../comman/utils/crypto.js'
import bcrypt from 'bcrypt'
// MAIN NOTE
/**authorize() + token()

Implements OAuth2/OIDC SSO flow.

client app → auth code → token exchange */







// --Register--
/**
 * Your register() endpoint is also:

NOT part of OAuth2/OIDC flow

It is just:

normal application user registration
 */
export async function register(req,res){
    /**
     * 1. Get the payload from req body
     * 2. Check if user exists 
     * 3. If not then  create an user and return 
     */

    try {
        const {name, email, password}= req.body;
        if(!name || !email || !password){
            return res.status(404).json({ error: 'NO DATA PASSED', message: 'Email Password  required' });
        }
    
        const exists= await User.findOne({email});
    
        if(exists){
            return res.status(409).json({ error: 'user_exists', message: 'Email already registered' });
        }

        const user= await User.create({
            name,
            email,
            password
        });

        return res.status(201).json({
        message: 'User registered successfully',
        user: { id: user._id, name: user.name, email: user.email }
    });

    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }
}

// --Login--
/*VVIMP This login() function is NOT OIDC Authorization Code Flow
Why?

Because this is basically:

"self login"  same application ecosystem
 No third-party OAuth dance needed. */




export async function login(req,res){
    /**
     * 1. Take email password from body
     * 2. Find from the db
     * 3. If exits in db then verify password
     * 4. Since this is for self enviorment / self client so generate accessToken,IdToken and send the response
     */

    try {
        const {email,password} = req.body;
        if(!email || !password){
            return res.status(401).json({message:"Email and password are required"});
        }
    
        const user= await User.findOne({email});
        if(!user){
            return res.status(401).json({ message: `User doesn't exist with email: ${email}` });
        }
    
        if (!user.isActive) {
            return res.status(403).json({ error: 'account_disabled', message: 'Account is disabled' });
        }
        const isPasswordCorrect= await user.comparePassword(password);
        if(!isPasswordCorrect){
            return res.status(401).json({message:"Incorrect password"});
        }
    
        const scope = ['openid', 'profile', 'email'];
        const clientId = 'self';
    
    
        const accessToken = await generateAccessToken(user,clientId,scope);
        const refreshToken= await generateRefreshToken(user,clientId,scope);
        const  idToken = await generateIdToken(user,clientId);
    
        return res.status(200).json({
            access_token: accessToken,
            id_token: idToken,
            refresh_token: refreshToken,
            token_type: 'Bearer',
            expires_in: 900
        });
    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }

    



}


//-- Authorize-- OIDC/OAUTH 

/**
 * What happens inside /authorize

Usually:

Validate client app
Check scopes
Check redirect URI

//TODO:

Check if user already logged in
If NOT logged in → show login page
After login → ask consent
Generate authorization code
Redirect back to client
 */

/**
 * 
 * 2. THIS is the REAL OIDC/OAuth Flow

Your actual OAuth/OIDC flow starts here:

authorize(req, res)

and continues into:

token(req, res)

THIS is the standard Authorization Code Flow.
 */

//SIMPLE WORDS-- authorize is for other service using our auth via OIDC/OAuth

// GET REQ WHICH VALIDATES CLIENT AND RETURNS AN HTML FOR LOGIN
export async function authorize(req,res) {
    try {

        //Get the required details 
        const {client_id,redirect_uri,scope,state,code_challenge, code_challenge_method, nonce } = req.query;
        
        //Find the client and check if its valid
        const client = await Client.findOne({clientId:client_id});
    
        if(!client || !client.isActive){
            return res.status(401).json({ error: 'invalid_client', message: 'Unknown client' });
        }
    
        //check the redirection url is valid
        if(!client.redirectUris.includes(redirect_uri)){
            return res.status(400).json({ error: 'invalid_redirect_uri', message: 'Redirect URI not registered' });
        }
    
        const allowedScopes=scope.split(' ');
    
        const invalidScopes= allowedScopes.filter(s=> !client.allowedScopes.includes(s));
    
        //check if there are any invalid scopes(permissions)
        if(invalidScopes.length>0){
            return res.status(400).json({ error: 'invalid_scope', message: `Scopes not allowed: ${invalidScopes.join(', ')}` }) 
        }
    
        // Return HTML login form with hidden OAuth params

    const params = new URLSearchParams({
        client_id,
        redirect_uri,
        scope,
        state,
        ...(code_challenge && { code_challenge }),
        ...(code_challenge_method && { code_challenge_method }),
        ...(nonce && { nonce }),
        ...(req.query.error && { error: req.query.error })
    });
    const authFrontendUrl = process.env.AUTH_FRONTEND_URL || 'http://localhost:5173';
    return res.redirect(`${authFrontendUrl}/login?${params.toString()}`);
    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }

}

// POST ROUTE for authorize
export async function authorizeSubmit(req,res){
    try {

        
        
        const {email,password,client_id,redirect_uri,scope,state,code_challenge,code_challenge_method,nonce}= req.body;
        console.log('Redirecting to:', redirect_uri); 

        const user= await User.findOne({email});
        if(!user || !user.isActive){
            return res.redirect(`/auth/authorize?error=invalid_credentials&client_id=${client_id}&redirect_uri=${redirect_uri}&scope=${scope}&state=${state}`);
        }

        const isMatch= await user.comparePassword(password);
        if(!isMatch){
            return res.redirect(`/auth/authorize?error=invalid_credentials&client_id=${client_id}&redirect_uri=${redirect_uri}&scope=${scope}&state=${state}`); 
        }

        // Generate auth code
        const code = await generateAuthCode(
        user._id,
        client_id,
        scope.split(' '),
        code_challenge || null,
        code_challenge_method || null
        );

        const redirectUrl= new URL(redirect_uri);
        redirectUrl.searchParams.set('code',code);
        redirectUrl.searchParams.set('state',state);

        console.log('Redirect URL:', redirectUrl.toString());

        // Return JSON instead of redirecting — React will handle the redirect
    return res.status(200).json({ 
        redirect_url: redirectUrl.toString() 
    });

    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }


}



//Token in which we can get token and also refresh the tokens 

export async function token(req,res){
    try {
        const {client_id, client_secret,grant_type,code,refresh_token,redirect_uri} = req.body;
        // Check for valid client 
        // Check for valid secret 
        // Check for valid redirect_uri
        const client = await Client.findOne({clientId:client_id});

        if(!client){
            return res.status(404).json({message:'Invalid client '})
        }
        if(!(await client.compareSecret(client_secret))){
            return res.status(401).json({ error: 'invalid_client', message: 'Invalid client secret' });
        }

        if(!client.redirectUris.includes(redirect_uri)){
            return res.status(400).json({message:'Invalid Redirection url'})
        }


        // -- Grant Type is Authorization Code-- Means we are in the first step of OIDC/OAuth flow
        
            if(grant_type==='authorization_code'){
                //      Steps
                // Get The code from auth code and validate
                // Vadidating the code involves 
                // 1. check if its used && check if code is expired or no
                // 2. check if the code belongs to the corect user 
                // 3. check if code redirect uri is correct
                // Find the user and validate
                // If all correct then save code.used to db and then generate the tokens and return..
                
                const authCode= await AuthCode.findOne({code})
                
                if(!authCode) {
                    return res.status(400).json({message:'Invalid auth code'})
                }
                if(authCode.used){
                    return res.status(400).json({ error: 'invalid_grant', message: 'Authorization code already used' });
                }
                if(authCode.expiresAt<new Date()){
                    return res.status(400).json({ error: 'invalid_grant', message: 'Authorization code expired' });
                }
                if(authCode.clientId!==client_id){
                    return res.status(400).json({ error: 'invalid_grant', message: 'Code was not issued to this client' });
                }
                
                
                // mark this code as used true
                authCode.used= true;
                await authCode.save();
                
                const user= await User.findById(authCode.userId);
                
                if(!user || !user.isActive){
                    return res.status(400).json({ error: 'invalid_grant', message: 'User not found or disabled' });
                }
                
                // Genetare token and send 
                
                const accessToken= await generateAccessToken(user,client_id,authCode.scope);
                const idToken= await generateIdToken(user,client_id);
                const refreshToken = await generateRefreshToken(user,client_id,authCode.scope);
                
                return res.status(200).json({
                    access_token: accessToken,
                    id_token: idToken,
                    refresh_token: refreshToken,
                    token_type: 'Bearer',
                    expires_in: 900
                });
                
            }
            
            // -- Grant Type is Refresh Token-- Means Refresh token is expired and need to generate new 
            if(grant_type==='refresh_token'){
            //      Steps
            // Get The refreshToken which will be an array  from db and validate
            // Vadidating the code involves 
            // LOOP and find the match for thhis token
            // 1. check if its revoked && check if token is expired or no
            // 2. check if the token belongs to the corect user 
            //
            // Find the user and validate
            // If all correct then save code.used to db and then generate the tokens and return..

            const storedTokens= await RefreshToken.find({
                clientId:client_id,
                revoked:false,
                expiresAt: { $gt: new Date() }
            })
            
            let matchedToken=null;
            
            for (const t of storedTokens) {
                const match= await bcrypt.compare(refresh_token,t.tokenHash);
                if(match){ matchedToken=t; break;}
            }
            if(!matchedToken){
                return res.status(400).json({ error: 'invalid_grant', message: 'Invalid refresh token' });
            }

            matchedToken.revoked=true;
            await matchedToken.save();

            const user= await User.findById(matchedToken.userId);

            if(!user || !user.isActive){
                return res.status(400).json({ error: 'invalid_grant', message: 'User not found or disabled' });
            }

            const accessToken = await generateAccessToken(user, client_id, matchedToken.scope);
            const idToken = await generateIdToken(user, client_id);
            const newRefreshToken = await generateRefreshToken(user, client_id, matchedToken.scope);

            return res.status(200).json({
                access_token: accessToken,
                id_token: idToken,
                refresh_token: newRefreshToken,
                token_type: 'Bearer',
                expires_in: 900
            });
    }

    // If nothing executed means grant type is invalid
    return res.status(400).json({ error: 'unsupported_grant_type', message: 'Grant type not supported' });
        }

        
    
    catch (error) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }


}


// ─── Userinfo ────────────────────────────────────────────────────
export async function userinfo(req, res) {
    try {
        const user = await User.findById(req.user.sub);
        if (!user) {
        return res.status(404).json({ error: 'user_not_found' });
        }

        return res.status(200).json({
        sub: user._id.toString(),
        name: user.name,
        email: user.email,
        });
    } catch (err) {
        return res.status(500).json({ error: 'server_error', message: error.message });
    }
}


// Discovery End point

export async function discoveryDocument(req,res){
    const issuer = process.env.ISSUER || 'http://localhost:8000';

    return res.status(200).json({
    issuer,
    authorization_endpoint: `${issuer}/auth/authorize`,
    token_endpoint: `${issuer}/auth/token`,
    userinfo_endpoint: `${issuer}/auth/userinfo`,
    jwks_uri: `${issuer}/.well-known/jwks.json`,
    response_types_supported: ['code'],
    subject_types_supported: ['public'],
    id_token_signing_alg_values_supported: ['RS256'],
    scopes_supported: ['openid', 'profile', 'email', 'offline_access'],
    token_endpoint_auth_methods_supported: ['client_secret_post'],
    grant_types_supported: ['authorization_code', 'refresh_token'],
    claims_supported: ['sub', 'email', 'name', 'iss', 'aud', 'exp', 'iat']
    });
}

// ─── JWKS ────────────────────────────────────────────────────────
export async function jwks(req, res) {
    try {
        const keys = await getJWKS();
        return res.status(200).json(keys);
    } catch (err) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}

export async function logout(req, res) {
    try {
        const { client_id, redirect_uri } = req.query;

        // Revoke all refresh tokens for this user+client
        if (req.user) {
        await RefreshToken.updateMany(
            { userId: req.user.sub, clientId: client_id, revoked: false },
            { revoked: true }
        );
        }

        if (redirect_uri) {
        return res.redirect(redirect_uri);
        }

        return res.status(200).json({ message: 'Logged out successfully' });

    } catch (err) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}



export async function adminLogin(req, res) {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (!user || !user.isActive) {
        return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password' });
        }

        if (user.role !== 'admin') {
        return res.status(403).json({ error: 'forbidden', message: 'Not an admin account' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
        return res.status(401).json({ error: 'invalid_credentials', message: 'Invalid email or password' });
        }

        const accessToken = await generateAccessToken(user, 'admin-console', ['openid', 'profile']);

        return res.status(200).json({
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 900
        });

    } catch (err) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}