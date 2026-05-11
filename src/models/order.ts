import client from '../database';

export type Order = {
    id?: number;
    status: string;
    user_id: number;
};

export type OrderProduct = {
    id?: number;
    quantity: number;
    order_id: number;
    product_id: number;
};

export class OrderStore {
    async index(): Promise<Order[]> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT * FROM orders';
            const result = await conn.query(sql);
            conn.release();
            return result.rows;
        } catch (err) {
            throw new Error(`Could not get orders. Error: ${err}`);
        }
    }

    async show(id: number): Promise<Order> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT * FROM orders WHERE id=($1)';
            const result = await conn.query(sql, [id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not find order ${id}. Error: ${err}`);
        }
    }

    async create(o: Order): Promise<Order> {
        try {
            const conn = await client.connect();
            const sql =
                'INSERT INTO orders (status, user_id) VALUES($1, $2) RETURNING *';
            const result = await conn.query(sql, [o.status, o.user_id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not create new order. Error: ${err}`);
        }
    }

    async update(o: Order): Promise<Order> {
        try {
            const conn = await client.connect();
            const sql = 'UPDATE orders SET status=($1) WHERE id=($2) RETURNING *';
            const result = await conn.query(sql, [o.status, o.id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not update order ${o.id}. Error: ${err}`);
        }
    }

    async delete(id: number): Promise<Order> {
        try {
            const conn = await client.connect();
            const sql = 'DELETE FROM orders WHERE id=($1) RETURNING *';
            const result = await conn.query(sql, [id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not delete order ${id}. Error: ${err}`);
        }
    }

    async currentOrderByUser(userId: number): Promise<Order> {
        try {
            const conn = await client.connect();
            const sql = "SELECT * FROM orders WHERE user_id=($1) AND status='active' ORDER BY id DESC LIMIT 1";
            const result = await conn.query(sql, [userId]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not get active order for user ${userId}. Error: ${err}`);
        }
    }

    async completedOrdersByUser(userId: number): Promise<Order[]> {
        try {
            const conn = await client.connect();
            const sql = "SELECT * FROM orders WHERE user_id=($1) AND status='complete'";
            const result = await conn.query(sql, [userId]);
            conn.release();
            return result.rows;
        } catch (err) {
            throw new Error(`Could not get completed orders for user ${userId}. Error: ${err}`);
        }
    }

    async addProduct(op: OrderProduct): Promise<OrderProduct> {
        try {
            const conn = await client.connect();

            // Make sure the order is still active
            const orderSql = "SELECT * FROM orders WHERE id=($1)";
            const orderResult = await conn.query(orderSql, [op.order_id]);
            const order = orderResult.rows[0];

            if (order.status !== 'active') {
                throw new Error(`Order ${op.order_id} is not active. Cannot add products.`);
            }

            const sql =
                'INSERT INTO order_products (quantity, order_id, product_id) VALUES($1, $2, $3) RETURNING *';
            const result = await conn.query(sql, [op.quantity, op.order_id, op.product_id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not add product to order. Error: ${err}`);
        }
    }

    async getOrderProducts(orderId: number): Promise<OrderProduct[]> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT * FROM order_products WHERE order_id=($1)';
            const result = await conn.query(sql, [orderId]);
            conn.release();
            return result.rows;
        } catch (err) {
            throw new Error(`Could not get products for order ${orderId}. Error: ${err}`);
        }
    }
}
