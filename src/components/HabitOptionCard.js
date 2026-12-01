import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function HabitOptionCard({ habit, selected, onSelect }) {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={() => onSelect(habit.id)}
      style={[
        styles.chip,
        selected && {
          borderColor: habit.color,
          backgroundColor: `${habit.color}14`,
        },
      ]}
    >
      <View style={[styles.iconWrapper, { backgroundColor: `${habit.color}20` }]}>
        <Ionicons name={habit.icon} size={16} color={habit.color} />
      </View>
      <Text
        style={[styles.label, selected && { color: '#0F172A', fontWeight: '700' }]}
        numberOfLines={1}
      >
        {habit.shortLabel}
      </Text>
      {selected ? (
        <Ionicons name="checkmark-circle" size={16} color={habit.color} />
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#F8FAFC',
  },
  iconWrapper: {
    width: 24,
    height: 24,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 13,
    fontWeight: '500',
    color: '#475569',
  },
});
