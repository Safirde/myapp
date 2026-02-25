import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import HomeScreen from './screens/HomeScreen';
import MainScreen from './screens/MainScreen';
import VocabularyCategoriesScreen from './screens/VocabularyCategoriesScreen';
import ThaiConsonantsScreen from './Thai/ThaiConsonantsScreen';
import ThaiConsonantDetailScreen from './Thai/ThaiConsonantDetailScreen';
import ThaiConsonantQuizScreen from './Thai/ThaiConsonantQuizScreen';
import EnglishConsonantsScreen from './English/EnglishConsonantsScreen';
import EnglishConsonantDetailScreen from './English/EnglishConsonantDetailScreen';
import ArabicConsonantsScreen from './Arabic/ArabicConsonantsScreen';
import ArabicConsonantDetailScreen from './Arabic/ArabicConsonantDetailScreen';
import FamilyConsonantsScreen from './Family/FamilyConsonantsScreen';
import FamilyConsonantDetailScreen from './Family/FamilyConsonantDetailScreen';
import VerbConsonantsScreen from './Verb/VerbConsonantsScreen';
import VerbConsonantDetailScreen from './Verb/VerbConsonantDetailScreen';
import PlaceConsonantsScreen from './Place/PlaceConsonantsScreen';
import PlaceConsonantDetailScreen from './Place/PlaceConsonantDetailScreen';
import ObjectConsonantsScreen from './Object/ObjectConsonantsScreen';
import ObjectConsonantDetailScreen from './Object/ObjectConsonantDetailScreen';
import AnimalConsonantsScreen from './Animal/AnimalConsonantsScreen';
import AnimalConsonantDetailScreen from './Animal/AnimalConsonantDetailScreen';
import RegisterScreen from './screens/RegisterScreen';
import LoginScreen from './screens/LoginScreen';
import ThemeDisplayScreen from './screens/ThemeDisplayScreen';
import NotificationSettingsScreen from './screens/NotificationSettingsScreen';
import AppUpdateSettingsScreen from './screens/AppUpdateSettingsScreen';
import AdminUserManagementScreen from './screens/AdminUserManagementScreen';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          cardStyle: { backgroundColor: '#fff' },
        }}
        initialRouteName="Home"
      >
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Main" component={MainScreen} />
        <Stack.Screen name="VocabularyCategories" component={VocabularyCategoriesScreen} />
        <Stack.Screen name="ThaiConsonants" component={ThaiConsonantsScreen} />
        <Stack.Screen name="ThaiConsonantDetail" component={ThaiConsonantDetailScreen} />
        <Stack.Screen name="ThaiConsonantQuiz" component={ThaiConsonantQuizScreen} />
        <Stack.Screen name="EnglishConsonants" component={EnglishConsonantsScreen} />
        <Stack.Screen name="EnglishConsonantDetail" component={EnglishConsonantDetailScreen} />
        <Stack.Screen name="ArabicConsonants" component={ArabicConsonantsScreen} />
        <Stack.Screen name="ArabicConsonantDetail" component={ArabicConsonantDetailScreen} />
        <Stack.Screen name="FamilyConsonants" component={FamilyConsonantsScreen} />
        <Stack.Screen name="FamilyConsonantDetail" component={FamilyConsonantDetailScreen} />
        <Stack.Screen name="VerbConsonants" component={VerbConsonantsScreen} />
        <Stack.Screen name="VerbConsonantDetail" component={VerbConsonantDetailScreen} />
        <Stack.Screen name="PlaceConsonants" component={PlaceConsonantsScreen} />
        <Stack.Screen name="PlaceConsonantDetail" component={PlaceConsonantDetailScreen} />
        <Stack.Screen name="ObjectConsonants" component={ObjectConsonantsScreen} />
        <Stack.Screen name="ObjectConsonantDetail" component={ObjectConsonantDetailScreen} />
        <Stack.Screen name="AnimalConsonants" component={AnimalConsonantsScreen} />
        <Stack.Screen name="AnimalConsonantDetail" component={AnimalConsonantDetailScreen} />
        <Stack.Screen name="ThemeDisplay" component={ThemeDisplayScreen} />
        <Stack.Screen name="NotificationSettings" component={NotificationSettingsScreen} />
        <Stack.Screen name="AppUpdateSettings" component={AppUpdateSettingsScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="AdminUserManagement" component={AdminUserManagementScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
