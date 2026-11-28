import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../theme/styles';

interface ColorSwatchProps {
  label: string;
  color: string;
  selected?: boolean;
  onPress: () => void;
}

export const ColorSwatch: React.FC<ColorSwatchProps> = ({
  label,
  color,
  selected,
  onPress,
}) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[styles.container, selected && styles.containerSelected]}
    >
      <View style={[styles.circle, { backgroundColor: color }]} />
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.hex}>{color}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    padding: 10,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.surface,
    minWidth: 78,
  },
  containerSelected: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
  },
  circle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 2,
    borderColor: 'rgba(0,0,0,0.1)',
    marginBottom: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.text,
  },
  hex: {
    fontSize: 10,
    color: COLORS.textMuted,
    marginTop: 2,
  },
});
