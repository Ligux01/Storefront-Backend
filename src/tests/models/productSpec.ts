import { ProductStore, Product } from '../../models/product';

const store = new ProductStore();

describe('Product Model', () => {
    let createdProductId: number;

    describe('index', () => {
        it('should have an index method', () => {
            expect(store.index).toBeDefined();
        });

        it('index method should return a list of products', async () => {
            const result = await store.index();
            expect(result).toEqual(jasmine.any(Array));
        });
    });

    describe('create', () => {
        it('should have a create method', () => {
            expect(store.create).toBeDefined();
        });

        it('create method should add a product', async () => {
            const result: Product = await store.create({
                name: 'Test Product',
                price: 29.99,
                category: 'electronics',
            });
            expect(result.name).toBe('Test Product');
            expect(Number(result.price)).toBeCloseTo(29.99);
            createdProductId = result.id as number;
        });
    });

    describe('show', () => {
        it('should have a show method', () => {
            expect(store.show).toBeDefined();
        });

        it('show method should return the correct product', async () => {
            const result = await store.show(createdProductId);
            expect(result.id).toEqual(createdProductId);
            expect(result.name).toBe('Test Product');
        });
    });

    describe('byCategory', () => {
        it('should have a byCategory method', () => {
            expect(store.byCategory).toBeDefined();
        });

        it('byCategory method should return products in the given category', async () => {
            const result = await store.byCategory('electronics');
            expect(result.length).toBeGreaterThan(0);
            result.forEach(p => expect(p.category).toBe('electronics'));
        });
    });

    describe('update', () => {
        it('should have an update method', () => {
            expect(store.update).toBeDefined();
        });

        it('update method should modify a product', async () => {
            const result = await store.update({
                id: createdProductId,
                name: 'Updated Product',
                price: 49.99,
                category: 'electronics',
            });
            expect(result.name).toBe('Updated Product');
        });
    });

    describe('delete', () => {
        it('should have a delete method', () => {
            expect(store.delete).toBeDefined();
        });

        it('delete method should remove the product', async () => {
            const deleted = await store.delete(createdProductId);
            expect(deleted.id).toEqual(createdProductId);

            const result = await store.show(createdProductId);
            expect(result).toBeUndefined();
        });
    });
});
