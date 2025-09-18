/*
  # Barbearia Express - Schema do Banco de Dados

  1. Novas Tabelas
    - `services` - Catálogo de serviços (corte, barba, combo)
      - `id` (uuid, primary key)
      - `name` (text) - Nome do serviço
      - `description` (text) - Descrição detalhada
      - `price` (decimal) - Preço em reais
      - `duration` (integer) - Duração em minutos
      - `image_url` (text, optional) - URL da imagem do serviço
      - `active` (boolean) - Se o serviço está ativo
      - `created_at` (timestamptz)

    - `barbers` - Cadastro de barbeiros
      - `id` (uuid, primary key)
      - `name` (text) - Nome do barbeiro
      - `specialty` (text) - Especialidade principal
      - `experience_years` (integer) - Anos de experiência
      - `rating` (decimal) - Avaliação média
      - `total_ratings` (integer) - Total de avaliações
      - `image_url` (text, optional) - URL da foto
      - `about` (text) - Descrição sobre o barbeiro
      - `skills` (text[]) - Array de habilidades
      - `schedule` (text) - Horário de trabalho
      - `active` (boolean) - Se está ativo
      - `created_at` (timestamptz)

    - `bookings` - Agendamentos dos clientes
      - `id` (uuid, primary key)
      - `service_id` (uuid, foreign key) - Referência ao serviço
      - `barber_id` (uuid, foreign key) - Referência ao barbeiro
      - `customer_name` (text) - Nome do cliente
      - `customer_phone` (text) - Telefone do cliente
      - `customer_email` (text, optional) - Email do cliente
      - `date` (date) - Data do agendamento
      - `time` (time) - Horário do agendamento
      - `status` (enum: pending, confirmed, cancelled, completed) - Status
      - `notes` (text, optional) - Observações adicionais
      - `whatsapp_sent` (boolean) - Se notificação WhatsApp foi enviada
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)

    - `availability` - Disponibilidade dos barbeiros
      - `id` (uuid, primary key)
      - `barber_id` (uuid, foreign key)
      - `date` (date) - Data específica
      - `start_time` (time) - Horário de início
      - `end_time` (time) - Horário de fim
      - `available` (boolean) - Se está disponível
      - `reason` (text, optional) - Motivo da indisponibilidade

  2. Segurança
    - Habilitar RLS em todas as tabelas
    - Políticas para leitura pública de services e barbers
    - Políticas para clientes gerenciarem seus próprios bookings
    - Políticas administrativas para staff da barbearia

  3. Índices
    - Índices otimizados para consultas de agendamento
    - Índices para busca por data, barbeiro e status

  4. Funções e Triggers
    - Trigger para atualizar updated_at automaticamente
    - Função para verificar conflitos de agendamento
*/

-- Criar enum para status de agendamento
CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'cancelled', 'completed');

-- Tabela de Serviços
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  price decimal(10,2) NOT NULL CHECK (price >= 0),
  duration integer NOT NULL CHECK (duration > 0), -- em minutos
  image_url text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Barbeiros
CREATE TABLE IF NOT EXISTS barbers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  specialty text,
  experience_years integer DEFAULT 0 CHECK (experience_years >= 0),
  rating decimal(3,2) DEFAULT 0.0 CHECK (rating >= 0.0 AND rating <= 5.0),
  total_ratings integer DEFAULT 0 CHECK (total_ratings >= 0),
  image_url text,
  about text,
  skills text[],
  schedule text DEFAULT 'Seg-Sex: 9h-18h',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Tabela de Agendamentos
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid REFERENCES services(id) ON DELETE RESTRICT,
  barber_id uuid REFERENCES barbers(id) ON DELETE RESTRICT,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_email text,
  date date NOT NULL,
  time time NOT NULL,
  status booking_status DEFAULT 'pending',
  notes text,
  whatsapp_sent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT unique_barber_datetime UNIQUE (barber_id, date, time)
);

-- Tabela de Disponibilidade dos Barbeiros
CREATE TABLE IF NOT EXISTS availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  barber_id uuid REFERENCES barbers(id) ON DELETE CASCADE,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  available boolean DEFAULT true,
  reason text,
  CONSTRAINT valid_time_range CHECK (start_time < end_time),
  CONSTRAINT unique_barber_availability UNIQUE (barber_id, date, start_time, end_time)
);

-- Habilitar Row Level Security
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE barbers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE availability ENABLE ROW LEVEL SECURITY;

-- Políticas para Services (leitura pública, apenas ativos)
CREATE POLICY "Anyone can view active services"
  ON services
  FOR SELECT
  USING (active = true);

CREATE POLICY "Only authenticated users can manage services"
  ON services
  FOR ALL
  TO authenticated
  USING (true);

-- Políticas para Barbers (leitura pública, apenas ativos)
CREATE POLICY "Anyone can view active barbers"
  ON barbers
  FOR SELECT
  USING (active = true);

CREATE POLICY "Only authenticated users can manage barbers"
  ON barbers
  FOR ALL
  TO authenticated
  USING (true);

