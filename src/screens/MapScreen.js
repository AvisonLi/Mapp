import React, { useContext } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import MapViewDirections from 'react-native-maps-directions';
import * as Location from 'expo-location';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDxFfFC6vBzAwCAbAA8cQ8ay2O-3hPRL1w';

export default function MapScreen({ route }) {
  const { language } = useContext(LanguageContext);
  const { schools } = route.params;
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          language === 'zh' ? '權限不足' : 'Permission Denied',
          language === 'zh' ? '無法取得位置權限' : 'Location permission denied'
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setUserLocation({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });
    })();
  }, []);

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
