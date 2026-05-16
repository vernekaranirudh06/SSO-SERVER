import crypto, { randomBytes } from 'node:crypto';
import {Client} from '../authModels/client.model.js'
import {User} from '../authModels/user.model.js'
import {generateAccessToken} from '../../../comman/utils/jwt.js'
import { RefreshToken } from '../authModels/refreshToken.model.js';

// Register a client 
export async function registerClient(req,res){
    /**
     * Get the details from the client 
     * Create and send response with clientId and clientSecret 
     */
    try {
        const {name,redirectUris,allowedScopes} = req.body;

        //Generate clientId and secret
        const clientId= `client_${crypto.randomBytes(8).toString('hex')}`;
        const clientSecret=crypto.randomBytes(32).toString('hex');

        const client= await Client.create({
            clientId,
            clientSecret,
            name,
            redirectUris,
            allowedScopes
        });

        return res.status(201).json({
            message: 'Client registered successfully',
            client_id: clientId,
            client_secret: clientSecret,  // ← plain text, shown only once
            name: client.name,
            redirectUris: client.redirectUris,
            allowedScopes: client.allowedScopes,
            warning: 'Store your client_secret now — it will never be shown again'
    });



    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: err.message }); 
    }


}

// LIST CLIENTS

export async function listClients(req,res){
    //Steps
    //List the clients using client.find({}) and return 
    try {
        const clients= await Client.find({},{clientSecret:0});
        return res.status(200).json({clients});
    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}

//Get client 
export async function getClient(req,res){
    try {
        const client= await Client.findOne({clientId:req.params.id},{clientSecret:0});
        if(!client){
            return res.status(404).json({ error: 'not_found', message: 'Client not found' })  
        }
        return res.status(200).json({client})
    } catch (error) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}


// ─── Delete Client ───────────────────────────────────────────────
export async function deleteClient(req, res) {
    try {
            console.log('Deleting client:', req.params.id); 
        const client = await Client.findOne({ clientId: req.params.id });
        console.log('Found client:', client); 
        if (!client) {
        return res.status(404).json({ error: 'not_found', message: 'Client not found' });
        }

        // Revoke all refresh tokens for this client
        await RefreshToken.updateMany(
        { clientId: req.params.id },
        { revoked: true }
        );

        await Client.deleteOne({ clientId: req.params.id });

        return res.status(200).json({ message: 'Client deleted and all tokens revoked' });

    } catch (err) {
        console.log('Delete error:', err.message); 
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}

export async function listUsers(req,res){
    try {
        const users= await User.find({},{password:0});
        return res.status(200).json({users});
    } catch (err) {
        return res.status(500).json({ error: 'server_error', message: err.message });
    }
}

export async function getUser(req,res){
    try {
        const user= await User.findById(req.params.id);
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        return user;
    } catch (error) {
        res.status(400).json({message:"Error in getUser controller"})
    }
}
export async function toggleUser(req,res){
    try {
        const user= await User.findById(req.params.id);
        if(!user){
            return res.status(404).json({message:"User not found"})
        }
        user.isActive=!user.isActive;
        await user.save();

        return res.status(200).json({
        message: `User ${user.isActive ? 'enabled' : 'disabled'} successfully`,
        isActive: user.isActive
    });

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