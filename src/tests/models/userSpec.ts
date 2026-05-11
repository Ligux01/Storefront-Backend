import { UserStore, User } from '../../models/user';

const store = new UserStore();

describe('User Model', () => {
    let createdUserId: number;

    describe('index', () => {
        it('should have an index method', () => {
            expect(store.index).toBeDefined();
        });

        it('index method should return a list of users', async () => {
            const result = await store.index();
            expect(result).toEqual(jasmine.any(Array));
        });
    });

    describe('create', () => {
        it('should have a create method', () => {
            expect(store.create).toBeDefined();
        });

        it('create method should add a user', async () => {
            const result: User = await store.create({
                first_name: 'Test',
                last_name: 'User',
                password: 'test_password',
            });
            expect(result.first_name).toBe('Test');
            expect(result.last_name).toBe('User');
            createdUserId = result.id as number;
        });
    });

    describe('show', () => {
        it('should have a show method', () => {
            expect(store.show).toBeDefined();
        });

        it('show method should return the correct user', async () => {
            const result = await store.show(createdUserId);
            expect(result.id).toEqual(createdUserId);
            expect(result.first_name).toBe('Test');
        });
    });

    describe('update', () => {
        it('should have an update method', () => {
            expect(store.update).toBeDefined();
        });

        it('update method should modify a user', async () => {
            const result = await store.update({
                id: createdUserId,
                first_name: 'Updated',
                last_name: 'User',
                password: 'test_password',
            });
            expect(result.first_name).toBe('Updated');
        });
    });

    describe('authenticate', () => {
        it('should have an authenticate method', () => {
            expect(store.authenticate).toBeDefined();
        });

        it('authenticate method should return null for wrong password', async () => {
            const result = await store.authenticate('Updated', 'User', 'wrong_password');
            expect(result).toBeNull();
        });

        it('authenticate method should return a user with correct credentials', async () => {
            const result = await store.authenticate('Updated', 'User', 'test_password');
            expect(result).not.toBeNull();
        });
    });

    describe('delete', () => {
        it('should have a delete method', () => {
            expect(store.delete).toBeDefined();
        });

        it('delete method should remove the user', async () => {
            const deleted = await store.delete(createdUserId);
            expect(deleted.id).toEqual(createdUserId);

            const result = await store.show(createdUserId);
            expect(result).toBeUndefined();
        });
    });
});
