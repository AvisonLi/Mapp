import React, { useContext, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';

export default function FavouritesScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [favourites, setFavourites] = useState([]); // replace with persisted storage if needed

  const removeFavourite = (school) => {
    setFavourites(favourites.filter(fav => fav.school_name !== school.school_name));
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Details', { school: item })}
    >
      <Text style={styles.schoolName}>{item.school_name}</Text>
      <Text style={styles.schoolInfo}>{translations[language].district}: {item.district}</Text>
      <TouchableOpacity onPress={() => removeFavourite(item)}>
        <Text style={styles.remove}>{translations[language].removed}</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {favourites.length === 0 ? (
        <Text style={styles.empty}>{translations[language].noFavs}</Text>
      ) : (
        <FlatList
          data={favourites}
          keyExtractor={(item, index) => index.toString()}
          renderItem={renderItem}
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
  remove: { color: 'red', marginTop: 8 },
});

