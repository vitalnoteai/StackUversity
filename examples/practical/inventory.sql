CREATE TABLE stock (code TEXT PRIMARY KEY, quantity INTEGER NOT NULL CHECK (quantity >= 0));
INSERT INTO stock VALUES ('Pen',0),('Book',2),('Bag',3),('Box',4);
SELECT * FROM stock ORDER BY code;
