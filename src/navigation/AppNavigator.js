import * as React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from '../screens/HomeScreen';
import DetailsScreen from '../screens/DetailsScreen';
import FavouritesScreen from '../screens/FScreen';
import MapScreen from '../screens/MapScreen';
import AsyncStorage from '@react-native-async-storage/async-storage';


const Stack = createStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Home">
        <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Schools' }} />
        <Stack.Screen name="Details" component={DetailsScreen} options={{ title: 'School Details' }} />
        <Stack.Screen name="Favourites" component={FavouritesScreen} options={{ title: 'Favourites' }} />
        <Stack.Screen name="Map" component={MapScreen} options={{ title: 'Map View' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}