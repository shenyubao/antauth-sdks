import React from 'react';
import {SafeAreaView} from 'react-native';
import {AuthView} from '@antauth/react-native';
import configuration from './auth.config.json';
export default function App() { return <SafeAreaView style={{flex: 1, padding: 24}}><AuthView configuration={configuration} /></SafeAreaView>; }
