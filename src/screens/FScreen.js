import React, { useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

export default function FavouritesScreen({ route, navigation }) {
  const { language } = useContext(LanguageContext);
  const favourites = route.params?.favourites || [];

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Details', { school: item })}
    >
      <Text style={styles.schoolName}>
        {language === 'en' ? item["ENGLISH NAME"] : item["中文名稱"]}
      </Text>
      <Text style={styles.schoolInfo}>{translations[language].district}: {item["DISTRICT"]}</Text>
      <Text style={styles.schoolInfo}>{translations[language].address}: {item["ENGLISH ADDRESS"]}</Text>
      <Text style={styles.schoolInfo}>{translations[language].telephone}: {item["TELEPHONE"]}</Text>
    </TouchableOpacity>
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
});
