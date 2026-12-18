CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('Women', 'Men', 'Accessories')),
  price INTEGER NOT NULL CHECK (price > 0),
  color TEXT NOT NULL DEFAULT '',
  material TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT NOT NULL,
  badge TEXT,
  status TEXT NOT NULL DEFAULT 'Active' CHECK (status IN ('Active', 'Draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sale_campaign (
  id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  discount INTEGER NOT NULL CHECK (discount BETWEEN 1 AND 100),
  ends_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number TEXT NOT NULL UNIQUE,
  customer TEXT NOT NULL,
  items TEXT NOT NULL,
  total INTEGER NOT NULL CHECK (total >= 0),
  status TEXT NOT NULL DEFAULT 'Processing'
    CHECK (status IN ('Processing', 'Shipped', 'Delivered', 'Cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS app_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

DO $seed$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM app_meta WHERE key = 'initial-data-v1') THEN
    INSERT INTO products (slug, name, category, price, color, material, description, image_url, badge, status)
    VALUES
      ('sculpted-blazer', 'The Sculpted Blazer', 'Women', 6490, 'Sand', 'Premium structured cotton', 'A softly structured blazer with clean tailoring and a relaxed, easy-to-layer fit.', 'https://images.unsplash.com/photo-1551489186-cf8726f514f0?auto=format&fit=crop&w=900&q=85', 'Bestseller', 'Active'),
      ('relaxed-linen-shirt', 'Relaxed Linen Shirt', 'Men', 3790, 'Chalk', '100% linen', 'A breathable linen shirt with a refined collar and an easy, relaxed silhouette.', 'https://images.unsplash.com/photo-1617137968427-85924c800a22?auto=format&fit=crop&w=900&q=85', 'New', 'Active'),
      ('studio-carryall', 'Studio Carryall', 'Accessories', 8990, 'Black', 'Premium vegan leather', 'A versatile everyday carryall with a clean profile and room for all your essentials.', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=85', NULL, 'Active'),
      ('bias-cut-dress', 'Bias Cut Dress', 'Women', 7290, 'Espresso', 'Soft satin blend', 'A fluid bias-cut dress that moves beautifully from daytime plans to evening occasions.', 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=900&q=85', 'Limited', 'Active')
    ON CONFLICT (slug) DO NOTHING;

    INSERT INTO sale_campaign (id, title, description, discount, ends_at, active)
    VALUES (1, 'The seasonal edit, up to 40% off.', 'Selected silhouettes from the latest collection. Offer ends soon.', 40, NOW() + INTERVAL '2 days 14 hours 36 minutes', TRUE)
    ON CONFLICT (id) DO NOTHING;

    INSERT INTO app_meta (key, value) VALUES ('initial-data-v1', 'seeded');
  END IF;
END;
$seed$;
