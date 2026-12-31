import React, { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const BLOBS = [
  'M0 0h120c10 40-20 55-55 60S30 110 0 118z',
  'M390 60c-45 8-80 40-72 80s52 32 50 80 10 62 22 66z',
  'M150 40c40-28 100-10 96 30s-60 34-82 62-62 16-52-22 8-52 38-70z',
  'M0 250c48 10 40 58 70 84s40 80-8 92-62-8-62-8z',
  'M390 520c-50-6-44 44-84 62s-30 76 14 72 70 20 70 20z',
  'M0 700c40-12 52 30 92 46s44 70 30 98H0z',
];

export default function IreneBackground({ children }: { children?: ReactNode }) {
  return (
    <View style={styles.screen}>
      <Svg
        style={StyleSheet.absoluteFill}
        width="100%"
        height="100%"
        viewBox="0 0 390 844"
        preserveAspectRatio="xMidYMin slice"
        pointerEvents="none"
      >
        {BLOBS.map((d) => (
          <Path key={d} d={d} fill="#DCCFFC" />
        ))}
      </Svg>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#E6DDFE' },
});