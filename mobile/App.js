import React from 'react';
import { View, Text, StyleSheet, StatusBar, SafeAreaView, TouchableOpacity } from 'react-native';

export default function App() {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090a0f" />
      <View style={styles.header}>
        <View style={styles.logoBadge}>
          <Text style={styles.logoBadgeText}>✂️</Text>
        </View>
        <Text style={styles.title}>Luxe<Text style={styles.goldText}>Salon</Text></Text>
        <Text style={styles.subtitle}>South India's Luxury Salon & Spa Discovery App</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>Mobile App Ready for Expo</Text>
        <Text style={styles.cardDesc}>
          • Real-time Stylist Availability Checking{"\n"}
          • Double-Booking Prevention Integration{"\n"}
          • Chennai, Coimbatore, Bangalore Salons{"\n"}
          • Instant Slot Booking & Ticket Confirmations
        </Text>
        <TouchableOpacity style={styles.btn}>
          <Text style={styles.btnText}>Explore Salons</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#090a0f',
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoBadge: {
    width: 60,
    height: 60,
    borderRadius: 16,
    backgroundColor: '#c5932a',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  logoBadgeText: {
    fontSize: 28,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#ffffff',
  },
  goldText: {
    color: '#c5932a',
  },
  subtitle: {
    fontSize: 12,
    color: '#94a3b8',
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    width: '100%',
    backgroundColor: '#151824',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 10,
  },
  cardDesc: {
    fontSize: 13,
    color: '#cbd5e1',
    lineHeight: 22,
    marginBottom: 20,
  },
  btn: {
    backgroundColor: '#c5932a',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  btnText: {
    color: '#090a0f',
    fontWeight: '800',
    fontSize: 14,
  },
});
