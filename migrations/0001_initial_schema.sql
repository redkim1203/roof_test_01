-- Cat profiles table
CREATE TABLE IF NOT EXISTS cats (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name_ko TEXT NOT NULL,
  name_en TEXT NOT NULL,
  breed TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  personality_ko TEXT,
  personality_en TEXT,
  special_notes_ko TEXT,
  special_notes_en TEXT,
  main_image_url TEXT NOT NULL,
  qr_code_url TEXT,
  birth_date TEXT,
  is_at_work INTEGER DEFAULT 1,  -- 출근: 1, 퇴근: 0
  snack_available INTEGER DEFAULT 1,  -- 간식 가능: 1, 불가능: 0
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Cat gallery images table
CREATE TABLE IF NOT EXISTS cat_gallery (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cat_id INTEGER NOT NULL,
  image_url TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (cat_id) REFERENCES cats(id) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_cats_breed ON cats(breed);
CREATE INDEX IF NOT EXISTS idx_cats_status ON cats(is_at_work, snack_available);
CREATE INDEX IF NOT EXISTS idx_gallery_cat_id ON cat_gallery(cat_id);
