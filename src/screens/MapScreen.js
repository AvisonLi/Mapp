import React, { useContext, useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, PermissionsAndroid, Platform } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import Geolocation from '@react-native-community/geolocation';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

const GOOGLE_MAPS_API_KEY = 'AIzaSyDxFfFC6vBzAwCAbAA8cQ8ay2O-3hPRL1w';

export default function MapScreen({ route }) {
  const { language } = useContext(LanguageContext);
  const { schools } = route.params;
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    const getLocation = async () => {
      // Android 需要手動請求權限
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            language === 'zh' ? '權限不足' : 'Permission Denied',
            language === 'zh' ? '無法取得位置權限' : 'Location permission denied'
          );
          return;
        }
      }

      Geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.log('Location error:', error);
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 10000 }
      );
    };

    getLocation();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{translations[language].mapTitle}</Text>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 22.3964,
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

        {userLocation && (
          <Marker
            coordinate={userLocation}
            title={language === 'zh' ? '你的位置' : 'Your Location'}
            pinColor="blue"
          />
        )}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  title: { fontSize: 18, fontWeight: 'bold', textAlign: 'center', marginVertical: 10 },
  map: { flex: 1 },
});
