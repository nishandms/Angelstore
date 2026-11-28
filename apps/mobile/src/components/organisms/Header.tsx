import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Platform } from 'react-native';
import { useStoreManager } from '../../store/useStoreManager';
import { COLORS } from '../../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface HeaderProps {
  onSwitchStore?: () => void;
  onPreviewStore?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onSwitchStore,
  onPreviewStore,
}) => {
  const { activeStore, pushAlerts, dismissPushAlert } = useStoreManager();

  return (
    <View style={styles.container}>
      {/* Push Notification Banner if any */}
      {pushAlerts.length > 0 ? (
        <View style={styles.pushBanner}>
          <View style={styles.pushContent}>
            <Text style={styles.pushTitle}>{pushAlerts[0].title}</Text>
            <Text style={styles.pushBody}>{pushAlerts[0].body}</Text>
          </View>
          <TouchableOpacity
            onPress={() => dismissPushAlert(pushAlerts[0].id)}
            style={styles.dismissButton}
          >
            <MaterialIcons name="close" size={16} color="#046C4E" />
          </TouchableOpacity>
        </View>
      ) : null}

      <View style={styles.headerRow}>
        <View style={styles.storeSelector}>
          <Image
            source={require('../../../assets/angelstore-logo.jpg')}
            style={styles.logoImage}
            resizeMode="cover"
          />

          <View>
            <View style={styles.titleRow}>
              <Text style={styles.storeName} numberOfLines={1}>
                ANGEL STORE
              </Text>
              <View style={[styles.adminBadge, { flexDirection: 'row', alignItems: 'center', gap: 2 }]}>
                <MaterialIcons name="shield" size={10} color="#FFFFFF" />
                <Text style={styles.adminBadgeText}>ADMIN</Text>
              </View>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <Text style={{ color: COLORS.secondary, fontSize: 10 }}>✦</Text>
              <Text style={styles.subdomain} numberOfLines={1}>
                Curated Luxury Store (Port 3000)
              </Text>
            </View>
          </View>
        </View>

        {onPreviewStore ? (
          <TouchableOpacity
            onPress={onPreviewStore}
            activeOpacity={0.8}
            style={styles.previewButton}
          >
            <MaterialIcons name="open-in-new" size={14} color={COLORS.primary} />
            <Text style={styles.previewText}>View Live</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 16,
  },
  pushBanner: {
    backgroundColor: '#DEF7EC',
    borderColor: '#31C48D',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pushContent: {
    flex: 1,
    marginRight: 8,
  },
  pushTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#03543F',
  },
  pushBody: {
    fontSize: 12,
    color: '#046C4E',
    marginTop: 2,
  },
  dismissButton: {
    padding: 4,
  },
  dismissText: {
    color: '#046C4E',
    fontSize: 14,
    fontWeight: 'bold',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  storeSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 12,
  },
  logoImage: {
    width: 40,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 10,
    backgroundColor: '#FFFFFF',
  },
  logoBadge: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  logoText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  storeName: {
    fontSize: 15,
    fontWeight: '700',
    fontFamily: Platform.OS === 'ios' ? 'Georgia' : 'serif',
    color: COLORS.text,
    letterSpacing: 2,
    maxWidth: 180,
  },
  adminBadge: {
    backgroundColor: COLORS.secondaryDark,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
    marginLeft: 6,
  },
  adminBadgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
  },
  subdomain: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  previewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surfaceSubtle,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    gap: 4,
  },
  previewIcon: {
    fontSize: 12,
  },
  previewText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
});
