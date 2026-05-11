import express, { Request, Response } from 'express';
import { ProductStore } from '../models/product';
import verifyAuthToken from '../middleware/verifyAuthToken';

const store = new ProductStore();
const router = express.Router();

// GET /products
router.get('/', async (req: Request, res: Response) => {
    try {
        // Optional category filter: GET /products?category=electronics
        if (req.query.category) {
            const products = await store.byCategory(req.query.category as string);
            res.json(products);
            return;
        }
        const products = await store.index();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /products/top  — top 5 most popular products
router.get('/top', async (_req: Request, res: Response) => {
    try {
        const products = await store.topFive();
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /products/:id
router.get('/:id', async (req: Request, res: Response) => {
    try {
        const product = await store.show(parseInt(req.params.id));
        if (!product) {
            res.status(404).json({ error: 'Product not found' });
            return;
        }
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// POST /products  [token required]
router.post('/', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const product = await store.create({
            name: req.body.name,
            price: req.body.price,
            category: req.body.category,
        });
        res.status(201).json(product);
    } catch (err) {
        res.status(400).json({ error: `${err}` });
    }
});

// PUT /products/:id  [token required]
router.put('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const product = await store.update({
            id: parseInt(req.params.id),
            name: req.body.name,
            price: req.body.price,
            category: req.body.category,
        });
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// DELETE /products/:id  [token required]
router.delete('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const product = await store.delete(parseInt(req.params.id));
        res.json(product);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

export default router;
