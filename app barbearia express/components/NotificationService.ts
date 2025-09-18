import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configurar comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export class NotificationService {
  private static expoPushToken: string | null = null;

  /**
   * Registra o dispositivo para receber push notifications
   */
  static async registerForPushNotifications(): Promise<string | null> {
    if (!Device.isDevice) {
      console.log('Push notifications only work on physical devices');
      return null;
    }

    // Verificar permissões existentes
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    // Solicitar permissões se necessário
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.log('Permission for push notifications denied');
      return null;
    }

    try {
      // Obter Expo push token
      const token = await Notifications.getExpoPushTokenAsync({
        projectId: process.env.EXPO_PUBLIC_PROJECT_ID || 'your-project-id',
      });
      
      this.expoPushToken = token.data;
      console.log('Expo Push Token:', token.data);
      
      return token.data;
    } catch (error) {
      console.error('Error getting push token:', error);
      return null;
    }
  }

  /**
   * Configura canal de notificação (Android)
   */
  static async setupNotificationChannel(): Promise<void> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('booking-reminders', {
        name: 'Lembretes de Agendamento',
        description: 'Notificações sobre seus agendamentos na barbearia',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#D4AF37',
        sound: 'default',
      });

      await Notifications.setNotificationChannelAsync('booking-confirmations', {
        name: 'Confirmações de Agendamento',
        description: 'Confirmações de agendamentos realizados',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'default',
      });
    }
  }

  /**
   * Agenda notificação local de lembrete
   */
  static async scheduleBookingReminder(booking: {
    id: string;
    customerName: string;
    serviceName: string;
    barberName: string;
    date: string;
    time: string;
  }): Promise<string | null> {
    try {
      const bookingDateTime = new Date(`${booking.date} ${booking.time}`);
      
      // Agendar para 1 hora antes do agendamento
      const reminderTime = new Date(bookingDateTime.getTime() - 60 * 60 * 1000);
      
      // Não agendar se o horário já passou
      if (reminderTime <= new Date()) {
        console.log('Reminder time has already passed');
        return null;
      }

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ Lembrete de Agendamento',
          body: `Olá ${booking.customerName}! Seu agendamento de ${booking.serviceName} com ${booking.barberName} é em 1 hora.`,
          data: {
            type: 'booking_reminder',
            bookingId: booking.id,
            bookingDate: booking.date,
            bookingTime: booking.time,
          },
          sound: 'default',
        },
        trigger: {
          date: reminderTime,
        },
        identifier: `booking_reminder_${booking.id}`,
      });

      console.log('Reminder scheduled:', notificationId);
      return notificationId;
    } catch (error) {
      console.error('Error scheduling reminder:', error);
      return null;
    }
  }

  /**
   * Envia notificação de confirmação imediatamente
   */
  static async sendBookingConfirmation(booking: {
    customerName: string;
    serviceName: string;
    barberName: string;
    date: string;
    time: string;
  }): Promise<boolean> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '✅ Agendamento Confirmado!',
          body: `${booking.customerName}, seu agendamento de ${booking.serviceName} com ${booking.barberName} foi confirmado para ${new Date(booking.date).toLocaleDateString('pt-BR')} às ${booking.time}.`,
          data: {
            type: 'booking_confirmation',
            serviceName: booking.serviceName,
            barberName: booking.barberName,
            date: booking.date,
            time: booking.time,
          },
          sound: 'default',
        },
        trigger: null, // Imediato
      });

      return true;
    } catch (error) {
      console.error('Error sending confirmation:', error);
      return false;
    }
  }

  /**
   * Cancela notificação agendada
   */
  static async cancelBookingReminder(bookingId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(`booking_reminder_${bookingId}`);
      console.log('Reminder cancelled for booking:', bookingId);
    } catch (error) {
      console.error('Error cancelling reminder:', error);
    }
  }

  /**
   * Envia push notification via Expo Push Service
   */
  static async sendPushNotification(
    expoPushToken: string,
    title: string,
    body: string,
    data?: any
  ): Promise<boolean> {
    const message = {
      to: expoPushToken,
      sound: 'default',
      title: title,
      body: body,
      data: data || {},
    };

    try {
      const response = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Accept-encoding': 'gzip, deflate',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
      });

      const result = await response.json();
      console.log('Push notification sent:', result);
      
      if (result.data && result.data[0] && result.data[0].status === 'ok') {
        return true;
      } else {
        console.error('Push notification failed:', result);
        return false;
      }
    } catch (error) {
      console.error('Error sending push notification:', error);
      return false;
    }
  }

  /**
   * Obter token atual
   */
  static getPushToken(): string | null {
    return this.expoPushToken;
  }

  /**
   * Listar todas as notificações agendadas
   */
  static async getScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    return await Notifications.getAllScheduledNotificationsAsync();
  }

  /**
   * Cancelar todas as notificações
   */
  static async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Configuração completa do serviço
   */
  static async initialize(): Promise<string | null> {
    await this.setupNotificationChannel();
    const token = await this.registerForPushNotifications();
    
    // Listener para notificações recebidas quando o app está aberto
    Notifications.addNotificationReceivedListener(notification => {
      console.log('Notification received:', notification);
    });

    // Listener para quando usuário interage com a notificação
    Notifications.addNotificationResponseReceivedListener(response => {
      console.log('Notification response:', response);
      
      const { type, bookingId } = response.notification.request.content.data;
      
      // Navegar para tela específica baseado no tipo
      if (type === 'booking_reminder' || type === 'booking_confirmation') {
        // Implementar navegação para tela de agendamentos
        console.log('Navigate to booking details:', bookingId);
      }
    });

    return token;
  }
}

// Função utilitária para usar em Cloud Functions
export const CloudNotificationUtils = {
  /**
   * Enviar notificação via servidor (Cloud Function)
   */
  sendViaCloudFunction: async (
    endpoint: string,
    expoPushToken: string,
    notification: {
      title: string;
      body: string;
      data?: any;
    }
  ): Promise<boolean> => {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          expoPushToken,
          notification,
        }),
      });

      return response.ok;
    } catch (error) {
      console.error('Error sending notification via cloud function:', error);
      return false;
    }
  }
};