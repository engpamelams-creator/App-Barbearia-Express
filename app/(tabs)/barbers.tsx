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
import { Star, Clock, Award, MessageCircle } from 'lucide-react-native';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

const barbers = [
  {
    id: '1',
    name: 'João Silva',
    specialty: 'Cortes Clássicos & Barbas',
    experience: '8 anos',
    rating: 4.9,
    totalRatings: 124,
    image: 'https://images.pexels.com/photos/1681010/pexels-photo-1681010.jpeg?auto=compress&cs=tinysrgb&w=300',
    about: 'Especialista em cortes tradicionais e barbas bem cuidadas. Apaixonado por técnicas clássicas com toque moderno.',
    skills: ['Cortes Clássicos', 'Barbas', 'Bigodes', 'Acabamento'],
    schedule: 'Seg-Sex: 9h-18h, Sáb: 8h-16h',
  },
  {
    id: '2',
    name: 'Pedro Santos',
    specialty: 'Barbas & Bigodes',
    experience: '6 anos',
    rating: 4.8,
    totalRatings: 89,
    image: 'https://images.pexels.com/photos/1570807/pexels-photo-1570807.jpeg?auto=compress&cs=tinysrgb&w=300',
    about: 'Mestre em modelagem de barbas e bigodes. Conhece todas as técnicas para realçar seu estilo.',
    skills: ['Barbas', 'Bigodes', 'Modelagem', 'Tratamentos'],
    schedule: 'Ter-Sáb: 10h-19h',
  },
  {
    id: '3',
    name: 'Carlos Lima',
    specialty: 'Estilos Modernos',
    experience: '5 anos',
    rating: 4.9,
    totalRatings: 156,
    image: 'https://images.pexels.com/photos/1813272/pexels-photo-1813272.jpeg?auto=compress&cs=tinysrgb&w=300',
    about: 'Criativo e antenado nas últimas tendências. Especialista em cortes modernos e estilosos.',
    skills: ['Fade', 'Undercut', 'Pompadour', 'Estilos Modernos'],
    schedule: 'Seg-Sáb: 8h-17h',
  },
];

export default function BarbersScreen() {
  const handleBookWithBarber = (barberId: string) => {
    router.push(`/(tabs)/booking?barber=${barberId}`);
  };

  const renderBarberCard = (barber: typeof barbers[0]) => (
    <View key={barber.id} style={styles.barberCard}>
      <Image source={{ uri: barber.image }} style={styles.barberImage} />
      
      <View style={styles.barberInfo}>
        <View style={styles.barberHeader}>
          <Text style={styles.barberName}>{barber.name}</Text>
          <View style={styles.ratingContainer}>
            <Star size={16} color="#D4AF37" fill="#D4AF37" />
            <Text style={styles.rating}>{barber.rating}</Text>
            <Text style={styles.ratingCount}>({barber.totalRatings})</Text>
          </View>
        </View>

        <Text style={styles.specialty}>{barber.specialty}</Text>
        
        <View style={styles.experienceContainer}>
          <Award size={16} color="#666" />
          <Text style={styles.experience}>{barber.experience} de experiência</Text>
        </View>

        <Text style={styles.about}>{barber.about}</Text>

        <View style={styles.skillsContainer}>
          {barber.skills.map((skill, index) => (
            <View key={index} style={styles.skillTag}>
              <Text style={styles.skillText}>{skill}</Text>
            </View>
          ))}
        </View>

        <View style={styles.scheduleContainer}>
          <Clock size={16} color="#666" />
          <Text style={styles.schedule}>{barber.schedule}</Text>
        </View>

        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => handleBookWithBarber(barber.id)}>
          <Text style={styles.bookButtonText}>Agendar com {barber.name}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#1A1A1A', '#2A2A2A']} style={styles.header}>
        <Text style={styles.headerTitle}>Nossa Equipe</Text>
        <Text style={styles.headerSubtitle}>
          Conheça nossos barbeiros profissionais
        </Text>
      </LinearGradient>

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}>
        
        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Barbeiros</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>4.9</Text>
            <Text style={styles.statLabel}>Avaliação</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statNumber}>369</Text>
            <Text style={styles.statLabel}>Clientes</Text>
          </View>
        </View>

        {barbers.map(renderBarberCard)}

        <View style={styles.contactSection}>
          <Text style={styles.contactTitle}>Tem alguma dúvida?</Text>
          <Text style={styles.contactText}>
            Fale conosco pelo WhatsApp para mais informações sobre nossos barbeiros.
          </Text>
          <TouchableOpacity style={styles.contactButton}>
            <MessageCircle size={20} color="#FFFFFF" />
            <Text style={styles.contactButtonText}>Falar no WhatsApp</Text>
          </TouchableOpacity>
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
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  statsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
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
  barberCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  barberImage: {
    width: '100%',
    height: 200,
  },
  barberInfo: {
    padding: 20,
  },
  barberHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  barberName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  ratingCount: {
    fontSize: 14,
    color: '#666',
  },
  specialty: {
    fontSize: 16,
    color: '#D4AF37',
    fontWeight: '600',
    marginBottom: 8,
  },
  experienceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  experience: {
    fontSize: 14,
    color: '#666',
  },
  about: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  skillsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  skillTag: {
    backgroundColor: '#F0F0F0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  skillText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  scheduleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  schedule: {
    fontSize: 14,
    color: '#666',
  },
  bookButton: {
    backgroundColor: '#D4AF37',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  contactSection: {
    backgroundColor: '#1A1A1A',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  contactTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 8,
  },
  contactText: {
    fontSize: 14,
    color: '#CCCCCC',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#25D366',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});