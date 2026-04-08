import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { getSchools } from '../services/SSchoolService';
import translations from '../utils/i18n';
import { LanguageContext } from '../utils/LanguageContext';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FilterScreen from '../screens/FilterScreen';

export default function HomeScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [schools, setSchools] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');
  const [favourites, setFavourites] = useState([]);

  // Filter states
  const [filters, setFilters] = useState({
    category: 'all',
    finance: 'all',
    gender: 'all',
    session: 'all',
    religion: 'all',
  });

  const [showFilter, setShowFilter] = useState(false);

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

  // Apply filters from FilterScreen and close modal
  const applyFilters = (newFilters) => {
    setFilters(newFilters);
    setShowFilter(false);   // This ensures the filter closes after applying
  };

  // Main filtering logic
  const filteredSchools = schools.filter((school) => {
    const query = searchQuery.toLowerCase();

    const matchesSearch =
      !searchQuery ||
      (school["ENGLISH NAME"] || "").toLowerCase().includes(query) ||
      (school["中文名稱"] || "").includes(searchQuery) ||
      (school["DISTRICT"] || "").toLowerCase().includes(query) ||
      (school["分區"] || "").includes(searchQuery);

    // Category (School Level)
    const matchesCategory =
      filters.category === 'all' ||
      (filters.category === 'kindergarten' && school["SCHOOL LEVEL"] === "KINDERGARTEN") ||
      (filters.category === 'primary' && school["SCHOOL LEVEL"] === "PRIMARY") ||
      (filters.category === 'secondary' && school["SCHOOL LEVEL"] === "SECONDARY");

    // Other filters
    const matchesFinance = filters.finance === 'all' || school["FINANCE TYPE"] === filters.finance;
    const matchesGender = filters.gender === 'all' || school["STUDENTS GENDER"] === filters.gender;
    const matchesSession = filters.session === 'all' || school["SESSION"] === filters.session;
    const matchesReligion = filters.religion === 'all' || school["RELIGION"] === filters.religion;

    return matchesSearch && matchesCategory && matchesFinance && 
           matchesGender && matchesSession && matchesReligion;
  });

  const renderItem = ({ item }) => {
    const isFav = favourites.find(fav => fav["SCHOOL NO."] === item["SCHOOL NO."]);
    const isChinese = language === 'zh-hant' || language === 'zh-hans';

    return (
      <View style={styles.card}>
        <TouchableOpacity onPress={() => navigation.navigate('Details', { school: item })}>
          <Text style={styles.schoolName}>
            {isChinese ? item["中文名稱"] || "N/A" : item["ENGLISH NAME"] || "N/A"}
          </Text>
          <Text style={styles.schoolInfo}>
            {translations[language].district}: {item["DISTRICT"] || "N/A"}
          </Text>
          <Text style={styles.schoolInfo}>
            {translations[language].address}: {isChinese ? item["中文地址"] : item["ENGLISH ADDRESS"]}
          </Text>
          <Text style={styles.schoolInfo}>
            {translations[language].telephone}: {item["TELEPHONE"] || "N/A"}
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
      {/* Search Bar */}
      <TextInput
        style={styles.searchBar}
        placeholder={
          language === 'en' ? "Search by name or district" : "按名稱或地區搜尋"
        }
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Filter Button */}
      <TouchableOpacity style={styles.filterButton} onPress={() => setShowFilter(true)}>
        <Text style={styles.filterButtonText}>
          {language === 'en' ? 'Filter' : '篩選'}
        </Text>
        <Text style={styles.filterIcon}>▼</Text>
      </TouchableOpacity>

      {/* Navigation Buttons */}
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

      {/* Sort Buttons */}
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

      {/* Filter Modal */}
      <FilterScreen
        visible={showFilter}
        onClose={() => setShowFilter(false)}
        schools={schools}
        currentFilters={filters}
        onApplyFilters={applyFilters}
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
    marginBottom: 12,
    backgroundColor: '#fff',
    color: '#000',
  },
  filterButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 12,
  },
  filterButtonText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  filterIcon: {
    fontSize: 18,
    color: '#666',
  },
  navButton: {
    padding: 12,
    backgroundColor: '#2196F3',
    marginVertical: 6,
    borderRadius: 8,
    alignItems: 'center',
  },
  navText: { color: '#fff', fontSize: 16 },
  segmentRow: { flexDirection: 'row', marginVertical: 10 },
  segmentButton: { 
    flex: 1, 
    padding: 12, 
    borderWidth: 1, 
    borderColor: '#ccc', 
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  segmentActive: { backgroundColor: '#2196F3' },
  segmentText: { color: '#000', fontSize: 14 },
  card: { 
    backgroundColor: '#fff', 
    padding: 14, 
    marginBottom: 10, 
    borderRadius: 8, 
    elevation: 2 
  },
  schoolName: { fontSize: 16, fontWeight: 'bold', marginBottom: 6 },
  schoolInfo: { fontSize: 14, color: '#555', marginBottom: 4 },
  addFav: { color: 'green', marginTop: 8 },
  removeFav: { color: 'red', marginTop: 8 },
});