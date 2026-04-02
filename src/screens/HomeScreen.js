import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { getSchools } from '../services/SSchoolService';
import translations from '../utils/i18n';
import { LanguageContext } from '../utils/LanguageContext';

export default function HomeScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [schools, setSchools] = useState([]);
  const [sortBy, setSortBy] = useState('name');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const loadSchools = async () => {
      try {
        const data = await getSchools();
        console.log('Loaded schools:', data); // debug
        setSchools(data);
      } catch (error) {
        console.error('Failed to load schools:', error);
      }
    };
    loadSchools();
  }, []);

  const handleSortChange = (criteria) => {
    setSortBy(criteria);
    let sorted = [...schools];
    if (criteria === 'name') {
      sorted.sort((a, b) => (a.school_name || '').localeCompare(b.school_name || ''));
    } else if (criteria === 'district') {
      sorted.sort((a, b) => (a.district || '').localeCompare(b.district || ''));
    }
    setSchools(sorted);
  };

  const filteredSchools = schools.filter((school) => {
    const name = (school.school_name || '').toLowerCase();
    const district = (school.district || '').toLowerCase();
    const query = searchQuery.toLowerCase();
    return name.includes(query) || district.includes(query);
  });

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('Details', { school: item })}
    >
      <Text style={styles.schoolName}>{item.school_name}</Text>
      <Text style={styles.schoolInfo}>{translations[language].district}: {item.district}</Text>
      <Text style={styles.schoolInfo}>{translations[language].address}: {item.address}</Text>
      <Text style={styles.schoolInfo}>{translations[language].telephone}: {item.telephone}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Search bar */}
      <TextInput
        style={styles.searchBar}
        placeholder="Search by name or district"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />

      {/* Jump buttons */}
      <TouchableOpacity
        style={styles.navButton}
        onPress={() => navigation.navigate('Favourites')}
      >
        <Text style={styles.navText}>{translations[language].favourites}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.navButton}
        onPress={() => navigation.navigate('Map', { schools })}
      >
        <Text style={styles.navText}>{translations[language].mapTitle}</Text>
      </TouchableOpacity>

      {/* Sorting segmented control */}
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

      {/* Filtered school list */}
      <FlatList
        data={filteredSchools}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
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
  },
  navButton: {
    padding: 10,
    backgroundColor: '#2196F3',
    marginVertical: 5,
    borderRadius: 6,
    alignItems: 'center',
    width: '100%'
  },
  navText: {
    color: '#fff',
    fontSize: 16,
    flexShrink: 1,
    textAlign: 'center'
  }
,
  segmentRow: { flexDirection: 'row', marginBottom: 10 },
  segmentButton: { flex: 1, padding: 10, borderWidth: 1, borderColor: '#ccc', alignItems: 'center' },
  segmentActive: { backgroundColor: '#2196F3' },
  segmentText: { color: '#000', fontSize: 14 },
  card: { backgroundColor: '#fff', padding: 12, marginBottom: 10, borderRadius: 6, elevation: 2 },
  schoolName: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  schoolInfo: { fontSize: 14, color: '#555' },
});

