import { useStoreManager } from '../src/store/useStoreManager';
import { DEFAULT_THEMES } from '@angelstore/shared';
import fs from 'fs';
import path from 'path';

async function runMobileAppVerification() {
  console.log('\n======================================================');
  console.log('--- RUNNING PHASE 3 MOBILE APP (EXPO) VERIFICATION ---');
  console.log('======================================================\n');

  try {
    // 1. Verify existence and integrity of all mobile screens and components
    const screens = [
      'DashboardScreen.tsx',
      'StoreSetupScreen.tsx',
      'ThemeSelectorScreen.tsx',
      'ProductEditorScreen.tsx',
      'InventoryListScreen.tsx',
      'OrdersScreen.tsx',
      'SettingsDomainsScreen.tsx',
    ];

    const atoms = ['Button.tsx', 'Input.tsx', 'Badge.tsx', 'StatCard.tsx', 'ColorSwatch.tsx'];
    const molecules = [
      'ProductCard.tsx',
      'OrderCard.tsx',
      'DomainItem.tsx',
      'BlockRow.tsx',
      'ImagePickerBox.tsx',
    ];
    const organisms = ['Header.tsx', 'ThemePreviewFrame.tsx', 'InventoryAdjustModal.tsx'];

    console.log('1. Checking file integrity and Atomic Design structure:');
    const screensDir = path.resolve(process.cwd(), 'src/screens');
    for (const screen of screens) {
      if (!fs.existsSync(path.join(screensDir, screen))) {
        throw new Error(`Missing screen file: ${screen}`);
      }
      console.log(`  ✔ Verified Screen: ${screen}`);
    }

    const atomsDir = path.resolve(process.cwd(), 'src/components/atoms');
    for (const atom of atoms) {
      if (!fs.existsSync(path.join(atomsDir, atom))) {
        throw new Error(`Missing atom component: ${atom}`);
      }
      console.log(`  ✔ Verified Atom: ${atom}`);
    }

    const moleculesDir = path.resolve(process.cwd(), 'src/components/molecules');
    for (const mol of molecules) {
      if (!fs.existsSync(path.join(moleculesDir, mol))) {
        throw new Error(`Missing molecule component: ${mol}`);
      }
      console.log(`  ✔ Verified Molecule: ${mol}`);
    }

    const organismsDir = path.resolve(process.cwd(), 'src/components/organisms');
    for (const org of organisms) {
      if (!fs.existsSync(path.join(organismsDir, org))) {
        throw new Error(`Missing organism component: ${org}`);
      }
      console.log(`  ✔ Verified Organism: ${org}`);
    }

    // 2. Verify Android Play Store Manifest Configuration (app.json)
    const appJsonPath = path.resolve(process.cwd(), 'app.json');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf-8'));
    if (appJson.expo.android.package !== 'com.angelstore.storebuilder') {
      throw new Error('Android package identifier misconfigured in app.json');
    }
    const permissions = appJson.expo.android.permissions;
    if (
      !permissions.includes('android.permission.CAMERA') ||
      !permissions.includes('android.permission.READ_EXTERNAL_STORAGE')
    ) {
      throw new Error('Missing essential Camera/Storage permissions in app.json for product photography');
    }
    console.log(`✔ Verified Android Manifest: package="${appJson.expo.android.package}", permissions=${permissions.join(', ')}`);

    // 3. Verify Zustand Store state machine
    const store = useStoreManager.getState();

    // Verify initial metrics
    if (store.metrics.totalRevenue !== 0 || store.metrics.productCount !== 0) {
      throw new Error('Zustand store initial state is corrupted');
    }

    // Test push alert triggering
    store.triggerPushAlert('🎉 New Sale!', 'Order #ORD-1002 placed by Sarah ($49.99)');
    const alerts = useStoreManager.getState().pushAlerts;
    if (alerts.length !== 1 || alerts[0].title !== '🎉 New Sale!') {
      throw new Error('Push alert dispatch verification failed!');
    }
    console.log(`✔ Verified Mobile Push Notification Engine: "${alerts[0].title}"`);

    // Dismiss alert
    store.dismissPushAlert(alerts[0].id);
    if (useStoreManager.getState().pushAlerts.length !== 0) {
      throw new Error('Push alert dismissal failed!');
    }
    console.log(`✔ Verified Mobile Push Notification Dismissal`);

    // Test Theme Presets accessibility
    const presets = Object.keys(DEFAULT_THEMES);
    if (!presets.includes('minimal') || !presets.includes('bold') || !presets.includes('classic')) {
      throw new Error('Missing core pre-built themes (Minimal, Bold, Classic)');
    }
    console.log(`✔ Verified Pre-built Themes Available in Store Manager: ${presets.join(', ')}`);

    console.log('\n======================================================');
    console.log('✨ ALL PHASE 3 MOBILE APP VERIFICATION TESTS PASSED! ✨');
    console.log('======================================================\n');
  } catch (error) {
    console.error('❌ PHASE 3 MOBILE VERIFICATION FAILED:', error);
    process.exit(1);
  }
}

runMobileAppVerification();
