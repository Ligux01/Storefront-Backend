import express, { Request, Response } from 'express';
import { UserStore } from '../models/user';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import verifyAuthToken from '../middleware/verifyAuthToken';

dotenv.config();

const store = new UserStore();
const router = express.Router();

// GET /users  [token required]
router.get('/', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const users = await store.index();
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /users/:id  [token required]
router.get('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const user = await store.show(parseInt(req.params.id));
        if (!user) {
            res.status(404).json({ error: 'User not found' });
            return;
        }
        res.json(user);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// POST /users  — register a new user, returns JWT
router.post('/', async (req: Request, res: Response) => {
    try {
        const user = await store.create({
            first_name: req.body.first_name,
            last_name: req.body.last_name,
            password: req.body.password,
        });
        const token = jwt.sign({ user }, process.env.TOKEN_SECRET as string);
        res.json({ user: { id: user.id, first_name: user.first_name, last_name: user.last_name }, token });
    } catch (err) {
        res.status(400).json({ error: `${err}` });
    }
});

// PUT /users/:id  [token required]
router.put('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const updated = await store.update({
            id: parseInt(req.params.id),
            first_name: req.body.first_name,
            last_name: req.body.last_name,
            password: req.body.password,
        });
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// DELETE /users/:id  [token required]
router.delete('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const deleted = await store.delete(parseInt(req.params.id));
        res.json(deleted);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// POST /users/authenticate  — returns JWT if credentials are correct
router.post('/authenticate', async (req: Request, res: Response) => {
    try {
        const user = await store.authenticate(
            req.body.first_name,
            req.body.last_name,
            req.body.password
        );
        if (!user) {
            res.status(401).json({ error: 'Invalid credentials' });
            return;
        }
        const token = jwt.sign({ user }, process.env.TOKEN_SECRET as string);
        res.json({ user: { id: user.id, first_name: user.first_name, last_name: user.last_name }, token });
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

export default router;
