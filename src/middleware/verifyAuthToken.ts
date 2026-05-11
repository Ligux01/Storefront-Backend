import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';

dotenv.config();

const verifyAuthToken = (req: Request, res: Response, next: NextFunction): void => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader) {
            res.status(401).json({ error: 'Access denied. No token provided.' });
            return;
        }

        const token = authHeader.split(' ')[1]; // Bearer <token>
        jwt.verify(token, process.env.TOKEN_SECRET as string);
        next();
    } catch (err) {
        res.status(401).json({ error: 'Invalid token.' });
    }
};

export default verifyAuthToken;
