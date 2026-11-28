import React, { useState } from 'react';
import { View, Text, Switch, TouchableOpacity, StyleSheet, TextInput } from 'react-native';
import { LayoutBlock } from '@angelstore/shared';
import { COLORS } from '../../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface BlockRowProps {
  block: LayoutBlock;
  onToggle: (enabled: boolean) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  onUpdateTitle?: (title: string) => void;
  onEditDetails?: () => void;
}

export const BlockRow: React.FC<BlockRowProps> = ({
  block,
  onToggle,
  onMoveUp,
  onMoveDown,
  canMoveUp,
  canMoveDown,
  onUpdateTitle,
  onEditDetails,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(block.title || '');

  const getBlockIcon = (type: string) => {
    switch (type) {
      case 'hero': return '✨';
      case 'featured_products': return '🎁';
      case 'product_grid': return '📦';
      case 'feature_spotlight': return '💎';
      case 'dark_showcase': return '👑';
      case 'craftsmanship_bento': return '🏛️';
      case 'occasions_banner': return '🎉';
      case 'promo_banner': return '🏷️';
      case 'brand_story': return '📜';
      case 'newsletter': return '💌';
      default: return '🧩';
    }
  };

  const formatBlockName = (type: string) => {
    return type
      .split('_')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  const handleSaveTitle = () => {
    if (onUpdateTitle) {
      onUpdateTitle(editedTitle);
    }
    setIsEditing(false);
  };

  return (
    <View style={[styles.container, !block.enabled && styles.disabledContainer]}>
      <View style={styles.topRow}>
        <View style={styles.reorderControls}>
          <TouchableOpacity
            onPress={onMoveUp}
            disabled={!canMoveUp}
            style={[styles.arrowButton, !canMoveUp && styles.arrowDisabled]}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          >
            <MaterialIcons name="arrow-drop-up" size={18} color={canMoveUp ? COLORS.text : COLORS.border} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={onMoveDown}
            disabled={!canMoveDown}
            style={[styles.arrowButton, !canMoveDown && styles.arrowDisabled]}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
          >
            <MaterialIcons name="arrow-drop-down" size={18} color={canMoveDown ? COLORS.text : COLORS.border} />
          </TouchableOpacity>
        </View>

        <Text style={styles.icon}>{getBlockIcon(block.type)}</Text>

        <View style={styles.info}>
          <Text style={styles.title} numberOfLines={1}>
            {block.title || formatBlockName(block.type)}
          </Text>
          <Text style={styles.subtitle}>{formatBlockName(block.type)} Section</Text>
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
          {Boolean(onEditDetails) && (
            <TouchableOpacity
              onPress={onEditDetails}
              style={styles.editDetailsBtn}
              activeOpacity={0.7}
            >
              <Text style={styles.editDetailsText}>Edit ➔</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => setIsEditing(!isEditing)}
            style={styles.editBtn}
            hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
          >
            <MaterialIcons name={isEditing ? 'close' : 'edit'} size={15} color={COLORS.primary} />
          </TouchableOpacity>

          <Switch
            value={block.enabled}
            onValueChange={onToggle}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      {/* Inline Section Title Customizer */}
      {isEditing && (
        <View style={styles.inlineEditBox}>
          <Text style={styles.inlineLabel}>Custom Section Title:</Text>
          <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
            <TextInput
              value={editedTitle}
              onChangeText={setEditedTitle}
              style={styles.inlineInput}
              placeholder="e.g. Royal Occasions Collection"
              placeholderTextColor={COLORS.textLight}
            />
            <TouchableOpacity onPress={handleSaveTitle} style={styles.inlineSaveBtn}>
              <Text style={styles.inlineSaveText}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  disabledContainer: {
    opacity: 0.6,
    backgroundColor: COLORS.surfaceSubtle,
  },
  reorderControls: {
    flexDirection: 'column',
    marginRight: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowButton: {
    padding: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowDisabled: {
    opacity: 0.25,
  },
  icon: {
    fontSize: 20,
    marginRight: 10,
  },
  info: {
    flex: 1,
    marginRight: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  subtitle: {
    fontSize: 11,
    color: COLORS.textMuted,
    marginTop: 1,
  },
  editDetailsBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: 'rgba(197, 160, 89, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(197, 160, 89, 0.4)',
  },
  editDetailsText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.primary,
  },
  editBtn: {
    padding: 6,
    borderRadius: 6,
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  inlineEditBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  inlineLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.textMuted,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inlineInput: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
    fontSize: 13,
    color: COLORS.text,
  },
  inlineSaveBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  inlineSaveText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
