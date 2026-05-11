import { OrderStore, Order, OrderProduct } from '../../models/order';
import { UserStore } from '../../models/user';
import { ProductStore } from '../../models/product';

const store = new OrderStore();
const userStore = new UserStore();
const productStore = new ProductStore();

describe('Order Model', () => {
    let createdUserId: number;
    let createdProductId: number;
    let createdOrderId: number;

    beforeAll(async () => {
        // Create a user and product to work with
        const user = await userStore.create({
            first_name: 'Order',
            last_name: 'Tester',
            password: 'order_test_pass',
        });
        createdUserId = user.id as number;

        const product = await productStore.create({
            name: 'Order Test Product',
            price: 9.99,
            category: 'test',
        });
        createdProductId = product.id as number;
    });

    afterAll(async () => {
        await userStore.delete(createdUserId);
        await productStore.delete(createdProductId);
    });

    describe('index', () => {
        it('should have an index method', () => {
            expect(store.index).toBeDefined();
        });

        it('index method should return a list of orders', async () => {
            const result = await store.index();
            expect(result).toEqual(jasmine.any(Array));
        });
    });

    describe('create', () => {
        it('should have a create method', () => {
            expect(store.create).toBeDefined();
        });

        it('create method should add an order', async () => {
            const result: Order = await store.create({
                status: 'active',
                user_id: createdUserId,
            });
            expect(result.status).toBe('active');
            expect(Number(result.user_id)).toEqual(createdUserId);
            createdOrderId = result.id as number;
        });
    });

    describe('show', () => {
        it('should have a show method', () => {
            expect(store.show).toBeDefined();
        });

        it('show method should return the correct order', async () => {
            const result = await store.show(createdOrderId);
            expect(result.id).toEqual(createdOrderId);
        });
    });

    describe('addProduct', () => {
        it('should have an addProduct method', () => {
            expect(store.addProduct).toBeDefined();
        });

        it('addProduct method should add a product to an order', async () => {
            const result: OrderProduct = await store.addProduct({
                quantity: 3,
                order_id: createdOrderId,
                product_id: createdProductId,
            });
            expect(result.quantity).toEqual(3);
            expect(Number(result.order_id)).toEqual(createdOrderId);
            expect(Number(result.product_id)).toEqual(createdProductId);
        });
    });

    describe('getOrderProducts', () => {
        it('should have a getOrderProducts method', () => {
            expect(store.getOrderProducts).toBeDefined();
        });

        it('getOrderProducts should return products for the order', async () => {
            const result = await store.getOrderProducts(createdOrderId);
            expect(result.length).toBeGreaterThan(0);
        });
    });

    describe('currentOrderByUser', () => {
        it('should have a currentOrderByUser method', () => {
            expect(store.currentOrderByUser).toBeDefined();
        });

        it('currentOrderByUser should return the active order', async () => {
            const result = await store.currentOrderByUser(createdUserId);
            expect(result.status).toBe('active');
            expect(Number(result.user_id)).toEqual(createdUserId);
        });
    });

    describe('completedOrdersByUser', () => {
        it('should have a completedOrdersByUser method', () => {
            expect(store.completedOrdersByUser).toBeDefined();
        });

        it('completedOrdersByUser should return an array', async () => {
            const result = await store.completedOrdersByUser(createdUserId);
            expect(result).toEqual(jasmine.any(Array));
        });
    });

    describe('update', () => {
        it('should have an update method', () => {
            expect(store.update).toBeDefined();
        });

        it('update method should change the order status', async () => {
            const result = await store.update({
                id: createdOrderId,
                status: 'complete',
                user_id: createdUserId,
            });
            expect(result.status).toBe('complete');
        });
    });

    describe('delete', () => {
        it('should have a delete method', () => {
            expect(store.delete).toBeDefined();
        });

        it('delete method should remove the order', async () => {
            const deleted = await store.delete(createdOrderId);
            expect(deleted.id).toEqual(createdOrderId);

            const result = await store.show(createdOrderId);
            expect(result).toBeUndefined();
        });
    });
});
