import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Picker } from '@react-native-picker/picker';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';
import FavouritesScreen from '../screens/FScreen';
import MapScreen from '../screens/MapScreen';
import translations from '../utils/i18n';
import { LanguageContext } from '../utils/LanguageContext';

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
              <Picker
                selectedValue={language}
                style={{ height: 40, width: 150 }}
                onValueChange={(value) => setLanguage(value)}
              >
                <Picker.Item label="English" value="en" />
                <Picker.Item label="中文 (繁體)" value="zh" />
                <Picker.Item label="中文 (简体)" value="zhHans" />
              </Picker>
            ),
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} options={{ title: '' }} />
          <Stack.Screen name="Details" component={DetailsScreen} options={{ title: translations[language].name }} />
          <Stack.Screen name="Favourites" component={FavouritesScreen} options={{ title: translations[language].favourites }} />
          <Stack.Screen name="Map" component={MapScreen} options={{ title: translations[language].mapTitle }} />
        </Stack.Navigator>
      </NavigationContainer>
    </LanguageContext.Provider>
  );
}

