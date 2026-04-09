import React, { useContext, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import MapView, { Marker } from 'react-native-maps';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';
import { Linking } from 'react-native';

export default function DetailsScreen({ route }) {
  const { language } = useContext(LanguageContext);
  const { school } = route.params;

  const lat = parseFloat(school["LATITUDE"]) || 22.3964;
  const lng = parseFloat(school["LONGITUDE"]) || 114.1095;

  // Track when user views this school
  useEffect(() => {
    const addToRecentlyReviewed = async () => {
      try {
        const stored = await AsyncStorage.getItem('recentlyReviewed');
        let recentlyReviewed = stored ? JSON.parse(stored) : [];

        // Remove existing entry for this school (if any)
        recentlyReviewed = recentlyReviewed.filter(
          item => item.school["SCHOOL NO."] !== school["SCHOOL NO."]
        );

        // Add school to the beginning with timestamp
        recentlyReviewed.unshift({
          school: school,
          timestamp: Date.now(),
        });

        // Keep only the most recent 20 schools
        if (recentlyReviewed.length > 20) {
          recentlyReviewed = recentlyReviewed.slice(0, 20);
        }

        await AsyncStorage.setItem('recentlyReviewed', JSON.stringify(recentlyReviewed));
      } catch (error) {
        console.error("Error saving to recently reviewed:", error);
      }
    };

    addToRecentlyReviewed();
  }, [school]);

  // Pick fields based on language
  const name = language === 'en' ? school["ENGLISH NAME"] : school["中文名稱"];
  const category = language === 'en' ? school["ENGLISH CATEGORY"] : school["中文類別"];
  const address = language === 'en' ? school["ENGLISH ADDRESS"] : school["中文地址"];
  const district = language === 'en' ? school["DISTRICT"] : school["分區"];
  const finance = language === 'en' ? school["FINANCE TYPE"] : school["資助種類"];
  const level = language === 'en' ? school["SCHOOL LEVEL"] : school["學校類型"];
  const gender = language === 'en' ? school["STUDENTS GENDER"] : school["就讀學生性別"];
  const session = language === 'en' ? school["SESSION"] : school["學校授課時間"];
  const religion = language === 'en' ? school["RELIGION"] : school["宗教"];

  return (
    <ScrollView style={styles.container}>
      {/* School name */}
      <Text style={styles.name}>{name}</Text>

      {/* Mini Map */}
      <View style={styles.mapContainer}>
        <MapView
          style={styles.map}
          initialRegion={{
            latitude: lat,
            longitude: lng,
            latitudeDelta: 0.005,
            longitudeDelta: 0.005,
          }}
          scrollEnabled={false}
          zoomEnabled={false}
          pitchEnabled={false}
          rotateEnabled={false}
        >
          <Marker
            coordinate={{ latitude: lat, longitude: lng }}
            title={name}
            description={address}
          />
        </MapView>
      </View>

      {/* Category */}
      <Text style={styles.info}>{translations[language].name}: {category}</Text>

      {/* Address */}
      <Text style={styles.info}>{translations[language].address}: {address}</Text>

      {/* District */}
      <Text style={styles.info}>{translations[language].district}: {district}</Text>

      {/* Contact */}
      <Text style={styles.info}>{translations[language].telephone}: {school["TELEPHONE"]}</Text>
      <Text style={styles.info}>Fax: {school["FAX NUMBER"]}</Text>
      <Text
  style={[styles.info, styles.link]}
  onPress={() => {
    if (school["WEBSITE"]) {
      Linking.openURL(school["WEBSITE"]);
    }
  }}
>
  Website: {school["WEBSITE"]}
</Text>
      {/* Other details */}
      <Text style={styles.info}>Finance Type: {finance}</Text>
      <Text style={styles.info}>School Level: {level}</Text>
      <Text style={styles.info}>Students Gender: {gender}</Text>
      <Text style={styles.info}>Session: {session}</Text>
      <Text style={styles.info}>Religion: {religion}</Text>

    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#fff' },
  name: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
    mapContainer: {
    height: 200,
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 16,
  },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  info: { fontSize: 14, marginBottom: 6 },
});
