import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

export default function FavouritesScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [favourites, setFavourites] = useState([]);

  useEffect(() => {
    const loadFavourites = async () => {
      try {
        const stored = await AsyncStorage.getItem('favourites');
        if (stored) setFavourites(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading favourites:", error);
      }
    };
    loadFavourites();
  }, []);

  const removeFavourite = async (schoolNo) => {
    const updated = favourites.filter(fav => fav["SCHOOL NO."] !== schoolNo);
    setFavourites(updated);
    try {
      await AsyncStorage.setItem('favourites', JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving favourites:", error);
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() => navigation.navigate('Details', { school: item })}
      >
        <Text style={styles.schoolName}>
          {language === 'en' ? item["ENGLISH NAME"] : item["中文名稱"]}
        </Text>
        <Text style={styles.schoolInfo}>{translations[language].district}: {item["DISTRICT"]}</Text>
        <Text style={styles.schoolInfo}>{translations[language].address}: {item["ENGLISH ADDRESS"]}</Text>
        <Text style={styles.schoolInfo}>{translations[language].telephone}: {item["TELEPHONE"]}</Text>
      </TouchableOpacity>

      {/* Unfavourite button */}
      <TouchableOpacity onPress={() => removeFavourite(item["SCHOOL NO."])}>
        <Text style={styles.unfav}>✕ {translations[language].removeFav}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {favourites.length === 0 ? (
        <Text style={styles.empty}>{translations[language].noFavs}</Text>
      ) : (
        <FlatList
          data={favourites}
          keyExtractor={(item, index) => item["SCHOOL NO."]?.toString() || index.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  empty: { textAlign: 'center', marginTop: 20, fontSize: 16 },
  card: { backgroundColor: '#fff', padding: 12, marginBottom: 10, borderRadius: 6, elevation: 2 },
  schoolName: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  schoolInfo: { fontSize: 14, color: '#555' },
  unfav: { color: 'red', marginTop: 6, fontSize: 14 },
});

