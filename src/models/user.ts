import client from '../database';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { BCRYPT_PASSWORD, SALT_ROUNDS } = process.env;

export type User = {
    id?: number;
    first_name: string;
    last_name: string;
    password: string;
};

export class UserStore {
    async index(): Promise<User[]> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT id, first_name, last_name FROM users';
            const result = await conn.query(sql);
            conn.release();
            return result.rows;
        } catch (err) {
            throw new Error(`Could not get users. Error: ${err}`);
        }
    }

    async show(id: number): Promise<User> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT id, first_name, last_name FROM users WHERE id=($1)';
            const result = await conn.query(sql, [id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not find user ${id}. Error: ${err}`);
        }
    }

    async create(u: User): Promise<User> {
        try {
            const conn = await client.connect();
            const sql =
                'INSERT INTO users (first_name, last_name, password) VALUES($1, $2, $3) RETURNING *';
            const hash = bcrypt.hashSync(
                u.password + BCRYPT_PASSWORD,
                parseInt(SALT_ROUNDS as string)
            );
            const result = await conn.query(sql, [u.first_name, u.last_name, hash]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not add new user ${u.first_name}. Error: ${err}`);
        }
    }

    async update(u: User): Promise<User> {
        try {
            const conn = await client.connect();
            const sql =
                'UPDATE users SET first_name=($1), last_name=($2) WHERE id=($3) RETURNING id, first_name, last_name';
            const result = await conn.query(sql, [u.first_name, u.last_name, u.id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not update user ${u.id}. Error: ${err}`);
        }
    }

    async delete(id: number): Promise<User> {
        try {
            const conn = await client.connect();
            const sql = 'DELETE FROM users WHERE id=($1) RETURNING id, first_name, last_name';
            const result = await conn.query(sql, [id]);
            conn.release();
            return result.rows[0];
        } catch (err) {
            throw new Error(`Could not delete user ${id}. Error: ${err}`);
        }
    }

    async authenticate(first_name: string, last_name: string, password: string): Promise<User | null> {
        try {
            const conn = await client.connect();
            const sql = 'SELECT * FROM users WHERE first_name=($1) AND last_name=($2)';
            const result = await conn.query(sql, [first_name, last_name]);
            conn.release();

            if (result.rows.length === 0) return null;

            const user = result.rows[0];
            const isValid = bcrypt.compareSync(password + BCRYPT_PASSWORD, user.password);
            if (!isValid) return null;

            return user;
        } catch (err) {
            throw new Error(`Could not authenticate user. Error: ${err}`);
        }
    }
}
