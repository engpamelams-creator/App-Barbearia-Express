import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Types gerados do schema do Supabase
export interface Database {
  public: {
    Tables: {
      services: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          price: number;
          duration: number;
          image_url: string | null;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          price: number;
          duration: number;
          image_url?: string | null;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          description?: string | null;
          price?: number;
          duration?: number;
          image_url?: string | null;
          active?: boolean;
          created_at?: string;
        };
      };
      barbers: {
        Row: {
          id: string;
          name: string;
          specialty: string | null;
          experience_years: number;
          rating: number;
          total_ratings: number;
          image_url: string | null;
          about: string | null;
          skills: string[] | null;
          schedule: string;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          specialty?: string | null;
          experience_years?: number;
          rating?: number;
          total_ratings?: number;
          image_url?: string | null;
          about?: string | null;
          skills?: string[] | null;
          schedule?: string;
          active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          specialty?: string | null;
          experience_years?: number;
          rating?: number;
          total_ratings?: number;
          image_url?: string | null;
          about?: string | null;
          skills?: string[] | null;
          schedule?: string;
          active?: boolean;
          created_at?: string;
        };
      };
      bookings: {
        Row: {
          id: string;
          service_id: string;
          barber_id: string;
          customer_name: string;
          customer_phone: string;
          customer_email: string | null;
          date: string;
          time: string;
          status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          notes: string | null;
          whatsapp_sent: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          service_id: string;
          barber_id: string;
          customer_name: string;
          customer_phone: string;
          customer_email?: string | null;
          date: string;
          time: string;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          notes?: string | null;
          whatsapp_sent?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          service_id?: string;
          barber_id?: string;
          customer_name?: string;
          customer_phone?: string;
          customer_email?: string | null;
          date?: string;
          time?: string;
          status?: 'pending' | 'confirmed' | 'cancelled' | 'completed';
          notes?: string | null;
          whatsapp_sent?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      availability: {
        Row: {
          id: string;
          barber_id: string;
          date: string;
          start_time: string;
          end_time: string;
          available: boolean;
          reason: string | null;
        };
        Insert: {
          id?: string;
          barber_id: string;
          date: string;
          start_time: string;
          end_time: string;
          available?: boolean;
          reason?: string | null;
        };
        Update: {
          id?: string;
          barber_id?: string;
          date?: string;
          start_time?: string;
          end_time?: string;
          available?: boolean;
          reason?: string | null;
        };
      };
    };
    Functions: {
      check_booking_availability: {
        Args: {
          p_barber_id: string;
          p_date: string;
          p_time: string;
          p_duration?: number;
        };
        Returns: boolean;
      };
      get_available_slots: {
        Args: {
          p_barber_id: string;
          p_date: string;
          p_duration?: number;
        };
        Returns: {
          time_slot: string;
        }[];
      };
    };
  };
}

// Tipos para uso na aplicação
export type Service = Database['public']['Tables']['services']['Row'];
export type Barber = Database['public']['Tables']['barbers']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type BookingInsert = Database['public']['Tables']['bookings']['Insert'];
export type BookingStatus = Database['public']['Tables']['bookings']['Row']['status'];

// Queries úteis
export const SupabaseQueries = {
  // Buscar todos os serviços ativos
  getActiveServices: () =>
    supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('price'),

  // Buscar todos os barbeiros ativos
  getActiveBarbers: () =>
    supabase
      .from('barbers')
      .select('*')
      .eq('active', true)
      .order('name'),

  // Buscar agendamentos com detalhes
  getBookingsWithDetails: (filters?: {
    date?: string;
    barberId?: string;
    status?: BookingStatus;
  }) => {
    let query = supabase
      .from('bookings')
      .select(`
        *,
        service:services!service_id(*),
        barber:barbers!barber_id(*)
      `)
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (filters?.date) {
      query = query.eq('date', filters.date);
    }
    
    if (filters?.barberId) {
      query = query.eq('barber_id', filters.barberId);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }

    return query;
  },

  // Criar novo agendamento
  createBooking: (booking: BookingInsert) =>
    supabase
      .from('bookings')
      .insert(booking)
      .select(`
        *,
        service:services!service_id(*),
        barber:barbers!barber_id(*)
      `)
      .single(),

  // Atualizar status do agendamento
  updateBookingStatus: (id: string, status: BookingStatus) =>
    supabase
      .from('bookings')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single(),

  // Verificar disponibilidade
  checkAvailability: (barberId: string, date: string, time: string, duration = 60) =>
    supabase.rpc('check_booking_availability', {
      p_barber_id: barberId,
      p_date: date,
      p_time: time,
      p_duration: duration,
    }),

  // Obter slots disponíveis
  getAvailableSlots: (barberId: string, date: string, duration = 60) =>
    supabase.rpc('get_available_slots', {
      p_barber_id: barberId,
      p_date: date,
      p_duration: duration,
    }),
};