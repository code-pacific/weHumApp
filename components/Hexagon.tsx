import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import Svg, { Polygon } from 'react-native-svg';
import { Icon } from './Icons';

interface HexagonProps {
  title: string;
  iconName: string;
  isActive: boolean;
  onPress: () => void;
}

export const Hexagon: React.FC<HexagonProps> = ({ title, iconName, isActive, onPress }) => {
  const size = 100;
  const strokeWidth = 1;

  // Flat-topped hexagon points
  const points = `${size * 0.25},${size * 0.05} ${size * 0.75},${size * 0.05} ${size},${size * 0.5} ${size * 0.75},${size * 0.95} ${size * 0.25},${size * 0.95} ${0},${size * 0.5}`;

  return (
    <TouchableOpacity onPress={onPress} style={styles.container} activeOpacity={0.8}>
      <View style={styles.svgWrapper}>
        <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <Polygon
            points={points}
            fill={isActive ? '#000' : '#F5F5F5'}
            stroke={isActive ? '#000' : '#E0E0E0'}
            strokeWidth={strokeWidth}
          />
        </Svg>
      </View>
      <View style={styles.content}>
        <Icon name={iconName} size={24} color={isActive ? '#fff' : '#000'} />
        <Text style={[styles.text, { color: isActive ? '#fff' : '#000' }]}>{title}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 5,
  },
  svgWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  content: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 5,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 5,
  },
});