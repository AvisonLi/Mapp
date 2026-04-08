import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { getSchools } from '../services/SSchoolService';
import translations from '../utils/i18n';
import { LanguageContext } from '../utils/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function HomeScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [schools, setSchools] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [favourites, setFavourites] = useState([]);
  const [category, setCategory] = useState('all');

  useEffect(() => {
    const loadSchools = async () => {
      try {
        const data = await getSchools();
        setSchools(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load schools:", error);
      }
    };

    const loadFavourites = async () => {
      try {
        const stored = await AsyncStorage.getItem('favourites');
        if (stored) setFavourites(JSON.parse(stored));
      } catch (error) {
        console.error("Error loading favourites:", error);
      }
    };

    loadSchools();
    loadFavourites();
  }, []);

  const handleSortChange = (criteria) => {
    setSortBy(criteria);
    let sorted = [...schools];
    if (criteria === 'name') {
      sorted.sort((a, b) => (a["ENGLISH NAME"] || "").localeCompare(b["ENGLISH NAME"] || ""));
    } else if (criteria === 'district') {
      sorted.sort((a, b) => (a["DISTRICT"] || "").localeCompare(b["DISTRICT"] || ""));
    }
    setSchools(sorted);
  };

  const toggleFavourite = async (school) => {
    let updated;
    if (favourites.find(fav => fav["SCHOOL NO."] === school["SCHOOL NO."])) {
      updated = favourites.filter(fav => fav["SCHOOL NO."] !== school["SCHOOL NO."]);
    } else {
      updated = [...favourites, school];
    }
    setFavourites(updated);

    try {
      await AsyncStorage.setItem('favourites', JSON.stringify(updated));
    } catch (error) {
      console.error("Error saving favourites:", error);
    }
  };

  const filteredSchools = schools.filter((school) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      !searchQuery ||
      (school["ENGLISH NAME"] || "").toLowerCase().includes(query) ||
      (school["中文名稱"] || "").includes(searchQuery) ||
      (school["DISTRICT"] || "").toLowerCase().includes(query) ||
      (school["分區"] || "").includes(searchQuery);

    const matchesCategory =
      category === 'all' ||
      (category === 'primary' && school["SCHOOL LEVEL"] === "PRIMARY") ||
      (category === 'secondary' && school["SCHOOL LEVEL"] === "SECONDARY") ||
      (category === 'kindergarten' && school["SCHOOL LEVEL"] === "KINDERGARTEN");

    return matchesSearch && matchesCategory;
  });

  const renderItem = ({ item }) => {
    const isFav = favourites.find(fav => fav["SCHOOL NO."] === item["SCHOOL NO."]);
    const isChinese = language === 'zh-hant' || language === 'zh-hans';

    return (
      <View style={styles.card}>
        <TouchableOpacity
          onPress={() => navigation.navigate('Details', { school: item })}
        >
          <Text style={styles.schoolName}>
            {language === 'en'
              ? `Name: ${item["ENGLISH NAME"] || "N/A"}`
              : `名稱: ${item["中文名稱"] || "N/A"}`}
          </Text>

          <Text style={styles.schoolInfo}>
            {language === 'en'
              ? `District: ${item["DISTRICT"] || "N/A"}`
              : `分區: ${item["分區"] || "N/A"}`}
          </Text>

          <Text style={styles.schoolInfo}>
            {language === 'en'
              ? `Address: ${item["ENGLISH ADDRESS"]}`
              : `地址: ${item["中文地址"]}`}
          </Text>
          <Text style={styles.schoolInfo}>
            {language === 'en'
              ? `Telephone: ${item["TELEPHONE"] || "N/A"}`
              : `電話: ${item["電話"] || item["TELEPHONE"] || "N/A"}`}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => toggleFavourite(item)}>
          <Text style={isFav ? styles.removeFav : styles.addFav}>
            {isFav ? translations[language].removed : translations[language].added}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchBar}
        placeholder={
          language === 'en'
            ? "Search by name or district"
            : "按名稱或地區搜尋"
        }
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      <View style={styles.pickerContainer}>
        <Picker
          selectedValue={category}
          onValueChange={(value) => setCategory(value)}
          style={styles.picker}
          dropdownIconColor="#000"
        >
          <Picker.Item label={language === 'en' ? "All" : "全部"} value="all" />
          <Picker.Item label={language === 'en' ? "Kindergarten" : "幼稚園"} value="kindergarten" />
          <Picker.Item label={language === 'en' ? "Primary" : "小學"} value="primary" />
          <Picker.Item label={language === 'en' ? "Secondary" : "中學"} value="secondary" />
        </Picker>
      </View>

      <TouchableOpacity
        style={styles.navButton}
        onPress={() => navigation.navigate('Favourites', { favourites })}
      >
        <Text style={styles.navText}>{translations[language].favourites}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navButton}
        onPress={() => navigation.navigate('RecentlyReviewed')}
      >
        <Text style={styles.navText}>{translations[language].recentlyReviewed}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navButton}
        onPress={() => navigation.navigate('Map', { schools })}
      >
        <Text style={styles.navText}>{translations[language].mapTitle}</Text>
      </TouchableOpacity>

      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segmentButton, sortBy === 'name' && styles.segmentActive]}
          onPress={() => handleSortChange('name')}
        >
          <Text style={styles.segmentText}>{translations[language].name}</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segmentButton, sortBy === 'district' && styles.segmentActive]}
          onPress={() => handleSortChange('district')}
        >
          <Text style={styles.segmentText}>{translations[language].district}</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={filteredSchools}
        keyExtractor={(item, index) => item["SCHOOL NO."]?.toString() || index.toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  searchBar: {
    height: 40,
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 6,
    paddingHorizontal: 10,
    marginVertical: 10,
    backgroundColor: '#fff',
    color: '#000',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginVertical: 10,
    backgroundColor: '#fff',
  },
  picker: {
    height: 55,
    fontSize: 14,
    width: '100%',
    color: '#000',
  },
  navButton: {
    padding: 10,
    backgroundColor: '#2196F3',
    marginVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
    width: '100%',
  },
  navText: { color: '#fff', fontSize: 16, flexShrink: 1, textAlign: 'center' },
  segmentRow: { flexDirection: 'row', marginBottom: 10 },
  segmentButton: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' },
  segmentActive: { backgroundColor: '#2196F3' },
  segmentText: { color: '#000', fontSize: 14 },
  card: { backgroundColor: '#fff', padding: 12, marginBottom: 10, borderRadius: 6, elevation: 2 },
  schoolName: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  schoolInfo: { fontSize: 14, color: '#555' },
  addFav: { color: 'green', marginTop: 6 },
  removeFav: { color: 'red', marginTop: 6 },
});