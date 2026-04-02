import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const API_URL = 'https://www.edb.gov.hk/attachment/en/student-parents/sch-info/sch-search/sch-location-info/SCH_LOC_EDB.json';

// Cache key
const CACHE_KEY = '@school_data';

// Fetch schools (always returns data, from cache if offline)
export const getSchools = async (forceRefresh = false) => {
  try {
    // If we have cached data and not forcing refresh, return it
    if (!forceRefresh) {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    }

    // Otherwise fetch from network
    const response = await axios.get(API_URL);
    const schools = response.data; // adjust if API returns nested structure (check actual JSON)
    // Save to cache
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(schools));
    return schools;
  } catch (error) {
    // If network fails, try to return cached data anyway
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    if (cached) return JSON.parse(cached);
    throw new Error('No data and offline');
  }
};