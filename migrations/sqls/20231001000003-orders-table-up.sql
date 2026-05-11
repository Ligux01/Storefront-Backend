CREATE TABLE IF NOT EXISTS orders (
  id      SERIAL PRIMARY KEY,
  status  VARCHAR(20) NOT NULL CHECK (status IN ('active', 'complete')),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE
);
