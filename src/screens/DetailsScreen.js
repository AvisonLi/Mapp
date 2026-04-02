import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

export default function DetailsScreen({ route }) {
  const { language } = useContext(LanguageContext);
  const { school } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.name}>{school.school_name}</Text>
      <Text style={styles.info}>{translations[language].district}: {school.district}</Text>
      <Text style={styles.info}>{translations[language].address}: {school.address}</Text>
      <Text style={styles.info}>{translations[language].telephone}: {school.telephone}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  name: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  info: { fontSize: 16, marginBottom: 8 },
});
