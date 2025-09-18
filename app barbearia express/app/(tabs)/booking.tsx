import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { Calendar, Clock, User, Phone, Mail, Check } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';

const services = [
  { id: '1', name: 'Corte Tradicional', price: 35, duration: 45 },
  { id: '2', name: 'Barba Completa', price: 25, duration: 30 },
  { id: '3', name: 'Combo Premium', price: 55, duration: 90 },
];

const barbers = [
  { id: '1', name: 'João Silva', specialty: 'Cortes Clássicos', rating: 4.9 },
  { id: '2', name: 'Pedro Santos', specialty: 'Barbas e Bigodes', rating: 4.8 },
  { id: '3', name: 'Carlos Lima', specialty: 'Estilos Modernos', rating: 4.9 },
];

const timeSlots = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
];

export default function BookingScreen() {
  const params = useLocalSearchParams();
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedService, setSelectedService] = useState(params.service || '');
  const [selectedBarber, setSelectedBarber] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [customerData, setCustomerData] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [loading, setLoading] = useState(false);

  const generateDates = () => {
    const dates = [];
    const today = new Date();
    for (let i = 1; i <= 14; i++) {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      dates.push({
        date: date.toISOString().split('T')[0],
        day: date.getDate(),
        month: date.toLocaleDateString('pt-BR', { month: 'short' }),
        weekday: date.toLocaleDateString('pt-BR', { weekday: 'short' }),
      });
    }
    return dates;
  };

  const availableDates = generateDates();

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
    } else {
      handleBooking();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleBooking = async () => {
    setLoading(true);
    try {
      const booking = {
        serviceId: selectedService,
        barberId: selectedBarber,
        date: selectedDate,
        time: selectedTime,
        customer: customerData,
      };

      // Simular chamada da API
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setShowConfirmation(true);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao criar agendamento. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const sendWhatsAppMessage = () => {
    const service = services.find(s => s.id === selectedService);
    const barber = barbers.find(b => b.id === selectedBarber);
    const message = `Olá! Acabei de agendar um serviço:\n\n*Serviço:* ${service?.name}\n*Barbeiro:* ${barber?.name}\n*Data:* ${selectedDate}\n*Horário:* ${selectedTime}\n*Cliente:* ${customerData.name}`;
    
    const whatsappUrl = `https://wa.me/5511999999999?text=${encodeURIComponent(message)}`;
    
    import('expo-web-browser').then(({ openBrowserAsync }) => {
      openBrowserAsync(whatsappUrl);
    });
  };

  const canProceed = () => {
    switch (currentStep) {
      case 1: return selectedService !== '';
      case 2: return selectedBarber !== '';
      case 3: return selectedDate !== '' && selectedTime !== '';
      case 4: return customerData.name && customerData.phone && customerData.email;
      default: return false;
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Escolha o Serviço</Text>
            {services.map((service) => (
              <TouchableOpacity
                key={service.id}
                style={[
                  styles.optionCard,
                  selectedService === service.id && styles.selectedCard
                ]}
                onPress={() => setSelectedService(service.id)}>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{service.name}</Text>
                  <View style={styles.optionDetails}>
                    <Text style={styles.optionPrice}>R$ {service.price}</Text>
                    <Text style={styles.optionDuration}>{service.duration}min</Text>
                  </View>
                </View>
                {selectedService === service.id && (
                  <Check size={24} color="#D4AF37" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );

      case 2:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Escolha o Barbeiro</Text>
            {barbers.map((barber) => (
              <TouchableOpacity
                key={barber.id}
                style={[
                  styles.optionCard,
                  selectedBarber === barber.id && styles.selectedCard
                ]}
                onPress={() => setSelectedBarber(barber.id)}>
                <View style={styles.optionContent}>
                  <Text style={styles.optionTitle}>{barber.name}</Text>
                  <Text style={styles.optionSubtitle}>{barber.specialty}</Text>
                  <Text style={styles.optionRating}>★ {barber.rating}</Text>
                </View>
                {selectedBarber === barber.id && (
                  <Check size={24} color="#D4AF37" />
                )}
              </TouchableOpacity>
            ))}
          </View>
        );

      case 3:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Data e Horário</Text>
            
            <Text style={styles.subTitle}>Escolha a Data</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.datesContainer}>
              {availableDates.map((date) => (
                <TouchableOpacity
                  key={date.date}
                  style={[
                    styles.dateCard,
                    selectedDate === date.date && styles.selectedDateCard
                  ]}
                  onPress={() => setSelectedDate(date.date)}>
                  <Text style={[
                    styles.dateWeekday,
                    selectedDate === date.date && styles.selectedDateText
                  ]}>{date.weekday}</Text>
                  <Text style={[
                    styles.dateDay,
                    selectedDate === date.date && styles.selectedDateText
                  ]}>{date.day}</Text>
                  <Text style={[
                    styles.dateMonth,
                    selectedDate === date.date && styles.selectedDateText
                  ]}>{date.month}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {selectedDate && (
              <>
                <Text style={styles.subTitle}>Escolha o Horário</Text>
                <View style={styles.timeSlotsGrid}>
                  {timeSlots.map((time) => (
                    <TouchableOpacity
                      key={time}
                      style={[
                        styles.timeSlot,
                        selectedTime === time && styles.selectedTimeSlot
                      ]}
                      onPress={() => setSelectedTime(time)}>
                      <Text style={[
                        styles.timeText,
                        selectedTime === time && styles.selectedTimeText
                      ]}>{time}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </>
            )}
          </View>
        );

      case 4:
        return (
          <View style={styles.stepContent}>
            <Text style={styles.stepTitle}>Seus Dados</Text>
            
            <View style={styles.inputContainer}>
              <User size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Nome completo"
                placeholderTextColor="#666"
                value={customerData.name}
                onChangeText={(text) => setCustomerData({...customerData, name: text})}
              />
            </View>

            <View style={styles.inputContainer}>
              <Phone size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="Telefone"
                placeholderTextColor="#666"
                keyboardType="phone-pad"
                value={customerData.phone}
                onChangeText={(text) => setCustomerData({...customerData, phone: text})}
              />
            </View>

            <View style={styles.inputContainer}>
              <Mail size={20} color="#666" />
              <TextInput
                style={styles.input}
                placeholder="E-mail"
                placeholderTextColor="#666"
                keyboardType="email-address"
                value={customerData.email}
                onChangeText={(text) => setCustomerData({...customerData, email: text})}
              />
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A1A', '#2A2A2A']} style={styles.header}>
        <Text style={styles.headerTitle}>Agendamento</Text>
        <View style={styles.progressBar}>
          {[1, 2, 3, 4].map((step) => (
            <View
              key={step}
              style={[
                styles.progressStep,
                step <= currentStep && styles.activeProgressStep
              ]}
            />
          ))}
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderStepContent()}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.backButton} onPress={handleBack}>
            <Text style={styles.backButtonText}>Voltar</Text>
          </TouchableOpacity>
        )}
        
        <TouchableOpacity
          style={[styles.nextButton, !canProceed() && styles.disabledButton]}
          onPress={handleNext}
          disabled={!canProceed() || loading}>
          <Text style={styles.nextButtonText}>
            {loading ? 'Carregando...' : currentStep === 4 ? 'Finalizar' : 'Próximo'}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showConfirmation}
        transparent
        animationType="slide"
        onRequestClose={() => setShowConfirmation(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.confirmationModal}>
            <View style={styles.successIcon}>
              <Check size={48} color="#D4AF37" />
            </View>
            <Text style={styles.confirmationTitle}>Agendamento Confirmado!</Text>
            <Text style={styles.confirmationText}>
              Seu agendamento foi realizado com sucesso. Você receberá uma confirmação via WhatsApp.
            </Text>
            <TouchableOpacity style={styles.whatsappButton} onPress={sendWhatsAppMessage}>
              <Text style={styles.whatsappButtonText}>Abrir WhatsApp</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => {
                setShowConfirmation(false);
                router.replace('/(tabs)/');
              }}>
              <Text style={styles.closeButtonText}>Fechar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  progressBar: {
    flexDirection: 'row',
    gap: 8,
  },
  progressStep: {
    flex: 1,
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: 2,
  },
  activeProgressStep: {
    backgroundColor: '#D4AF37',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  stepContent: {
    gap: 16,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  subTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
    marginTop: 20,
    marginBottom: 12,
  },
  optionCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedCard: {
    borderColor: '#D4AF37',
    backgroundColor: '#FFF9E6',
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  optionSubtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  optionDetails: {
    flexDirection: 'row',
    gap: 16,
  },
  optionPrice: {
    fontSize: 14,
    fontWeight: '600',
    color: '#D4AF37',
  },
  optionDuration: {
    fontSize: 14,
    color: '#666',
  },
  optionRating: {
    fontSize: 14,
    color: '#D4AF37',
  },
  datesContainer: {
    marginBottom: 20,
  },
  dateCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 70,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedDateCard: {
    borderColor: '#D4AF37',
    backgroundColor: '#FFF9E6',
  },
  dateWeekday: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  dateDay: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  dateMonth: {
    fontSize: 12,
    color: '#666',
  },
  selectedDateText: {
    color: '#D4AF37',
  },
  timeSlotsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  timeSlot: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedTimeSlot: {
    borderColor: '#D4AF37',
    backgroundColor: '#FFF9E6',
  },
  timeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  selectedTimeText: {
    color: '#D4AF37',
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1A1A1A',
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  backButton: {
    flex: 1,
    backgroundColor: '#F0F0F0',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  nextButton: {
    flex: 2,
    backgroundColor: '#D4AF37',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  nextButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  disabledButton: {
    backgroundColor: '#CCC',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  confirmationModal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    width: '100%',
    maxWidth: 400,
  },
  successIcon: {
    backgroundColor: '#FFF9E6',
    borderRadius: 50,
    padding: 16,
    marginBottom: 20,
  },
  confirmationTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 12,
    textAlign: 'center',
  },
  confirmationText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  whatsappButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    paddingHorizontal: 32,
    paddingVertical: 16,
  },
  closeButtonText: {
    fontSize: 16,
    color: '#666',
  },
});