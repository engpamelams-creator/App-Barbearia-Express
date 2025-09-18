import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Calendar, Clock, User, Phone, MessageCircle, Check, X, Filter } from 'lucide-react-native';

interface Booking {
  id: string;
  serviceName: string;
  barberName: string;
  customerName: string;
  customerPhone: string;
  date: string;
  time: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  price: number;
}

const mockBookings: Booking[] = [
  {
    id: '1',
    serviceName: 'Corte Tradicional',
    barberName: 'João Silva',
    customerName: 'Carlos Oliveira',
    customerPhone: '11999999999',
    date: '2024-01-15',
    time: '10:00',
    status: 'pending',
    price: 35,
  },
  {
    id: '2',
    serviceName: 'Combo Premium',
    barberName: 'Pedro Santos',
    customerName: 'Rafael Lima',
    customerPhone: '11888888888',
    date: '2024-01-15',
    time: '14:30',
    status: 'confirmed',
    price: 55,
  },
  {
    id: '3',
    serviceName: 'Barba Completa',
    barberName: 'Carlos Lima',
    customerName: 'Bruno Costa',
    customerPhone: '11777777777',
    date: '2024-01-16',
    time: '09:00',
    status: 'pending',
    price: 25,
  },
];

export default function AdminScreen() {
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [filter, setFilter] = useState<'all' | 'pending' | 'confirmed' | 'cancelled'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredBookings = bookings.filter(booking => 
    filter === 'all' || booking.status === filter
  );

  const handleConfirmBooking = (bookingId: string) => {
    Alert.alert(
      'Confirmar Agendamento',
      'Deseja confirmar este agendamento?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: () => {
            setBookings(prev => prev.map(booking =>
              booking.id === bookingId
                ? { ...booking, status: 'confirmed' as const }
                : booking
            ));
            // Aqui seria feita a chamada para enviar WhatsApp de confirmação
            Alert.alert('Sucesso', 'Agendamento confirmado! Notificação enviada via WhatsApp.');
          }
        }
      ]
    );
  };

  const handleCancelBooking = (bookingId: string) => {
    Alert.alert(
      'Cancelar Agendamento',
      'Deseja cancelar este agendamento?',
      [
        { text: 'Não', style: 'cancel' },
        {
          text: 'Sim, cancelar',
          style: 'destructive',
          onPress: () => {
            setBookings(prev => prev.map(booking =>
              booking.id === bookingId
                ? { ...booking, status: 'cancelled' as const }
                : booking
            ));
          }
        }
      ]
    );
  };

  const sendWhatsApp = (booking: Booking) => {
    const message = `Olá ${booking.customerName}! 

Confirmação do seu agendamento:
📅 *Data:* ${new Date(booking.date).toLocaleDateString('pt-BR')}
⏰ *Horário:* ${booking.time}
✂️ *Serviço:* ${booking.serviceName}
👨‍🦲 *Barbeiro:* ${booking.barberName}
💰 *Valor:* R$ ${booking.price}

Aguardamos você na Barbearia Express!`;

    const whatsappUrl = `https://wa.me/55${booking.customerPhone}?text=${encodeURIComponent(message)}`;
    
    import('expo-web-browser').then(({ openBrowserAsync }) => {
      openBrowserAsync(whatsappUrl);
    });
  };

  const onRefresh = () => {
    setRefreshing(true);
    // Simular carregamento de dados
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed': return '#22C55E';
      case 'cancelled': return '#EF4444';
      default: return '#F59E0B';
    }
  };

  const getStatusText = (status: Booking['status']) => {
    switch (status) {
      case 'confirmed': return 'Confirmado';
      case 'cancelled': return 'Cancelado';
      default: return 'Pendente';
    }
  };

  const todayBookings = filteredBookings.filter(booking => 
    booking.date === new Date().toISOString().split('T')[0]
  );

  const pendingCount = bookings.filter(b => b.status === 'pending').length;
  const todayCount = todayBookings.length;
  const totalRevenue = bookings
    .filter(b => b.status === 'confirmed')
    .reduce((sum, b) => sum + b.price, 0);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A1A', '#2A2A2A']} style={styles.header}>
        <Text style={styles.headerTitle}>Painel Admin</Text>
        <Text style={styles.headerSubtitle}>Gerencie seus agendamentos</Text>
      </LinearGradient>

      <ScrollView
        style={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{pendingCount}</Text>
            <Text style={styles.statLabel}>Pendentes</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{todayCount}</Text>
            <Text style={styles.statLabel}>Hoje</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>R${totalRevenue}</Text>
            <Text style={styles.statLabel}>Faturamento</Text>
          </View>
        </View>

        {/* Filter Buttons */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {[
              { key: 'all', label: 'Todos' },
              { key: 'pending', label: 'Pendentes' },
              { key: 'confirmed', label: 'Confirmados' },
              { key: 'cancelled', label: 'Cancelados' },
            ].map((filterOption) => (
              <TouchableOpacity
                key={filterOption.key}
                style={[
                  styles.filterButton,
                  filter === filterOption.key && styles.activeFilterButton
                ]}
                onPress={() => setFilter(filterOption.key as any)}>
                <Text style={[
                  styles.filterButtonText,
                  filter === filterOption.key && styles.activeFilterButtonText
                ]}>
                  {filterOption.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Bookings List */}
        <View style={styles.bookingsContainer}>
          {filteredBookings.length === 0 ? (
            <View style={styles.emptyState}>
              <Calendar size={48} color="#CCC" />
              <Text style={styles.emptyStateText}>Nenhum agendamento encontrado</Text>
            </View>
          ) : (
            filteredBookings.map((booking) => (
              <View key={booking.id} style={styles.bookingCard}>
                <View style={styles.bookingHeader}>
                  <View style={styles.bookingInfo}>
                    <Text style={styles.serviceName}>{booking.serviceName}</Text>
                    <View style={[
                      styles.statusBadge,
                      { backgroundColor: getStatusColor(booking.status) + '20' }
                    ]}>
                      <Text style={[
                        styles.statusText,
                        { color: getStatusColor(booking.status) }
                      ]}>
                        {getStatusText(booking.status)}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.price}>R$ {booking.price}</Text>
                </View>

                <View style={styles.bookingDetails}>
                  <View style={styles.detailRow}>
                    <User size={16} color="#666" />
                    <Text style={styles.detailText}>{booking.customerName}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Phone size={16} color="#666" />
                    <Text style={styles.detailText}>{booking.customerPhone}</Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Calendar size={16} color="#666" />
                    <Text style={styles.detailText}>
                      {new Date(booking.date).toLocaleDateString('pt-BR')} às {booking.time}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <User size={16} color="#666" />
                    <Text style={styles.detailText}>Barbeiro: {booking.barberName}</Text>
                  </View>
                </View>

                <View style={styles.bookingActions}>
                  <TouchableOpacity
                    style={styles.whatsappButton}
                    onPress={() => sendWhatsApp(booking)}>
                    <MessageCircle size={16} color="#25D366" />
                    <Text style={styles.whatsappButtonText}>WhatsApp</Text>
                  </TouchableOpacity>

                  {booking.status === 'pending' && (
                    <>
                      <TouchableOpacity
                        style={styles.confirmButton}
                        onPress={() => handleConfirmBooking(booking.id)}>
                        <Check size={16} color="#22C55E" />
                        <Text style={styles.confirmButtonText}>Confirmar</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.cancelButton}
                        onPress={() => handleCancelBooking(booking.id)}>
                        <X size={16} color="#EF4444" />
                        <Text style={styles.cancelButtonText}>Cancelar</Text>
                      </TouchableOpacity>
                    </>
                  )}
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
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
    paddingBottom: 30,
    paddingHorizontal: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#CCCCCC',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#D4AF37',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    marginRight: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  activeFilterButton: {
    backgroundColor: '#D4AF37',
    borderColor: '#D4AF37',
  },
  filterButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  activeFilterButtonText: {
    color: '#1A1A1A',
  },
  bookingsContainer: {
    gap: 16,
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
  },
  bookingCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  bookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bookingInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#D4AF37',
  },
  bookingDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
  bookingActions: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'flex-end',
  },
  whatsappButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#25D366' + '20',
    borderRadius: 8,
    gap: 4,
  },
  whatsappButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#25D366',
  },
  confirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#22C55E' + '20',
    borderRadius: 8,
    gap: 4,
  },
  confirmButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22C55E',
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#EF4444' + '20',
    borderRadius: 8,
    gap: 4,
  },
  cancelButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#EF4444',
  },
});