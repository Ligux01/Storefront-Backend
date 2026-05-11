import supertest from 'supertest';
import app from '../../server';
import { UserStore } from '../../models/user';

const request = supertest(app);
const store = new UserStore();

describe('User Endpoints', () => {
    let token: string;
    let createdUserId: number;

    // Create a user and grab a token before all tests
    beforeAll(async () => {
        const res = await request.post('/users').send({
            first_name: 'Route',
            last_name: 'Tester',
            password: 'route_test_pass',
        });
        token = res.body.token;
        createdUserId = res.body.user.id;
    });

    afterAll(async () => {
        // Clean up in case the delete test didn't run
        try {
            await store.delete(createdUserId);
        } catch (_) {
            // already deleted — that's fine
        }
    });

    describe('POST /users', () => {
        it('should create a new user and return a JWT', async () => {
            const res = await request.post('/users').send({
                first_name: 'New',
                last_name: 'Person',
                password: 'newpass123',
            });
            expect(res.status).toBe(200);
            expect(res.body.token).toBeDefined();
            // Clean up the extra user
            await store.delete(res.body.user.id);
        });
    });

    describe('POST /users/authenticate', () => {
        it('should return a JWT for valid credentials', async () => {
            const res = await request.post('/users/authenticate').send({
                first_name: 'Route',
                last_name: 'Tester',
                password: 'route_test_pass',
            });
            expect(res.status).toBe(200);
            expect(res.body.token).toBeDefined();
        });

        it('should return 401 for invalid credentials', async () => {
            const res = await request.post('/users/authenticate').send({
                first_name: 'Route',
                last_name: 'Tester',
                password: 'wrong_password',
            });
            expect(res.status).toBe(401);
        });
    });

    describe('GET /users', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get('/users');
            expect(res.status).toBe(401);
        });

        it('should return a list of users with a valid token', async () => {
            const res = await request
                .get('/users')
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body).toEqual(jasmine.any(Array));
        });
    });

    describe('GET /users/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.get(`/users/${createdUserId}`);
            expect(res.status).toBe(401);
        });

        it('should return the user with a valid token', async () => {
            const res = await request
                .get(`/users/${createdUserId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdUserId);
        });
    });

    describe('PUT /users/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.put(`/users/${createdUserId}`).send({
                first_name: 'Updated',
                last_name: 'Tester',
                password: 'route_test_pass',
            });
            expect(res.status).toBe(401);
        });

        it('should update the user with a valid token', async () => {
            const res = await request
                .put(`/users/${createdUserId}`)
                .set('Authorization', `Bearer ${token}`)
                .send({
                    first_name: 'Updated',
                    last_name: 'Tester',
                    password: 'route_test_pass',
                });
            expect(res.status).toBe(200);
            expect(res.body.first_name).toBe('Updated');
        });
    });

    describe('DELETE /users/:id', () => {
        it('should return 401 without a token', async () => {
            const res = await request.delete(`/users/${createdUserId}`);
            expect(res.status).toBe(401);
        });

        it('should delete the user with a valid token', async () => {
            const res = await request
                .delete(`/users/${createdUserId}`)
                .set('Authorization', `Bearer ${token}`);
            expect(res.status).toBe(200);
            expect(res.body.id).toEqual(createdUserId);
        });
    });
});
