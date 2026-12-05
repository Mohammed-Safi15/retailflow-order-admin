CREATE DATABASE IF NOT EXISTS retail_admin
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE retail_admin;

CREATE TABLE categories (
    category_id   BIGINT       NOT NULL AUTO_INCREMENT,
    category_name VARCHAR(100) NOT NULL,
    description   VARCHAR(500) NULL,
    active        BOOLEAN      NOT NULL DEFAULT TRUE,
    PRIMARY KEY (category_id),
    UNIQUE KEY uk_categories_category_name (category_name)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE products (
    product_id     BIGINT        NOT NULL AUTO_INCREMENT,
    sku            VARCHAR(50)   NOT NULL,
    product_name   VARCHAR(200)  NOT NULL,
    category_id    BIGINT        NOT NULL,
    unit_price     DECIMAL(10, 2) NOT NULL,
    stock_quantity INT           NOT NULL DEFAULT 0,
    description    VARCHAR(1000) NULL,
    active         BOOLEAN       NOT NULL DEFAULT TRUE,
    PRIMARY KEY (product_id),
    UNIQUE KEY uk_products_sku (sku),
    KEY idx_products_category_id (category_id),
    CONSTRAINT fk_products_category
        FOREIGN KEY (category_id) REFERENCES categories (category_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE customers (
    customer_id      BIGINT       NOT NULL AUTO_INCREMENT,
    customer_code    VARCHAR(30)  NOT NULL,
    full_name        VARCHAR(150) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    phone            VARCHAR(30)  NULL,
    billing_address  VARCHAR(300) NULL,
    shipping_address VARCHAR(300) NULL,
    PRIMARY KEY (customer_id),
    UNIQUE KEY uk_customers_customer_code (customer_code),
    UNIQUE KEY uk_customers_email (email)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE sales_orders (
    order_id     BIGINT        NOT NULL AUTO_INCREMENT,
    order_number VARCHAR(40)   NOT NULL,
    customer_id  BIGINT        NOT NULL,
    order_date   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    order_status VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
    subtotal     DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    tax_amount   DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    grand_total  DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (order_id),
    UNIQUE KEY uk_sales_orders_order_number (order_number),
    KEY idx_sales_orders_customer_id (customer_id),
    CONSTRAINT fk_sales_orders_customer
        FOREIGN KEY (customer_id) REFERENCES customers (customer_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_sales_orders_status
        CHECK (order_status IN ('PENDING', 'CONFIRMED', 'SHIPPED', 'DELIVERED', 'CANCELLED'))
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;

CREATE TABLE order_items (
    order_item_id BIGINT        NOT NULL AUTO_INCREMENT,
    order_id      BIGINT        NOT NULL,
    product_id    BIGINT        NOT NULL,
    quantity      INT           NOT NULL,
    unit_price    DECIMAL(10, 2) NOT NULL,
    line_total    DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    PRIMARY KEY (order_item_id),
    KEY idx_order_items_order_id (order_id),
    KEY idx_order_items_product_id (product_id),
    CONSTRAINT fk_order_items_sales_order
        FOREIGN KEY (order_id) REFERENCES sales_orders (order_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,
    CONSTRAINT fk_order_items_product
        FOREIGN KEY (product_id) REFERENCES products (product_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,
    CONSTRAINT chk_order_items_quantity CHECK (quantity > 0)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_unicode_ci;
