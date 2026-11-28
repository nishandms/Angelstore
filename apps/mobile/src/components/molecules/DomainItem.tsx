import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { CustomDomainDTO } from '@angelstore/shared';
import { COLORS } from '../../theme/styles';
import { Badge } from '../atoms/Badge';
import { Button } from '../atoms/Button';

interface DomainItemProps {
  domain: CustomDomainDTO;
  onVerify: () => void;
  onDelete: () => void;
  verifying?: boolean;
}

export const DomainItem: React.FC<DomainItemProps> = ({
  domain,
  onVerify,
  onDelete,
  verifying,
}) => {
  const isVerified = domain.status === 'ACTIVE';

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.domainInfo}>
          <Text style={styles.domainName}>{domain.domain}</Text>
          <Text style={styles.recordDetail}>
            Type: <Text style={styles.bold}>{domain.dnsRecordType}</Text> → Target: <Text style={styles.bold}>{domain.dnsTarget}</Text>
          </Text>
        </View>

        <Badge
          label={domain.status}
          variant={isVerified ? 'success' : 'warning'}
        />
      </View>

      <View style={styles.securityRow}>
        <Text style={styles.sslText}>
          SSL: {domain.sslStatus === 'ACTIVE' ? '🔒 Active & Encrypted' : '⏳ Pending DNS'}
        </Text>
      </View>

      <View style={styles.footer}>
        {!isVerified ? (
          <Button
            title="Verify DNS Records"
            onPress={onVerify}
            size="sm"
            loading={verifying}
            style={styles.verifyButton}
          />
        ) : (
          <View style={styles.liveIndicator}>
            <View style={styles.greenDot} />
            <Text style={styles.liveText}>Routing Live Traffic</Text>
          </View>
        )}

        <TouchableOpacity onPress={onDelete} style={styles.deleteButton} activeOpacity={0.7}>
          <Text style={styles.deleteText}>Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  domainInfo: {
    flex: 1,
    marginRight: 10,
  },
  domainName: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 4,
  },
  recordDetail: {
    fontSize: 12,
    color: COLORS.textMuted,
  },
  bold: {
    fontWeight: '700',
    color: COLORS.text,
  },
  securityRow: {
    marginBottom: 12,
  },
  sslText: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: COLORS.surfaceSubtle,
  },
  verifyButton: {
    flex: 1,
    marginRight: 12,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  greenDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
  },
  liveText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.success,
  },
  deleteButton: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  deleteText: {
    fontSize: 13,
    color: COLORS.danger,
    fontWeight: '600',
  },
});
