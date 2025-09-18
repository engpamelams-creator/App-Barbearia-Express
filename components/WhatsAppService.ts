import * as Linking from 'expo-linking';
import { Alert } from 'react-native';

export class WhatsAppService {
  private static BARBERSHOP_NUMBER = '5511999999999'; // Substitua pelo número da barbearia

  /**
   * Abre o WhatsApp com mensagem pré-preenchida usando wa.me
   * Funciona como fallback quando não há integração com API
   */
  static async openWhatsApp(message: string, phoneNumber?: string): Promise<boolean> {
    const targetNumber = phoneNumber || this.BARBERSHOP_NUMBER;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${targetNumber}?text=${encodedMessage}`;

    try {
      const supported = await Linking.canOpenURL(whatsappUrl);
      
      if (supported) {
        await Linking.openURL(whatsappUrl);
        return true;
      } else {
        // WhatsApp não está instalado
        Alert.alert(
          'WhatsApp não encontrado',
          'O WhatsApp não está instalado neste dispositivo. Deseja abrir no navegador?',
          [
            { text: 'Cancelar', style: 'cancel' },
            { 
              text: 'Abrir no Navegador', 
              onPress: () => Linking.openURL(whatsappUrl)
            }
          ]
        );
        return false;
      }
    } catch (error) {
      console.error('Erro ao abrir WhatsApp:', error);
      Alert.alert('Erro', 'Não foi possível abrir o WhatsApp');
      return false;
    }
  }

  /**
   * Envia mensagem de confirmação de agendamento
   */
  static async sendBookingConfirmation(booking: {
    customerName: string;
    serviceName: string;
    barberName: string;
    date: string;
    time: string;
    price: number;
    customerPhone?: string;
  }): Promise<boolean> {
    const message = `Olá ${booking.customerName}! 

Seu agendamento foi confirmado na Barbearia Express! ✂️

📋 *Detalhes do Agendamento:*
• Serviço: ${booking.serviceName}
• Barbeiro: ${booking.barberName}
• Data: ${new Date(booking.date).toLocaleDateString('pt-BR')}
• Horário: ${booking.time}
• Valor: R$ ${booking.price}

📍 *Endereço:*
Rua das Flores, 123 - Centro
São Paulo, SP

⏰ *Importante:*
Por favor, chegue 10 minutos antes do horário agendado.

Aguardamos você! Se precisar remarcar ou cancelar, responda esta mensagem.`;

    return await this.openWhatsApp(message, booking.customerPhone);
  }

  /**
   * Envia mensagem de lembrete de agendamento
   */
  static async sendBookingReminder(booking: {
    customerName: string;
    serviceName: string;
    barberName: string;
    date: string;
    time: string;
    customerPhone?: string;
  }): Promise<boolean> {
    const message = `Olá ${booking.customerName}! 

Lembrete do seu agendamento na Barbearia Express amanhã! ⏰

📋 *Detalhes:*
• Serviço: ${booking.serviceName}
• Barbeiro: ${booking.barberName}
• Data: ${new Date(booking.date).toLocaleDateString('pt-BR')}
• Horário: ${booking.time}

📍 Rua das Flores, 123 - Centro, São Paulo, SP

Se precisar remarcar, responda esta mensagem.

Te esperamos! ✂️`;

    return await this.openWhatsApp(message, booking.customerPhone);
  }

  /**
   * Envia mensagem para contato geral
   */
  static async openGeneralContact(): Promise<boolean> {
    const message = `Olá! Tenho interesse em agendar um serviço na Barbearia Express. Poderia me ajudar?`;
    
    return await this.openWhatsApp(message);
  }

  /**
   * Envia mensagem via API do servidor (quando configurada)
   */
  static async sendViaAPI(
    phoneNumber: string, 
    message: string, 
    type: 'text' | 'template' = 'text',
    templateName?: string,
    templateParams?: string[]
  ): Promise<boolean> {
    try {
      const response = await fetch('/api/whatsapp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: phoneNumber,
          message: message,
          type: type,
          templateName: templateName,
          templateParams: templateParams,
        }),
      });

      if (!response.ok) {
        throw new Error(`API error: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('WhatsApp message sent via API:', result);
      return true;

    } catch (error) {
      console.error('Erro ao enviar via API:', error);
      
      // Fallback para wa.me se API falhar
      Alert.alert(
        'Método Alternativo',
        'A mensagem automática falhou. Abrindo WhatsApp manualmente.',
        [
          { text: 'OK', onPress: () => this.openWhatsApp(message, phoneNumber) }
        ]
      );
      
      return false;
    }
  }

  /**
   * Verifica se WhatsApp está disponível no dispositivo
   */
  static async isWhatsAppAvailable(): Promise<boolean> {
    const whatsappUrl = 'https://wa.me/5511999999999';
    return await Linking.canOpenURL(whatsappUrl);
  }

  /**
   * Formata número de telefone para WhatsApp
   */
  static formatPhoneNumber(phone: string): string {
    // Remove todos os caracteres não numéricos
    const digits = phone.replace(/\D/g, '');
    
    // Se não começar com código do país, adiciona 55 (Brasil)
    if (!digits.startsWith('55')) {
      return `55${digits}`;
    }
    
    return digits;
  }
}

// Utilitários para uso no React Native
export const WhatsAppUtils = {
  // Hook para verificar disponibilidade do WhatsApp
  checkAvailability: WhatsAppService.isWhatsAppAvailable,
  
  // Ações rápidas
  openBookingConfirmation: WhatsAppService.sendBookingConfirmation,
  openBookingReminder: WhatsAppService.sendBookingReminder,
  openGeneralContact: WhatsAppService.openGeneralContact,
  
  // Formatação
  formatPhone: WhatsAppService.formatPhoneNumber,
};