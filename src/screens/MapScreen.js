import React from 'react';
import { View, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

export default function MapScreen({ route }) {
  const { schools } = route.params; // Passed from HomeScreen

  // Find a default region (first school's coordinates or HK)
  const defaultRegion = {
    latitude: 22.3193,
    longitude: 114.1694,
    latitudeDelta: 0.5,
    longitudeDelta: 0.5,
  };

  // For schools without lat/lng, you may need to geocode. Here we assume each school has lat and lng fields.
  // If not, you could use a placeholder.

  return (
    <View style={styles.container}>
      <MapView style={styles.map} initialRegion={defaultRegion}>
        {schools.map((school, index) => {
          // Replace with actual lat/lng fields from your JSON
          const lat = school.latitude || school.lat; // adjust
          const lng = school.longitude || school.lng;
          if (!lat || !lng) return null;
          return (
            <Marker
              key={index}
              coordinate={{ latitude: parseFloat(lat), longitude: parseFloat(lng) }}
              title={school.school_name}
              description={school.district}
              onPress={() => {}}
            />
          );
        })}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
});