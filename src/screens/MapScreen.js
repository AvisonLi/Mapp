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
              latitude: parseFloat(school.LATITUDE) || 22.3964,
              longitude: parseFloat(school.LONGITUDE) || 114.1095,
            }}
            title={language === 'zh' ? school['中文名稱'] : school['ENGLISH NAME']}
            description={language === 'zh' ? school['中文地址'] : school['ENGLISH ADDRESS']}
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
