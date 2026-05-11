import express, { Request, Response } from 'express';
import { OrderStore } from '../models/order';
import verifyAuthToken from '../middleware/verifyAuthToken';

const store = new OrderStore();
const router = express.Router();

// GET /orders  [token required]
router.get('/', verifyAuthToken, async (_req: Request, res: Response) => {
    try {
        const orders = await store.index();
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /orders/:id  [token required]
router.get('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const order = await store.show(parseInt(req.params.id));
        if (!order) {
            res.status(404).json({ error: 'Order not found' });
            return;
        }
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// POST /orders  [token required]
router.post('/', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const order = await store.create({
            status: req.body.status || 'active',
            user_id: req.body.user_id,
        });
        res.status(201).json(order);
    } catch (err) {
        res.status(400).json({ error: `${err}` });
    }
});

// PUT /orders/:id  [token required]
router.put('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const order = await store.update({
            id: parseInt(req.params.id),
            status: req.body.status,
            user_id: req.body.user_id,
        });
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// DELETE /orders/:id  [token required]
router.delete('/:id', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const order = await store.delete(parseInt(req.params.id));
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /orders/current/:userId  — active order for user  [token required]
router.get('/current/:userId', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const order = await store.currentOrderByUser(parseInt(req.params.userId));
        if (!order) {
            res.status(404).json({ error: 'No active order found for this user' });
            return;
        }
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// GET /orders/completed/:userId  — all completed orders for user  [token required]
router.get('/completed/:userId', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const orders = await store.completedOrdersByUser(parseInt(req.params.userId));
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

// POST /orders/:id/products  — add a product to an order  [token required]
router.post('/:id/products', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const orderProduct = await store.addProduct({
            quantity: req.body.quantity,
            order_id: parseInt(req.params.id),
            product_id: req.body.product_id,
        });
        res.status(201).json(orderProduct);
    } catch (err) {
        res.status(400).json({ error: `${err}` });
    }
});

// GET /orders/:id/products  [token required]
router.get('/:id/products', verifyAuthToken, async (req: Request, res: Response) => {
    try {
        const products = await store.getOrderProducts(parseInt(req.params.id));
        res.json(products);
    } catch (err) {
        res.status(500).json({ error: `${err}` });
    }
});

export default router;
