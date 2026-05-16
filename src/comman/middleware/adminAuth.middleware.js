import { verifyAccessToken } from '../utils/jwt.js';

export async function adminAuth(req, res, next) {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'unauthorized', message: 'No token provided' });
        }

        const token = authHeader.split(' ')[1];
        const payload = await verifyAccessToken(token);

        if (payload.role !== 'admin') {
        return res.status(403).json({ error: 'forbidden', message: 'Admin access required' });
        }

        req.user = payload;
        next();

    } catch (err) {
        return res.status(401).json({ error: 'unauthorized', message: 'Invalid or expired token' });
    }
}