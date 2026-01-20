-- Create unemployment_data table
CREATE TABLE IF NOT EXISTS unemployment_data (
  id SERIAL PRIMARY KEY,
  region TEXT NOT NULL,
  date DATE NOT NULL,
  frequency TEXT NOT NULL,
  unemployment_rate DECIMAL(5,2) NOT NULL,
  estimated_employed BIGINT NOT NULL,
  labour_participation_rate DECIMAL(5,2) NOT NULL,
  area TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_unemployment_region ON unemployment_data(region);
CREATE INDEX idx_unemployment_date ON unemployment_data(date);
CREATE INDEX idx_unemployment_area ON unemployment_data(area);

-- Enable Row Level Security
ALTER TABLE unemployment_data ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (for demo purposes)
CREATE POLICY "Allow all operations on unemployment_data" ON unemployment_data
  FOR ALL USING (true) WITH CHECK (true);
