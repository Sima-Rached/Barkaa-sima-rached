CREATE INDEX IF NOT EXISTS idx_sellers_coordinates
  ON sellers(latitude, longitude)
  WHERE latitude IS NOT NULL AND longitude IS NOT NULL;
