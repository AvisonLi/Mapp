import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function DetailsScreen({ route }) {
  const { school } = route.params;
  const [isFavourite, setIsFavourite] = useState(false);

  // Check if school is favourite on mount
  useEffect(() => {
    checkFavourite();
  }, []);

  const checkFavourite = async () => {
    const favs = await AsyncStorage.getItem('favourites');
    if (favs) {
      const favourites = JSON.parse(favs);
      setIsFavourite(favourites.some(f => f.school_name === school.school_name));
    }
  };

  const toggleFavourite = async () => {
    try {
      const favs = await AsyncStorage.getItem('favourites');
      let favourites = favs ? JSON.parse(favs) : [];
      if (isFavourite) {
        favourites = favourites.filter(f => f.school_name !== school.school_name);
        Alert.alert('Removed from favourites');
      } else {
        favourites.push(school);
        Alert.alert('Added to favourites');
      }
      await AsyncStorage.setItem('favourites', JSON.stringify(favourites));
      setIsFavourite(!isFavourite);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{school.school_name}</Text>
        <TouchableOpacity onPress={toggleFavourite}>
          <Icon name={isFavourite ? 'heart' : 'heart-outline'} size={30} color="red" />
        </TouchableOpacity>
      </View>
      <Text style={styles.label}>Address:</Text>
      <Text style={styles.text}>{school.address || 'N/A'}</Text>
      <Text style={styles.label}>District:</Text>
      <Text style={styles.text}>{school.district || 'N/A'}</Text>
      <Text style={styles.label}>Phone:</Text>
      <Text style={styles.text}>{school.telephone || 'N/A'}</Text>
      {/* Multimedia: placeholder image */}
      <Image
        source={{ uri: 'https://via.placeholder.com/300x200?text=School+Image' }}
        style={styles.image}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  name: { fontSize: 24, fontWeight: 'bold', flex: 1, marginRight: 10 },
  label: { fontSize: 18, fontWeight: 'bold', marginTop: 10 },
  text: { fontSize: 16, marginBottom: 5 },
  image: { width: '100%', height: 200, marginTop: 20, resizeMode: 'cover', borderRadius: 10 },
});