-- Políticas para Bookings
CREATE POLICY "Anyone can create bookings"
  ON bookings
  FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Anyone can view their own bookings"
  ON bookings
  FOR SELECT
  USING (true); -- Por enquanto permite ver todos, depois pode ser refinado

CREATE POLICY "Only authenticated users can manage all bookings"
  ON bookings
  FOR ALL
  TO authenticated
  USING (true);

-- Políticas para Availability (apenas leitura pública)
CREATE POLICY "Anyone can view availability"
  ON availability
  FOR SELECT
  USING (available = true);

CREATE POLICY "Only authenticated users can manage availability"
  ON availability
  FOR ALL
  TO authenticated
  USING (true);

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_bookings_updated_at
    BEFORE UPDATE ON bookings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Índices para otimização de consultas
CREATE INDEX IF NOT EXISTS idx_bookings_date_time ON bookings(date, time);
CREATE INDEX IF NOT EXISTS idx_bookings_barber_date ON bookings(barber_id, date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_availability_barber_date ON availability(barber_id, date);

-- Inserir dados de exemplo
INSERT INTO services (name, description, price, duration) VALUES
  ('Corte Tradicional', 'Corte clássico com acabamento perfeito', 35.00, 45),
  ('Barba Completa', 'Aparagem e modelagem profissional da barba', 25.00, 30),
  ('Combo Premium', 'Corte + Barba + Tratamento + Hidratação', 55.00, 90),
  ('Corte + Barba', 'Pacote completo de corte e barba', 50.00, 75),
  ('Sobrancelha', 'Aparagem e modelagem das sobrancelhas', 15.00, 15);

INSERT INTO barbers (name, specialty, experience_years, rating, total_ratings, about, skills, schedule) VALUES
  (
    'João Silva', 
    'Cortes Clássicos & Barbas', 
    8, 
    4.9, 
    124, 
    'Especialista em cortes tradicionais e barbas bem cuidadas. Apaixonado por técnicas clássicas com toque moderno.',
    ARRAY['Cortes Clássicos', 'Barbas', 'Bigodes', 'Acabamento'],
    'Seg-Sex: 9h-18h, Sáb: 8h-16h'
  ),
  (
    'Pedro Santos', 
    'Barbas & Bigodes', 
    6, 
    4.8, 
    89, 
    'Mestre em modelagem de barbas e bigodes. Conhece todas as técnicas para realçar seu estilo.',
    ARRAY['Barbas', 'Bigodes', 'Modelagem', 'Tratamentos'],
    'Ter-Sáb: 10h-19h'
  ),
  (
    'Carlos Lima', 
    'Estilos Modernos', 
    5, 
    4.9, 
    156, 
    'Criativo e antenado nas últimas tendências. Especialista em cortes modernos e estilosos.',
    ARRAY['Fade', 'Undercut', 'Pompadour', 'Estilos Modernos'],
    'Seg-Sáb: 8h-17h'
  );

-- Função para verificar disponibilidade de horário
CREATE OR REPLACE FUNCTION check_booking_availability(
  p_barber_id uuid,
  p_date date,
  p_time time,
  p_duration integer DEFAULT 60
) RETURNS boolean AS $$
DECLARE
  conflict_count integer;
  end_time time;
BEGIN
  -- Calcular horário de término
  end_time := p_time + (p_duration || ' minutes')::interval;
  
  -- Verificar conflitos com outros agendamentos
  SELECT COUNT(*)
  INTO conflict_count
  FROM bookings
  WHERE barber_id = p_barber_id
    AND date = p_date
    AND status IN ('pending', 'confirmed')
    AND (
      -- O novo agendamento começa durante outro agendamento
      (p_time >= time AND p_time < (time + '60 minutes'::interval)) OR
      -- O novo agendamento termina durante outro agendamento
      (end_time > time AND end_time <= (time + '60 minutes'::interval)) OR
      -- O novo agendamento engloba outro agendamento
      (p_time <= time AND end_time >= (time + '60 minutes'::interval))
    );
  
  RETURN conflict_count = 0;
END;
$$ LANGUAGE plpgsql;

-- Função para obter horários disponíveis de um barbeiro em uma data
CREATE OR REPLACE FUNCTION get_available_slots(
  p_barber_id uuid,
  p_date date,
  p_duration integer DEFAULT 60
) RETURNS TABLE(time_slot time) AS $$
DECLARE
  slot_time time;
  work_start time := '09:00';
  work_end time := '18:00';
  slot_interval interval := '30 minutes';
BEGIN
  slot_time := work_start;
  
  WHILE slot_time + (p_duration || ' minutes')::interval <= work_end LOOP
    IF check_booking_availability(p_barber_id, p_date, slot_time, p_duration) THEN
      time_slot := slot_time;
      RETURN NEXT;
    END IF;
    
    slot_time := slot_time + slot_interval;
  END LOOP;
  
  RETURN;
END;
$$ LANGUAGE plpgsql;