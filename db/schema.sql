-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Products Table
CREATE TABLE IF NOT EXISTS products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  bank TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('personal', 'education', 'home', 'vehicle', 'credit_line', 'debt_consolidation')),
  rate_apr NUMERIC NOT NULL,
  min_income NUMERIC NOT NULL,
  min_credit_score INT NOT NULL,
  tenure_min_months INT NOT NULL,
  tenure_max_months INT NOT NULL,
  processing_fee_pct NUMERIC NOT NULL,
  prepayment_allowed BOOLEAN NOT NULL DEFAULT FALSE,
  disbursal_speed TEXT NOT NULL,
  docs_level TEXT NOT NULL,
  summary TEXT,
  faq JSONB DEFAULT '[]'::jsonb,
  terms JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Users Table (Minimal)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  display_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- AI Chat Messages Table
CREATE TABLE IF NOT EXISTS ai_chat_messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL, -- references users(id) if strict, but flexible for now
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('user', 'assistant')),
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
