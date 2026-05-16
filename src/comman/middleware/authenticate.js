import { verifyAccessToken } from '../utils/jwt.js';

export const authenticate = async (req, res, next) => {

    try {

        const reqAuth = req.headers.authorization;

        if (!reqAuth || !reqAuth.startsWith("Bearer ")) {
            return res.status(401).json({
                message: "Authorization token missing"
            });
        }

        const token = reqAuth.split(' ')[1];

        const  payload  = await verifyAccessToken(token);

        if (!payload) {
            return res.status(401).json({
                message: "Invalid token"
            });
        }

        req.user = payload;

        next();

    } catch (error) {

    console.log(error);

    return res.status(401).json({
        message: error.message
    });

}
};