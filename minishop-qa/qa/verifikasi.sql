-- 1. Stok produk uji (jalankan sebelum dan sesudah tes)
SELECT id, name, price, stock FROM products WHERE name IN ('Headphone Nirkabel', 'Tali Skipping');

-- 2. Pesanan terbaru beserta itemnya
SELECT o.order_number, o.total, o.status, i.product_name, i.price, i.quantity, i.subtotal
FROM orders o JOIN order_items i ON i.order_id = o.id
ORDER BY o.id DESC LIMIT 5;

-- 3. Total pesanan harus sama dengan jumlah subtotal (harapan: 0 baris)
SELECT o.order_number, o.total, SUM(i.subtotal) AS jumlah
FROM orders o JOIN order_items i ON i.order_id = o.id
GROUP BY o.id, o.order_number, o.total HAVING o.total <> SUM(i.subtotal);

-- 4. Subtotal harus harga x jumlah (harapan: 0 baris)
SELECT * FROM order_items WHERE subtotal <> price * quantity;

-- 5. Tidak ada pesanan tanpa item (harapan: 0 baris)
SELECT o.* FROM orders o LEFT JOIN order_items i ON i.order_id = o.id WHERE i.id IS NULL;
