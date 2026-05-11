import supertest from 'supertest';
import app from '../../server';
import { UserStore } from '../../models/user';
import { ProductStore } from '../../models/product';

const request = supertest(app);
const userStore = new UserStore();
const productStore = new ProductStore();

describe('Order Endpoints', () => {
    let token: string;
    let testUserId: number;
    let testProductId: number;
    let createdOrderId: number;

    beforeAll(async () => {
        const user = await userStore.create({
            first_name: 'Order',
            last_name: 'Route Tester',
            password: 'order_route_pass',
        });
        testUserId = user.id as number;

        const product = await productStore.create({
            name: 'Route Test Product',
            price: 12.99,
            category: 'route_test',
        });
        testProductId = product.id as number;

        const authRes = await request.post('/users/authenticate').send({
            first_name: 'Order',
            last_name: 'Route Tester',
            password: 'order_route_pass',
        });
        token = authRes.body.token;
    });

    afterAll(async () => {
        await productStore.delete(testProductId);
        await userStore.delete(testUserId);
    });

    describe('GET /orders', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get('/orders');
            expect(res.status).toBe(401);
        });

        it('should return a list of orders with a valid token', async () => {
            const res = await request
                .get('/orders')
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body).toEqual(jasmine.any(Array));
        });
    });

    describe('POST /orders', () => {
        it('should return 401 without a token', async () => {
            const res = await request.post('/orders').send({
                status: 'active',
                user_id: testUserId,
            });
            expect(res.status).toBe(401);
        });

        it('should create an order with a valid token', async () => {
            const res = await request
                .post('/orders')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    status: 'active',
                    user_id: testUserId,
                });
            expect(res.status).toBe(201);
            expect(res.body.status).toBe('active');
            createdOrderId = res.body.id;
        });
    });

    describe('GET /orders/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get(`/orders/${createdOrderId}`);
            expect(res.status).toBe(401);
        });

        it('should return the order with a valid token', async () => {
            const res = await request
                .get(`/orders/${createdOrderId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdOrderId);
        });
    });

    describe('POST /orders/:id/products', () => {
        it('should return 401 without a token', async () => {
            const res = await request
                .post(`/orders/${createdOrderId}/products`)
                .send({ product_id: testProductId, quantity: 2 });
            expect(res.status).toBe(401);
        });

        it('should add a product to the order with a valid token', async () => {
            const res = await request
                .post(`/orders/${createdOrderId}/products`)
                .set('Authorization', `Bearer ${token}`)
                .send({ product_id: testProductId, quantity: 2 });
            expect(res.status).toBe(201);
            expect(res.body.quantity).toBe(2);
        });
    });

    describe('GET /orders/:id/products', () => {
        it('should return products for the order', async () => {
            const res = await request
                .get(`/orders/${createdOrderId}/products`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.length).toBeGreaterThan(0);
        });
    });

    describe('GET /orders/current/:userId', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get(`/orders/current/${testUserId}`);
            expect(res.status).toBe(401);
        });

        it('should return the active order for a user', async () => {
            const res = await request
                .get(`/orders/current/${testUserId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.status).toBe('active');
        });
    });

    describe('GET /orders/completed/:userId', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get(`/orders/completed/${testUserId}`);
            expect(res.status).toBe(401);
        });

        it('should return completed orders for a user', async () => {
            const res = await request
                .get(`/orders/completed/${testUserId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body).toEqual(jasmine.any(Array));
        });
    });

    describe('PUT /orders/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.put(`/orders/${createdOrderId}`).send({
                status: 'complete',
                user_id: testUserId,
            });
            expect(res.status).toBe(401);
        });

        it('should update the order with a valid token', async () => {
            const res = await request
                .put(`/orders/${createdOrderId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({ status: 'complete', user_id: testUserId });
            expect(res.status).toBe(200);
            expect(res.body.status).toBe('complete');
        });
    });

    describe('DELETE /orders/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.delete(`/orders/${createdOrderId}`);
            expect(res.status).toBe(401);
        });

        it('should delete the order with a valid token', async () => {
            const res = await request
                .delete(`/orders/${createdOrderId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdOrderId);
        });
    });
});
