import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Scissors, Clock, Star, ArrowRight } from 'lucide-react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const services = [
  {
    id: '1',
    name: 'Corte Tradicional',
    description: 'Corte clássico com acabamento perfeito',
    price: 35,
    duration: 45,
    image: 'https://images.pexels.com/photos/1805600/pexels-photo-1805600.jpeg?auto=compress&cs=tinysrgb&w=300',
  },
  {
    id: '2',
    name: 'Barba Completa',
    description: 'Aparagem e modelagem profissional',
    price: 25,
    duration: 30,
    image: 'https://images.pexels.com/photos/1570807/pexels-photo-1570807.jpeg?auto=compress&cs=tinysrgb&w=300',
  },
  {
    id: '3',
    name: 'Combo Premium',
    description: 'Corte + Barba + Tratamento',
    price: 55,
    duration: 90,
    image: 'https://images.pexels.com/photos/1813272/pexels-photo-1813272.jpeg?auto=compress&cs=tinysrgb&w=300',
  },
];

export default function HomeScreen() {
  const handleBooking = () => {
    router.push('/(tabs)/booking');
  };

  const handleServiceSelect = (serviceId: string) => {
    router.push(`/(tabs)/booking?service=${serviceId}`);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero Section */}
      <LinearGradient
        colors={['#1A1A1A', '#2A2A2A']}
        style={styles.heroSection}>
        <View style={styles.heroContent}>
          <Text style={styles.heroTitle}>Barbearia Express</Text>
          <Text style={styles.heroSubtitle}>
            Tradição e estilo em cada corte
          </Text>
          <View style={styles.heroStats}>
            <View style={styles.statItem}>
              <Star size={20} color="#D4AF37" />
              <Text style={styles.statText}>4.9</Text>
            </View>
            <View style={styles.statItem}>
              <Clock size={20} color="#D4AF37" />
              <Text style={styles.statText}>1000+ clientes</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.ctaButton} onPress={handleBooking}>
            <Text style={styles.ctaButtonText}>Agendar Agora</Text>
            <ArrowRight size={20} color="#1A1A1A" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      {/* Services Section */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Scissors size={24} color="#D4AF37" />
          <Text style={styles.sectionTitle}>Nossos Serviços</Text>
        </View>
        
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.servicesContainer}>
          {services.map((service) => (
            <TouchableOpacity
              key={service.id}
              style={styles.serviceCard}
              onPress={() => handleServiceSelect(service.id)}>
              <Image source={{ uri: service.image }} style={styles.serviceImage} />
              <View style={styles.serviceContent}>
                <Text style={styles.serviceName}>{service.name}</Text>
                <Text style={styles.serviceDescription}>{service.description}</Text>
                <View style={styles.serviceInfo}>
                  <View style={styles.priceContainer}>
                    <Text style={styles.servicePrice}>R$ {service.price}</Text>
                  </View>
                  <View style={styles.durationContainer}>
                    <Clock size={14} color="#888" />
                    <Text style={styles.serviceDuration}>{service.duration}min</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Features Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Por que escolher a Express?</Text>
        <View style={styles.featuresGrid}>
          <View style={styles.featureCard}>
            <Star size={32} color="#D4AF37" />
            <Text style={styles.featureTitle}>Profissionais Qualificados</Text>
            <Text style={styles.featureDescription}>
              Barbeiros experientes e apaixonados pelo que fazem
            </Text>
          </View>
          <View style={styles.featureCard}>
            <Clock size={32} color="#D4AF37" />
            <Text style={styles.featureTitle}>Agendamento Rápido</Text>
            <Text style={styles.featureDescription}>
              Sistema inteligente de agendamento com confirmação via WhatsApp
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F8F8',
  },
  heroSection: {
    paddingTop: 60,
    paddingBottom: 40,
    paddingHorizontal: 20,
  },
  heroContent: {
    alignItems: 'center',
  },
  heroTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
    textAlign: 'center',
  },
  heroSubtitle: {
    fontSize: 16,
    color: '#CCCCCC',
    marginBottom: 20,
    textAlign: 'center',
  },
  heroStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 30,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  ctaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#D4AF37',
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 12,
    gap: 8,
  },
  ctaButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  section: {
    padding: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  servicesContainer: {
    paddingRight: 20,
  },
  serviceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginRight: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    width: width * 0.7,
  },
  serviceImage: {
    width: '100%',
    height: 160,
  },
  serviceContent: {
    padding: 16,
  },
  serviceName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  serviceDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  serviceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceContainer: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  servicePrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  durationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  serviceDuration: {
    fontSize: 14,
    color: '#888',
  },
  featuresGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 16,
  },
  featureCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    width: (width - 60) / 2,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginTop: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  featureDescription: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
    lineHeight: 16,
  },
});