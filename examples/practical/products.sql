CREATE TEMPORARY TABLE products (code text NOT NULL, quantity integer NOT NULL);
INSERT INTO products VALUES ('Pen',1), ('Book',4);
SELECT * FROM products ORDER BY code;
-- Use a separate statement to add a unique constraint to code.
