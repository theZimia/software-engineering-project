-- =====================================================================
-- FoodieGo  -  database/seed.sql
-- ---------------------------------------------------------------------
-- Demo categories and demo food for the university presentation.
--   * Run AFTER schema.sql (or after upgrade_old_dump.sql).
--   * Safe to run again: INSERT IGNORE skips rows that already exist
--     (thanks to the UNIQUE keys), so nothing is duplicated or overwritten.
--   * Prices are in Bangladeshi Taka (BDT) and are only sample prices.
--   * No users are created here. Create the admin with:  npm run seed:admin
--     (inside the backend folder) so that no password is ever stored in Git.
-- Photos live in backend/public/food-images/ and are served at /food-images/...
-- =====================================================================
USE `foodiego_db`;

INSERT IGNORE INTO `categories` (`category_name`, `description`, `image`) VALUES
('Breakfast', 'Start your day with delicious and fresh breakfast.',        'breakfast.jpg'),
('Lunch',     'Enjoy satisfying meals made for your afternoon.',          'lunch.jpg'),
('Snacks',    'Delicious little bites for every moment.',                 'snacks.jpg'),
('Desserts',  'Treat yourself with something sweet and special.',         'desserts.jpg'),
('Drinks',    'Fresh juice, tea and cold drinks to go with your meal.',   'drinks.jpg');

-- The category is looked up BY NAME with a sub-select, so this file works
-- no matter which category_id numbers your database generated.
INSERT IGNORE INTO `food_items` (`category_id`, `food_name`, `description`, `price`, `image`, `availability`) VALUES
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Ruti, Omelette & Tea',  'Two soft ruti with a vegetable omelette and a cup of milk tea.', 60.00,  '/food-images/ruti-omelette-tea.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Plain Paratha',         'Flaky, layered paratha cooked fresh on the tawa.',               25.00,  '/food-images/paratha.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Fried Egg',             'Two sunny-side-up eggs, lightly seasoned.',                      30.00,  '/food-images/fried-egg.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Dal Soup',              'Warm, spiced yellow lentil dal. Great with ruti or rice.',       40.00,  '/food-images/dal.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Alu Bhaji',             'Crispy stir-fried potato with green chilli.',                    35.00,  '/food-images/alu-bhaji.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Breakfast'), 'Khichuri',             'Comforting yellow khichuri served hot.',                         70.00,  '/food-images/khichuri.jpg', 1),

((SELECT category_id FROM categories WHERE category_name = 'Lunch'),     'Rice with Chicken Curry', 'Steamed rice, chicken curry, fried eggplant, dal and salad.',  140.00, '/food-images/rice-chicken-curry.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Lunch'),     'Special Lunch Platter', 'Fragrant pulao with kebab pieces, salad and green chilli.',     200.00, '/food-images/special-lunch-platter.jpg', 1),

((SELECT category_id FROM categories WHERE category_name = 'Snacks'),    'Samosa & Fried Snacks', 'Crispy samosas with jilapi and other fried favourites.',        50.00,  '/food-images/samosa-snacks.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Snacks'),    'Fried Chicken & Fries', 'Crunchy fried chicken with fries and a dipping sauce.',         160.00, '/food-images/fried-chicken-fries.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Snacks'),    'Chowmein',              'Stir-fried noodles with colourful vegetables.',                 120.00, '/food-images/chowmein.jpg', 1),

((SELECT category_id FROM categories WHERE category_name = 'Desserts'),  'Assorted Pastry',       'A little plate of cakes and pastries to share (or not).',        80.00,  '/food-images/assorted-pastry.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Desserts'),  'Ice Cream',             'Three creamy scoops, chef''s choice of flavours.',               60.00,  '/food-images/ice-cream.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Desserts'),  'Caramel Pudding',       'Silky caramel custard pudding.',                                 50.00,  '/food-images/caramel-pudding.jpg', 1),
((SELECT category_id FROM categories WHERE category_name = 'Desserts'),  'Suji Halwa',            'Soft semolina halwa topped with cashew nuts.',                   40.00,  '/food-images/suji-halwa.jpg', 1),

((SELECT category_id FROM categories WHERE category_name = 'Drinks'),    'Fresh Juice',           'Freshly squeezed seasonal juice.',                               70.00,  '/food-images/fresh-juice.jpg', 1),
-- The two rows below have NO photo on purpose: they show the "no image" placeholder.
-- "Cold Coffee" is unavailable on purpose so you can show the availability switch in the admin panel.
((SELECT category_id FROM categories WHERE category_name = 'Drinks'),    'Milk Tea',              'Hot milk tea, made fresh.',                                      20.00,  NULL, 1),
((SELECT category_id FROM categories WHERE category_name = 'Drinks'),    'Cold Coffee',           'Chilled coffee with milk and ice.',                              90.00,  NULL, 0);
