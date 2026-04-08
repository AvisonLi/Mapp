import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { LanguageContext } from '../utils/LanguageContext';
import translations from '../utils/i18n';
import { useFocusEffect } from '@react-navigation/native';

export default function RecentlyReviewedScreen({ navigation }) {
  const { language } = useContext(LanguageContext);
  const [recentlyReviewed, setRecentlyReviewed] = useState([]);

  // Reload data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      loadRecentlyReviewed();
    }, [])
  );

  const loadRecentlyReviewed = async () => {
    try {
      const stored = await AsyncStorage.getItem('recentlyReviewed');
      if (stored) {
        const parsed = JSON.parse(stored);
        // Sort by timestamp, most recent first
        const sorted = parsed.sort((a, b) => b.timestamp - a.timestamp);
        setRecentlyReviewed(sorted);
      }
    } catch (error) {
      console.error("Error loading recently reviewed:", error);
    }
  };

  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem('recentlyReviewed');
      setRecentlyReviewed([]);
    } catch (error) {
      console.error("Error clearing history:", error);
    }
  };

  const removeItem = async (schoolNo) => {
    const updated = recentlyReviewed.filter(item => item.school["SCHOOL NO."] !== schoolNo);
    setRecentlyReviewed(updated);
    try {
      await AsyncStorage.setItem('recentlyReviewed', JSON.stringify(updated));
    } catch (error) {
      console.error("Error removing item:", error);
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) {
      return language === 'en' ? 'Just now' : language === 'zh-hant' ? '剛剛' : '刚刚';
    } else if (diffMins < 60) {
      return language === 'en' 
        ? `${diffMins} min${diffMins > 1 ? 's' : ''} ago` 
        : `${diffMins}${language === 'zh-hant' ? '分鐘前' : '分钟前'}`;
    } else if (diffHours < 24) {
      return language === 'en' 
        ? `${diffHours} hour${diffHours > 1 ? 's' : ''} ago` 
        : `${diffHours}${language === 'zh-hant' ? '小時前' : '小时前'}`;
    } else if (diffDays < 7) {
      return language === 'en' 
        ? `${diffDays} day${diffDays > 1 ? 's' : ''} ago` 
        : `${diffDays}${language === 'zh-hant' ? '天前' : '天前'}`;
    } else {
      return date.toLocaleDateString(language === 'en' ? 'en-US' : language === 'zh-hant' ? 'zh-TW' : 'zh-CN');
    }
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity
        onPress={() => navigation.navigate('Details', { school: item.school })}
      >
        <Text style={styles.schoolName}>
          {language === 'en' ? item.school["ENGLISH NAME"] : item.school["中文名稱"]}
        </Text>
        <Text style={styles.schoolInfo}>
          {translations[language].district}: {language === 'en' ? item.school["DISTRICT"] : item.school["分區"]}
        </Text>
        <Text style={styles.schoolInfo}>
          {translations[language].address}: {language === 'en' ? item.school["ENGLISH ADDRESS"] : item.school["中文地址"]}
        </Text>
        <Text style={styles.timestamp}>
          {translations[language].viewed}: {formatTimestamp(item.timestamp)}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => removeItem(item.school["SCHOOL NO."])}>
        <Text style={styles.remove}>✕ {translations[language].removeItem}</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      {recentlyReviewed.length === 0 ? (
        <Text style={styles.empty}>{translations[language].noRecentlyReviewed}</Text>
      ) : (
        <>
          <TouchableOpacity style={styles.clearButton} onPress={clearHistory}>
            <Text style={styles.clearButtonText}>{translations[language].clearHistory}</Text>
          </TouchableOpacity>
          <FlatList
            data={recentlyReviewed}
            keyExtractor={(item, index) => item.school["SCHOOL NO."]?.toString() || index.toString()}
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f9f9f9' },
  empty: { textAlign: 'center', marginTop: 20, fontSize: 16 },
  clearButton: {
    backgroundColor: '#ff6b6b',
    padding: 10,
    borderRadius: 6,
    alignItems: 'center',
    marginBottom: 10,
  },
  clearButtonText: { color: '#fff', fontSize: 14, fontWeight: 'bold' },
  card: { backgroundColor: '#fff', padding: 12, marginBottom: 10, borderRadius: 6, elevation: 2 },
  schoolName: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  schoolInfo: { fontSize: 14, color: '#555' },
  timestamp: { fontSize: 12, color: '#999', marginTop: 4, fontStyle: 'italic' },
  remove: { color: 'red', marginTop: 6, fontSize: 14 },
});