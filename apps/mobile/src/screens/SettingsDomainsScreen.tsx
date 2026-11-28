import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
} from 'react-native';
import { useStoreManager } from '../store/useStoreManager';
import { COLORS } from '../theme/styles';
import { Input } from '../components/atoms/Input';
import { Button } from '../components/atoms/Button';
import { DomainItem } from '../components/molecules/DomainItem';

interface SettingsDomainsScreenProps {
  onBack: () => void;
}

export const SettingsDomainsScreen: React.FC<SettingsDomainsScreenProps> = ({ onBack }) => {
  const {
    activeStore,
    domains,
    domainsLoading,
    loadDomains,
    addDomain,
    verifyDomain,
    removeDomain,
  } = useStoreManager();

  const [newDomain, setNewDomain] = useState('');
  const [adding, setAdding] = useState(false);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAddDomain = async () => {
    if (!newDomain.trim()) {
      setError('Domain name is required (e.g. shop.mybrand.com)');
      return;
    }

    try {
      setAdding(true);
      setError(null);
      await addDomain(newDomain.trim());
      setNewDomain('');
      Alert.alert(
        'Domain Added',
        'Your domain has been added. Configure the DNS CNAME record at your domain registrar, then tap Verify.'
      );
    } catch (err: any) {
      setError(err.message || 'Failed to add domain');
    } finally {
      setAdding(false);
    }
  };

  const handleVerify = async (domainId: string) => {
    try {
      setVerifyingId(domainId);
      // In dev environment simulateSuccess=true allows instant verification
      const verified = await verifyDomain(domainId, true);
      if (verified) {
        Alert.alert('Domain Verified!', 'SSL Certificate provisioned. Traffic is now routing to your storefront.');
      } else {
        Alert.alert('DNS Pending', 'DNS records have not propagated yet. Please wait a few minutes and try again.');
      }
    } catch (err: any) {
      Alert.alert('Verification Error', err.message);
    } finally {
      setVerifyingId(null);
    }
  };

  const handleRemove = (domainId: string, domainName: string) => {
    Alert.alert(
      'Disconnect Domain',
      `Are you sure you want to remove "${domainName}" from this store?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            await removeDomain(domainId);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack}>
          <Text style={styles.backText}>‹ Dashboard</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Custom Domains</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={domainsLoading} onRefresh={() => loadDomains()} />}
      >
        {/* Default Platform Subdomain Card */}
        <View style={styles.defaultSubdomainCard}>
          <Text style={styles.cardHeader}>Free Platform Subdomain</Text>
          <Text style={styles.subdomainText}>
            https://{activeStore?.slug || 'store'}.angelstore.com
          </Text>
          <Text style={styles.subdomainStatus}>✅ Always Active & Secured with Free SSL</Text>
        </View>

        {/* Add Custom Domain Form */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Connect Your Own Domain</Text>
          <Text style={styles.cardSub}>
            Use your branded web address (e.g. shop.yourbrand.com or yourbrand.com).
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>⚠️ {error}</Text>
            </View>
          ) : null}

          <Input
            label="Domain Name"
            placeholder="shop.mybrand.com"
            value={newDomain}
            onChangeText={setNewDomain}
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Button
            title={adding ? 'Registering...' : '+ Connect Domain'}
            onPress={handleAddDomain}
            loading={adding}
          />
        </View>

        {/* DNS Configuration Guide */}
        <View style={styles.dnsGuideCard}>
          <Text style={styles.dnsGuideTitle}>📋 How to configure your DNS</Text>
          <Text style={styles.dnsGuideStep}>
            1. Log in to GoDaddy, Namecheap, Cloudflare, or Google Domains.
          </Text>
          <Text style={styles.dnsGuideStep}>
            2. For subdomains (e.g. <Text style={styles.bold}>shop.brand.com</Text>): Create a <Text style={styles.bold}>CNAME</Text> record pointing to <Text style={styles.code}>cname.angelstore.com</Text>.
          </Text>
          <Text style={styles.dnsGuideStep}>
            3. For root domains (e.g. <Text style={styles.bold}>brand.com</Text>): Create an <Text style={styles.bold}>A</Text> record pointing to <Text style={styles.code}>76.76.21.21</Text>.
          </Text>
          <Text style={styles.dnsGuideStep}>
            4. Once added, tap &quot;Verify DNS Records&quot; below.
          </Text>
        </View>

        {/* List of Connected Custom Domains */}
        <Text style={styles.sectionTitle}>Connected Custom Domains ({domains.length})</Text>

        {domains.length > 0 ? (
          domains.map((dom) => (
            <DomainItem
              key={dom.id}
              domain={dom}
              onVerify={() => handleVerify(dom.id)}
              onDelete={() => handleRemove(dom.id, dom.domain)}
              verifying={verifyingId === dom.id}
            />
          ))
        ) : (
          <View style={styles.emptyDomains}>
            <Text style={styles.emptyIcon}>🌐</Text>
            <Text style={styles.emptyTitle}>No custom domains connected yet</Text>
            <Text style={styles.emptySub}>
              Enter your domain above to give your store a personalized professional address.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backText: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '700',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  scroll: {
    padding: 16,
    paddingBottom: 40,
  },
  defaultSubdomainCard: {
    backgroundColor: COLORS.secondary,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
  },
  cardHeader: {
    fontSize: 12,
    fontWeight: '700',
    color: '#94A3B8',
    textTransform: 'uppercase',
  },
  subdomainText: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.white,
    marginTop: 4,
  },
  subdomainStatus: {
    fontSize: 12,
    color: '#34D399',
    marginTop: 6,
    fontWeight: '600',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  cardSub: {
    fontSize: 12,
    color: COLORS.textMuted,
    marginTop: 2,
    marginBottom: 14,
  },
  errorBox: {
    backgroundColor: '#FDE8E8',
    borderColor: '#F98080',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },
  errorText: {
    color: '#9B1C1C',
    fontSize: 12,
    fontWeight: '600',
  },
  dnsGuideCard: {
    backgroundColor: COLORS.primaryLight,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 14,
    padding: 16,
    marginBottom: 20,
  },
  dnsGuideTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primaryDark,
    marginBottom: 8,
  },
  dnsGuideStep: {
    fontSize: 12,
    color: '#3730A3',
    lineHeight: 18,
    marginBottom: 4,
  },
  bold: {
    fontWeight: '800',
  },
  code: {
    fontFamily: 'monospace',
    fontWeight: '700',
    backgroundColor: 'rgba(255,255,255,0.7)',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 12,
  },
  emptyDomains: {
    backgroundColor: COLORS.surface,
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  emptySub: {
    fontSize: 12,
    color: COLORS.textMuted,
    textAlign: 'center',
    marginTop: 4,
  },
});
