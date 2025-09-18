import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_SERVICE_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

interface BookingData {
  serviceId: string;
  barberId: string;
  date: string;
  time: string;
  customer: {
    name: string;
    phone: string;
    email: string;
  };
}

export async function POST(request: Request) {
  try {
    const body: BookingData = await request.json();
    
    // Validar dados obrigatórios
    if (!body.serviceId || !body.barberId || !body.date || !body.time || !body.customer.name || !body.customer.phone) {
      return new Response(
        JSON.stringify({ error: 'Dados obrigatórios não fornecidos' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Verificar disponibilidade do horário
    const { data: existingBooking } = await supabase
      .from('bookings')
      .select('id')
      .eq('barber_id', body.barberId)
      .eq('date', body.date)
      .eq('time', body.time)
      .eq('status', 'confirmed')
      .single();

    if (existingBooking) {
      return new Response(
        JSON.stringify({ error: 'Horário não disponível' }),
        { 
          status: 409,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Criar agendamento
    const { data, error } = await supabase
      .from('bookings')
      .insert({
        service_id: body.serviceId,
        barber_id: body.barberId,
        date: body.date,
        time: body.time,
        customer_name: body.customer.name,
        customer_phone: body.customer.phone,
        customer_email: body.customer.email,
        status: 'pending',
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw error;
    }

    // Enviar notificação via WhatsApp (opcional)
    try {
      await sendWhatsAppNotification(data);
    } catch (whatsappError) {
      console.log('Erro ao enviar WhatsApp:', whatsappError);
      // Não falha o agendamento se WhatsApp falhar
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        booking: data,
        message: 'Agendamento criado com sucesso'
      }),
      { 
        status: 201,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        }
      }
    );

  } catch (error) {
    console.error('Erro ao criar agendamento:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const date = url.searchParams.get('date');
    const barberId = url.searchParams.get('barber_id');
    const status = url.searchParams.get('status');

    let query = supabase
      .from('bookings')
      .select(`
        *,
        services:service_id (name, price, duration),
        barbers:barber_id (name)
      `)
      .order('date', { ascending: true })
      .order('time', { ascending: true });

    if (date) {
      query = query.eq('date', date);
    }

    if (barberId) {
      query = query.eq('barber_id', barberId);
    }

    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query;

    if (error) {
      throw error;
    }

    return new Response(
      JSON.stringify({ bookings: data }),
      { 
        status: 200,
        headers: { 
          'Content-Type': 'application/json',
          'Access-Control-Allow-Origin': '*',
        }
      }
    );

  } catch (error) {
    console.error('Erro ao buscar agendamentos:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Função para enviar notificação via WhatsApp
async function sendWhatsAppNotification(booking: any) {
  const whatsappToken = process.env.EXPO_PUBLIC_WHATSAPP_TOKEN;
  const phoneNumberId = process.env.EXPO_PUBLIC_WHATSAPP_PHONE_NUMBER_ID;
  
  if (!whatsappToken || !phoneNumberId) {
    console.log('WhatsApp credentials not configured');
    return;
  }

  try {
    const message = {
      messaging_product: "whatsapp",
      to: `55${booking.customer_phone.replace(/\D/g, '')}`,
      type: "template",
      template: {
        name: "booking_confirmation", // Template deve ser aprovado no Meta Business
        language: {
          code: "pt_BR"
        },
        components: [
          {
            type: "body",
            parameters: [
              {
                type: "text",
                text: booking.customer_name
              },
              {
                type: "text", 
                text: booking.date
              },
              {
                type: "text",
                text: booking.time
              }
            ]
          }
        ]
      }
    };

    const response = await fetch(
      `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${whatsappToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      }
    );

    if (!response.ok) {
      throw new Error(`WhatsApp API error: ${response.statusText}`);
    }

    const result = await response.json();
    console.log('WhatsApp message sent:', result);
    
  } catch (error) {
    console.error('Error sending WhatsApp message:', error);
    throw error;
  }
}

export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}