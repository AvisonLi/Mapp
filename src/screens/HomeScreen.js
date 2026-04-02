import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Button,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { getSchools } from '../services/schoolService';
import Icon from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function HomeScreen({ navigation }) {
  const [allSchools, setAllSchools] = useState([]);
  const [filteredSchools, setFilteredSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchText, setSearchText] = useState('');
  const [districtFilter, setDistrictFilter] = useState('');
  const [sortBy, setSortBy] = useState('name'); // 'name' or 'district'

  // Fetch data on mount
  useEffect(() => {
    loadSchools();
  }, []);

  const loadSchools = async () => {
    setLoading(true);
    try {
      const data = await getSchools();
      setAllSchools(data);
      applyFilters(data, searchText, districtFilter, sortBy);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = (schools, text, district, sort) => {
    let result = [...schools];

    // Text search (school name)
    if (text) {
      result = result.filter(school =>
        school.school_name?.toLowerCase().includes(text.toLowerCase())
      );
    }

    // District filter (you need to extract district from address or separate field)
    // Assuming school object has 'district' property. If not, derive from address.
    // For demo, we'll use a placeholder – adjust based on actual JSON.
    if (district) {
      result = result.filter(school => school.district === district);
    }

    // Sorting
    if (sort === 'name') {
      result.sort((a, b) => (a.school_name || '').localeCompare(b.school_name || ''));
    } else if (sort === 'district') {
      result.sort((a, b) => (a.district || '').localeCompare(b.district || ''));
    }

    setFilteredSchools(result);
  };

  const handleSearch = (text) => {
    setSearchText(text);
    applyFilters(allSchools, text, districtFilter, sortBy);
  };

  const handleDistrictChange = (district) => {
    setDistrictFilter(district);
    applyFilters(allSchools, searchText, district, sortBy);
  };

  const handleSortChange = (sort) => {
    setSortBy(sort);
    applyFilters(allSchools, searchText, districtFilter, sort);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.item}
      onPress={() => navigation.navigate('Details', { school: item })}
    >
      <Text style={styles.schoolName}>{item.school_name}</Text>
      <Text style={styles.district}>{item.district}</Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Extract unique districts for filter buttons (optional)
  const districts = [...new Set(allSchools.map(s => s.district).filter(Boolean))];

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.searchInput}
        placeholder="Search by school name"
        value={searchText}
        onChangeText={handleSearch}
      />
      <View style={styles.filterRow}>
        <Text>District:</Text>
        <View style={styles.filterButtons}>
          <Button title="All" onPress={() => handleDistrictChange('')} />
          {districts.slice(0, 3).map(d => (
            <Button key={d} title={d} onPress={() => handleDistrictChange(d)} />
          ))}
        </View>
      </View>
      <View style={styles.sortRow}>
        <Text>Sort by:</Text>
        <Button title="Name" onPress={() => handleSortChange('name')} />
        <Button title="District" onPress={() => handleSortChange('district')} />
      </View>
      <FlatList
        data={filteredSchools}
        keyExtractor={(item, index) => index.toString()}
        renderItem={renderItem}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Map', { schools: filteredSchools })}
      >
        <Icon name="map" size={30} color="white" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  searchInput: { borderWidth: 1, borderColor: '#ccc', padding: 8, marginBottom: 10, borderRadius: 5 },
  filterRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  filterButtons: { flexDirection: 'row', marginLeft: 10 },
  sortRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  item: { padding: 12, borderBottomWidth: 1, borderColor: '#eee' },
  schoolName: { fontSize: 16, fontWeight: 'bold' },
  district: { fontSize: 12, color: '#666' },
  fab: { position: 'absolute', bottom: 20, right: 20, backgroundColor: '#2196F3', width: 56, height: 56, borderRadius: 28, justifyContent: 'center', alignItems: 'center', elevation: 5 },
});