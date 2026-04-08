import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Picker } from '@react-native-picker/picker';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';
import FavouritesScreen from '../screens/FScreen';
import RecentlyReviewedScreen from '../screens/RecentlyViewedScreen';  // ← Fixed import path
import MapScreen from '../screens/MapScreen';
import translations from '../utils/i18n';
import { LanguageContext } from '../utils/LanguageContext';
import { View, StyleSheet } from 'react-native';

const Stack = createStackNavigator();

export default function AppNavigator() {
  const [language, setLanguage] = React.useState('en');

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Home"
          screenOptions={{
            headerRight: () => (
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={language}
                  onValueChange={(value) => setLanguage(value)}
                  style={styles.picker}
                  dropdownIconColor="#000"
                >
                  <Picker.Item label="English" value="en" />
                  <Picker.Item label="中文 (繁體)" value="zh-hant" />
                  <Picker.Item label="中文 (简体)" value="zh-hans" />
                </Picker>
              </View>
            ),
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: '' }} />
          <Stack.Screen 
            name="Details" 
            component={DetailsScreen} 
            options={{ title: translations[language].detailsTitle }} 
          />
          <Stack.Screen 
            name="Favourites" 
            component={FavouritesScreen} 
            options={{ title: translations[language].favourites }} 
          />
          <Stack.Screen 
            name="RecentlyReviewed" 
            component={RecentlyReviewedScreen} 
            options={{ title: translations[language].recentlyReviewed }} 
          />
          <Stack.Screen 
            name="Map" 
            component={MapScreen} 
            options={{ title: translations[language].mapTitle }} 
          />
        </Stack.Navigator>
      </NavigationContainer>
    </LanguageContext.Provider>
  );
}

const styles = StyleSheet.create({
  pickerContainer: {
    width: 150,
    marginRight: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    backgroundColor: '#fff',
  },
  picker: {
    height: 55,
    fontSize: 14,
    width: '100%',
    color: '#000',
  },
});