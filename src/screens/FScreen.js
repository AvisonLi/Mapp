import React, { useState, useFocusEffect } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function FavouritesScreen({ navigation }) {
  const [favourites, setFavourites] = useState([]);

  useFocusEffect(
    React.useCallback(() => {
      loadFavourites();
    }, [])
  );

  const loadFavourites = async () => {
    const favs = await AsyncStorage.getItem('favourites');
    if (favs) {
      setFavourites(JSON.parse(favs));
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Details', { school: item })}
    >
      <Text style={styles.name}>{item.school_name}</Text>
      <Text>{item.district}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {favourites.length === 0 ? (
        <Text style={styles.empty}>No favourites yet</Text>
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
  container: { flex: 1, padding: 16 },
  item: { padding: 12, borderBottomWidth: 1, borderColor: '#ccc' },
  name: { fontSize: 16, fontWeight: 'bold' },
  empty: { textAlign: 'center', marginTop: 50, fontSize: 16, color: '#666' },
});