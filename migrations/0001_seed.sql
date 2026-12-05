-- Placeholder Menu and Café Details for the first deploy; the Owner replaces them from the Dashboard.
INSERT INTO `settings` (`id`, `selection_mode`, `name`, `tagline`, `hero_title`, `hero_subtitle`, `address`, `phone`, `whatsapp`, `facebook`, `instagram`, `working_hours`)
VALUES (1, 'automatic', 'كافيه أهل السنة', 'قهوة طيبة .. في أجواء مميزة', 'كافيه أهل السنة', 'قهوة طيبة .. في أجواء مميزة', '', '', '', '', '', '');
--> statement-breakpoint
INSERT INTO `category` (`id`, `name`, `sort_order`) VALUES
  (1, 'المشروبات الساخنة', 1),
  (2, 'المشروبات الباردة', 2),
  (3, 'القهوة', 3),
  (4, 'العصائر', 4),
  (5, 'الحلويات', 5);
--> statement-breakpoint
INSERT INTO `menu_item` (`category_id`, `name`, `price`, `image_url`, `description`, `available`, `sort_order`) VALUES
  (1, 'اسم المنتج', 0, '/images/menu-placeholder-1.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 1),
  (1, 'اسم المنتج', 0, '/images/menu-placeholder-2.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 2),
  (1, 'اسم المنتج', 0, '/images/menu-placeholder-3.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 3),
  (2, 'اسم المنتج', 0, '/images/menu-placeholder-4.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 1),
  (2, 'اسم المنتج', 0, '/images/menu-placeholder-5.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 2),
  (3, 'اسم المنتج', 0, '/images/menu-placeholder-6.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 1),
  (3, 'اسم المنتج', 0, '/images/menu-placeholder-1.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 2),
  (4, 'اسم المنتج', 0, '/images/menu-placeholder-2.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 1),
  (5, 'اسم المنتج', 0, '/images/menu-placeholder-3.jpg', 'وصف قصير للمنتج يوضع هنا', 1, 1);
