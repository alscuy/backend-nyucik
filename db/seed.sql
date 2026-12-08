-- ============================================================
-- NYUCIK - Seed Data
-- Run: npm run seed (after migrate)
-- Test accounts:
--   ADMIN -> admin@nyucik.com / admin123
--   USER  -> user@nyucik.com  / user123
-- ============================================================

-- USERS (passwords are bcrypt hashed)
INSERT INTO users (full_name, email, phone, password, role, is_verified, balance)
VALUES
  ('Admin Nyucik',  'admin@nyucik.com', '081200000001', '$2a$10$hUjEKSCg22mBT0N5X6qT7OgNTeEWLEFWSrxO8ui8szm7dz02mt3H2', 'ADMIN', 1, 0.00),
  ('Budi User',     'user@nyucik.com',  '081200000002', '$2a$10$maaPb2iVyQpll5f2cGqQwu5s7H2wb0X6cKMgeg8BzOvpwp9Qo9lG2', 'USER',  1, 100000.00)
ON DUPLICATE KEY UPDATE email = VALUES(email);

-- WASHING MACHINES, DRYING MACHINES & PRODUCTS
-- (left empty on purpose: add machines & products yourself from the admin dashboard)
--   Washing machine : POST /api/v1/machines/washing-machines  (admin)
--   Drying machine  : POST /api/v1/machines/drying-machines  (admin)
--   Product         : POST /api/v1/products                   (admin)
-- Suggested prices (flat per use): 5kg -> Rp15.000 | 10kg -> Rp20.000 | 15kg -> Rp25.000

-- ANNOUNCEMENTS
INSERT INTO announcements (title, content, start_date, end_date, is_active)
VALUES
  ('10 kg Wash Promo', 'Wash a full 10 kg load on machines A1-A5 and get a special discount this week!', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 30 DAY), 1),
  ('Machine A5 Under Repair', 'Sorry, washing machine A5 is being repaired. Please use another available machine.', CURDATE(), DATE_ADD(CURDATE(), INTERVAL 14 DAY), 1)
ON DUPLICATE KEY UPDATE title = VALUES(title);

-- EMPLOYEES
INSERT INTO employees (name, position, phone, is_ready)
VALUES
  ('Siti Rahma', 'Laundry Operator', '081211100001', 1),
  ('Andi Pratama', 'Wash Helper', '081211100002', 1),
  ('Joko Susilo', 'Dry Helper', '081211100003', 0)
ON DUPLICATE KEY UPDATE name = VALUES(name);
