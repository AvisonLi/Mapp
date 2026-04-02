import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

export default function MapScreen({ route }) {
  const { language } = useContext(LanguageContext);
  const { schools } = route.params;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{translations[language].mapTitle}</Text>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 22.3964, // Hong Kong center
          longitude: 114.1095,
          latitudeDelta: 0.5,
          longitudeDelta: 0.5,
        }}
      >
        {schools.map((school, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: school.latitude || 22.3964,
              longitude: school.longitude || 114.1095,
            }}
            title={school.school_name}
            description={school.address}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  map: { flex: 1 },
});
