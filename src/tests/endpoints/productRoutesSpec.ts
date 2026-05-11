import supertest from 'supertest';
import app from '../../server';
import { UserStore } from '../../models/user';

const request = supertest(app);
const userStore = new UserStore();

describe('Product Endpoints', () => {
    let token: string;
    let testUserId: number;
    let createdProductId: number;

    beforeAll(async () => {
        // Create a user to get a token
        const user = await userStore.create({
            first_name: 'Product',
            last_name: 'Tester',
            password: 'product_test_pass',
        });
        testUserId = user.id as number;

        const authRes = await request.post('/users/authenticate').send({
            first_name: 'Product',
            last_name: 'Tester',
            password: 'product_test_pass',
        });
        token = authRes.body.token;
    });

    afterAll(async () => {
        await userStore.delete(testUserId);
    });

    describe('GET /products', () => {
        it('should return a list of products (no token needed)', async () => {
            const res = await request.get('/products');
            expect(res.status).toBe(200);
            expect(res.body).toEqual(jasmine.any(Array));
        });
    });

    describe('POST /products', () => {
        it('should return 401 without a token', async () => {
            const res = await request.post('/products').send({
                name: 'Unauthorized Product',
                price: 5.00,
                category: 'test',
            });
            expect(res.status).toBe(401);
        });

        it('should create a product with a valid token', async () => {
            const res = await request
                .post('/products')
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Test Widget',
                    price: 19.99,
                    category: 'widgets',
                });
            expect(res.status).toBe(201);
            expect(res.body.name).toBe('Test Widget');
            createdProductId = res.body.id;
        });
    });

    describe('GET /products/:id', () => {
        it('should return the product (no token needed)', async () => {
            const res = await request.get(`/products/${createdProductId}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdProductId);
        });

        it('should return 404 for a non-existent product', async () => {
            const res = await request.get('/products/999999');
            expect(res.status).toBe(404);
        });
    });

    describe('GET /products?category=', () => {
        it('should filter products by category', async () => {
            const res = await request.get('/products?category=widgets');
            expect(res.status).toBe(200);
            expect(res.body).toEqual(jasmine.any(Array));
            res.body.forEach((p: { category: string }) => {
                expect(p.category).toBe('widgets');
            });
        });
    });

    describe('PUT /products/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.put(`/products/${createdProductId}`).send({
                name: 'Updated Widget',
                price: 24.99,
                category: 'widgets',
            });
            expect(res.status).toBe(401);
        });

        it('should update the product with a valid token', async () => {
            const res = await request
                .put(`/products/${createdProductId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    name: 'Updated Widget',
                    price: 24.99,
                    category: 'widgets',
                });
            expect(res.status).toBe(200);
            expect(res.body.name).toBe('Updated Widget');
        });
    });

    describe('DELETE /products/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.delete(`/products/${createdProductId}`);
            expect(res.status).toBe(401);
        });

        it('should delete the product with a valid token', async () => {
            const res = await request
                .delete(`/products/${createdProductId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdProductId);
        });
    });
});
