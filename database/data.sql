USE retail_admin;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE order_items;
TRUNCATE TABLE sales_orders;
TRUNCATE TABLE products;
TRUNCATE TABLE customers;
TRUNCATE TABLE categories;
SET FOREIGN_KEY_CHECKS = 1;

INSERT INTO categories (category_id, category_name, description, active) VALUES
    (1, 'Electronics', 'Consumer electronics including audio, cameras and accessories.', TRUE),
    (2, 'Home & Kitchen', 'Cookware, small appliances and kitchen accessories.', TRUE),
    (3, 'Apparel', 'Clothing and accessories for men and women.', TRUE),
    (4, 'Books', 'Technical and general interest books.', TRUE);

INSERT INTO products (product_id, sku, product_name, category_id, unit_price, stock_quantity, description, active) VALUES
    (1, 'SKU-ELEC-001', 'Wireless Noise-Cancelling Headphones', 1, 249.99, 40, 'Over-ear wireless headphones with active noise cancellation and 30 hour battery life.', TRUE),
    (2, 'SKU-ELEC-002', '4K Action Camera', 1, 399.00, 25, 'Waterproof 4K action camera with wide-angle lens and stabilisation.', TRUE),
    (3, 'SKU-ELEC-003', 'Portable Bluetooth Speaker', 1, 89.50, 120, 'Rugged waterproof portable speaker with 12 hour playtime.', TRUE),
    (4, 'SKU-HOME-001', 'Stainless Steel Cookware Set', 2, 179.99, 30, 'Ten piece tri-ply stainless steel cookware set with induction base.', TRUE),
    (5, 'SKU-HOME-002', 'Ceramic Coffee Maker', 2, 74.25, 60, 'Six cup ceramic drip coffee maker with reusable filter.', TRUE),
    (6, 'SKU-HOME-003', 'Bamboo Cutting Board', 2, 32.40, 90, 'Reversible bamboo cutting board with juice groove and side handles.', TRUE),
    (7, 'SKU-APP-001', 'Merino Wool Sweater', 3, 119.00, 45, 'Fine gauge merino wool crew neck sweater in charcoal.', TRUE),
    (8, 'SKU-APP-002', 'Denim Jacket', 3, 159.99, 35, 'Classic fit denim jacket in washed indigo.', TRUE),
    (9, 'SKU-BOOK-001', 'The Pragmatic Programmer', 4, 42.50, 75, 'Classic guide to software craftsmanship and pragmatic design.', TRUE),
    (10, 'SKU-BOOK-002', 'Clean Architecture', 4, 38.00, 70, 'A craftsman guide to software structure and boundaries.', TRUE);

INSERT INTO customers (customer_id, customer_code, full_name, email, phone, billing_address, shipping_address) VALUES
    (1, 'CUST-1001', 'Alice Bennett', 'alice.bennett@example.com', '+1-555-0142', '18 Harbour Lane, Bristol BS1 4TR', '18 Harbour Lane, Bristol BS1 4TR'),
    (2, 'CUST-1002', 'Bruno Castellanos', 'bruno.castellanos@example.com', '+1-555-0187', '942 Market Street, Austin TX 78701', '7 Ridgeview Court, Round Rock TX 78664'),
    (3, 'CUST-1003', 'Chen Wei', 'chen.wei@example.com', '+1-555-0119', '2201 Pine Grove Avenue, Seattle WA 98122', '2201 Pine Grove Avenue, Seattle WA 98122'),
    (4, 'CUST-1004', 'Dalia Haddad', 'dalia.haddad@example.com', '+1-555-0164', '56 Rue des Lilas, Lyon 69003', '56 Rue des Lilas, Lyon 69003'),
    (5, 'CUST-1005', 'Elena Vargas', 'elena.vargas@example.com', '+1-555-0135', '803 Calle Mayor, Madrid 28013', '12 Avenida del Sol, Madrid 28014');

INSERT INTO sales_orders (order_id, order_number, customer_id, order_date, order_status, subtotal, tax_amount, grand_total) VALUES
    (1, 'ORD-2025-0001', 1, '2025-01-14 09:24:00', 'PENDING', 768.48, 138.33, 906.81),
    (2, 'ORD-2025-0002', 2, '2025-01-19 14:05:00', 'CONFIRMED', 309.59, 55.73, 365.32),
    (3, 'ORD-2025-0003', 3, '2025-02-03 11:47:00', 'DELIVERED', 751.00, 135.18, 886.18);

INSERT INTO order_items (order_item_id, order_id, product_id, quantity, unit_price, line_total) VALUES
    (1, 1, 1, 2, 249.99, 499.98),
    (2, 1, 3, 3, 89.50, 268.50),
    (3, 2, 4, 1, 179.99, 179.99),
    (4, 2, 6, 4, 32.40, 129.60),
    (5, 3, 2, 1, 399.00, 399.00),
    (6, 3, 7, 2, 119.00, 238.00),
    (7, 3, 10, 3, 38.00, 114.00);
