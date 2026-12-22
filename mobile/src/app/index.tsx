import React, { useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useNetInfo } from '@react-native-community/netinfo';

import MainMenu, { MenuChoice } from '../components/MainMenu';
import GameScreen from '../components/GameScreen';
import OnlineScreen from '../components/OnlineScreen';
import LoadingAnimation from '../components/LoadingAnimation';
import OfflineScreen from '../components/OfflineScreen';

type Screen = 'menu' | MenuChoice;

// false = offline animation appears only in Online mode (Computer and Multiplayer work offline)
// true  = offline animation blocks the whole app whenever there is no internet
const BLOCK_ALL_WHEN_OFFLINE = false;

export default function Index() {
  const [booting, setBooting] = useState(true);
  const [screen, setScreen] = useState<Screen>('menu');

  const net = useNetInfo();
  const offline = net.isConnected === false || net.isInternetReachable === false;
  const showOffline = !booting && offline && (BLOCK_ALL_WHEN_OFFLINE || screen === 'online');

  // Splash / loading animation at app start
  useEffect(() => {
    const t = setTimeout(() => setBooting(false), 2800);
    return () => clearTimeout(t);
  }, []);

  // Android back button returns to the menu
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (screen !== 'menu') {
        setScreen('menu');
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, [screen]);

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />

      {booting ? (
        <View style={styles.center}>
          <LoadingAnimation size={260} label="Loading" />
        </View>
      ) : screen === 'menu' ? (
        <MainMenu onSelect={setScreen} />
      ) : screen === 'online' ? (
        <OnlineScreen onBack={() => setScreen('menu')} />
      ) : (
        <GameScreen mode={screen} onBack={() => setScreen('menu')} />
      )}

      {showOffline && (
        <View style={StyleSheet.absoluteFill}>
          <OfflineScreen onBack={screen !== 'menu' ? () => setScreen('menu') : undefined} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
