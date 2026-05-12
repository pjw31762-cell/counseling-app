-- 1. Profiles table (counselor info)
CREATE TABLE profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 2. Clients table
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  counselor_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  birth_date DATE,
  gender TEXT,
  contact TEXT,
  memo TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. Journals table (Counseling logs)
CREATE TABLE journals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
  counselor_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  session_number INTEGER NOT NULL,
  content TEXT NOT NULL, -- Rich text stored as HTML or JSON string
  type TEXT NOT NULL, -- e.g., '개인', '가족', '집단'
  date DATE DEFAULT CURRENT_DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- RLS (Row Level Security) Settings
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE journals ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view their own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Clients policies
CREATE POLICY "Counselors can view their own clients" ON clients FOR SELECT USING (auth.uid() = counselor_id);
CREATE POLICY "Counselors can insert their own clients" ON clients FOR INSERT WITH CHECK (auth.uid() = counselor_id);
CREATE POLICY "Counselors can update their own clients" ON clients FOR UPDATE USING (auth.uid() = counselor_id);
CREATE POLICY "Counselors can delete their own clients" ON clients FOR DELETE USING (auth.uid() = counselor_id);

-- Journals policies
CREATE POLICY "Counselors can view their own journals" ON journals FOR SELECT USING (auth.uid() = counselor_id);
CREATE POLICY "Counselors can insert their own journals" ON journals FOR INSERT WITH CHECK (auth.uid() = counselor_id);
CREATE POLICY "Counselors can update their own journals" ON journals FOR UPDATE USING (auth.uid() = counselor_id);
CREATE POLICY "Counselors can delete their own journals" ON journals FOR DELETE USING (auth.uid() = counselor_id);

-- Trigger for profile creation on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (new.id, new.email, new.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
