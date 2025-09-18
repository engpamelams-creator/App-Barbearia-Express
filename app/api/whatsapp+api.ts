// API para enviar mensagens via WhatsApp Cloud API (Meta) ou Twilio

interface WhatsAppMessage {
  to: string;
  message: string;
  type?: 'text' | 'template';
  templateName?: string;
  templateParams?: string[];
}

export async function POST(request: Request) {
  try {
    const body: WhatsAppMessage = await request.json();
    
    if (!body.to || !body.message) {
      return new Response(
        JSON.stringify({ error: 'Destinatário e mensagem são obrigatórios' }),
        { 
          status: 400,
          headers: { 'Content-Type': 'application/json' }
        }
      );
    }

    // Tentar WhatsApp Cloud API primeiro
    try {
      const result = await sendViaWhatsAppCloudAPI(body);
      return new Response(
        JSON.stringify({ 
          success: true, 
          provider: 'whatsapp_cloud_api',
          result 
        }),
        { 
          status: 200,
          headers: { 
            'Content-Type': 'application/json',
            'Access-Control-Allow-Origin': '*',
          }
        }
      );
    } catch (cloudApiError) {
      console.log('WhatsApp Cloud API failed, trying Twilio...', cloudApiError);
      
      // Fallback para Twilio
      try {
        const result = await sendViaTwilio(body);
        return new Response(
          JSON.stringify({ 
            success: true, 
            provider: 'twilio',
            result 
          }),
          { 
            status: 200,
            headers: { 
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            }
          }
        );
      } catch (twilioError) {
        console.error('Both WhatsApp providers failed:', { cloudApiError, twilioError });
        throw new Error('Falha em todos os provedores de WhatsApp');
      }
    }

  } catch (error) {
    console.error('Erro ao enviar WhatsApp:', error);
    return new Response(
      JSON.stringify({ 
        error: 'Erro ao enviar mensagem WhatsApp',
        details: error instanceof Error ? error.message : 'Erro desconhecido'
      }),
      { 
        status: 500,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// WhatsApp Cloud API (Meta)
async function sendViaWhatsAppCloudAPI(message: WhatsAppMessage) {
  const token = process.env.EXPO_PUBLIC_WHATSAPP_TOKEN;
  const phoneNumberId = process.env.EXPO_PUBLIC_WHATSAPP_PHONE_NUMBER_ID;
  
  if (!token || !phoneNumberId) {
    throw new Error('WhatsApp Cloud API credentials not configured');
  }

  const url = `https://graph.facebook.com/v18.0/${phoneNumberId}/messages`;
  
  const payload = message.type === 'template' ? {
    messaging_product: "whatsapp",
    to: `55${message.to.replace(/\D/g, '')}`,
    type: "template",
    template: {
      name: message.templateName || "booking_notification",
      language: {
        code: "pt_BR"
      },
      components: message.templateParams ? [
        {
          type: "body",
          parameters: message.templateParams.map(param => ({
            type: "text",
            text: param
          }))
        }
      ] : []
    }
  } : {
    messaging_product: "whatsapp",
    to: `55${message.to.replace(/\D/g, '')}`,
    type: "text",
    text: {
      body: message.message
    }
  };

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`WhatsApp Cloud API error: ${JSON.stringify(errorData)}`);
  }

  return await response.json();
}

// Twilio WhatsApp API
async function sendViaTwilio(message: WhatsAppMessage) {
  const accountSid = process.env.EXPO_PUBLIC_TWILIO_ACCOUNT_SID;
  const authToken = process.env.EXPO_PUBLIC_TWILIO_AUTH_TOKEN;
  const fromNumber = process.env.EXPO_PUBLIC_TWILIO_WHATSAPP_NUMBER; // formato: whatsapp:+14155238886
  
  if (!accountSid || !authToken || !fromNumber) {
    throw new Error('Twilio credentials not configured');
  }

  const url = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
  
  const formData = new URLSearchParams();
  formData.append('From', fromNumber);
  formData.append('To', `whatsapp:+55${message.to.replace(/\D/g, '')}`);
  formData.append('Body', message.message);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${btoa(`${accountSid}:${authToken}`)}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(`Twilio error: ${JSON.stringify(errorData)}`);
  }

  return await response.json();
}

export async function OPTIONS(request: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
}