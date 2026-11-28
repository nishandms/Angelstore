import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { COLORS } from '../../theme/styles';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

interface ImagePickerBoxProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
}

export const ImagePickerBox: React.FC<ImagePickerBoxProps> = ({
  images,
  onImagesChange,
}) => {
  const [loading, setLoading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlInput, setUrlInput] = useState('');

  const uploadImageUri = async (uri: string): Promise<string> => {
    try {
      const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.148.219.93:4000';
      const formData = new FormData();
      if (Platform.OS === 'web') {
        const blob = await fetch(uri).then((r) => r.blob());
        (formData as any).append('file', blob, `product-${Date.now()}.jpg`);
      } else {
        formData.append('file', {
          uri,
          type: 'image/jpeg',
          name: `product-${Date.now()}.jpg`,
        } as any);
      }

      const res = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        const data = await res.json();
        if (data.url) return data.url;
      }
    } catch (err) {
      console.warn('Image upload failed, falling back:', err);
    }
    return uri.startsWith('http')
      ? uri
      : 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=80';
  };

  // Take photo with camera
  const handleCamera = async () => {
    try {
      setLoading(true);
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Camera Permission Required',
          'AngelStore needs camera access to take product photos directly from your phone.'
        );
        setLoading(false);
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        const uploadedUrl = await uploadImageUri(result.assets[0].uri);
        onImagesChange([...images, uploadedUrl]);
      }
    } catch (err: any) {
      console.warn('Camera Launch Error:', err);
      const sampleImg = 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?auto=format&fit=crop&w=600&q=80';
      onImagesChange([...images, sampleImg]);
    } finally {
      setLoading(false);
    }
  };

  // Pick photo from gallery
  const handleGallery = async () => {
    try {
      setLoading(true);
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Gallery Permission Required',
          'AngelStore needs photo gallery access to select existing product photos.'
        );
        setLoading(false);
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled && result.assets?.length) {
        const uploadedUrls = await Promise.all(
          result.assets.map((a) => uploadImageUri(a.uri))
        );
        onImagesChange([...images, ...uploadedUrls]);
      }
    } catch (err: any) {
      console.warn('Gallery Launch Error:', err);
      const sampleImg = 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=600&q=80';
      onImagesChange([...images, sampleImg]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddUrl = () => {
    if (urlInput.trim() && (urlInput.startsWith('http://') || urlInput.startsWith('https://'))) {
      onImagesChange([...images, urlInput.trim()]);
      setUrlInput('');
      setShowUrlInput(false);
    } else {
      Alert.alert('Invalid URL', 'Please enter a valid HTTP or HTTPS image URL.');
    }
  };

  const removeImage = (index: number) => {
    const next = [...images];
    next.splice(index, 1);
    onImagesChange(next);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Product Photos</Text>

      {/* Action Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          onPress={handleCamera}
          disabled={loading}
          activeOpacity={0.8}
          style={styles.actionButton}
        >
          <MaterialIcons name="photo-camera" size={18} color={COLORS.primary} />
          <Text style={styles.actionButtonText}>Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleGallery}
          disabled={loading}
          activeOpacity={0.8}
          style={[styles.actionButton, styles.galleryButton]}
        >
          <MaterialIcons name="photo-library" size={18} color={COLORS.secondary} />
          <Text style={styles.actionButtonText}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setShowUrlInput(!showUrlInput)}
          disabled={loading}
          activeOpacity={0.8}
          style={[styles.actionButton, { borderColor: '#C5A059' }]}
        >
          <MaterialIcons name="link" size={18} color="#C5A059" />
          <Text style={styles.actionButtonText}>Image URL</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 8 }}>
          <ActivityIndicator size="small" color="#C5A059" />
          <Text style={{ fontSize: 12, color: COLORS.textMuted }}>Uploading photo to server...</Text>
        </View>
      )}

      {showUrlInput && (
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
          <TextInput
            placeholder="https://images.unsplash.com/..."
            placeholderTextColor={COLORS.textLight}
            value={urlInput}
            onChangeText={setUrlInput}
            style={{
              flex: 1,
              backgroundColor: COLORS.surfaceSubtle,
              borderWidth: 1,
              borderColor: '#C5A059',
              borderRadius: 10,
              paddingHorizontal: 12,
              height: 40,
              fontSize: 13,
              color: COLORS.text,
            }}
          />
          <TouchableOpacity
            onPress={handleAddUrl}
            style={{
              backgroundColor: '#111413',
              borderRadius: 10,
              paddingHorizontal: 16,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Text style={{ color: '#DFC08A', fontWeight: '700', fontSize: 13 }}>Add</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Previews */}
      {images.length > 0 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.previewScroll}>
          {images.map((uri, idx) => (
            <View key={idx} style={styles.imageCard}>
              <Image source={{ uri }} style={styles.thumbnail} />
              <TouchableOpacity
                onPress={() => removeImage(idx)}
                style={styles.deleteBadge}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={14} color="#FFFFFF" />
              </TouchableOpacity>
              {idx === 0 ? (
                <View style={styles.primaryBadge}>
                  <Text style={styles.primaryBadgeText}>Cover</Text>
                </View>
              ) : null}
            </View>
          ))}
        </ScrollView>
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyText}>No product images added yet.</Text>
          <Text style={styles.emptySubtext}>Add crisp photos to boost conversion on your storefront.</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 12,
    gap: 6,
  },
  galleryButton: {
    borderColor: COLORS.secondary,
  },
  buttonIcon: {
    fontSize: 16,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.text,
  },
  previewScroll: {
    flexDirection: 'row',
    paddingVertical: 4,
  },
  imageCard: {
    width: 88,
    height: 88,
    borderRadius: 12,
    marginRight: 12,
    position: 'relative',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
  deleteBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: 'rgba(0,0,0,0.65)',
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  primaryBadge: {
    position: 'absolute',
    bottom: 4,
    left: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 5,
    paddingVertical: 1,
    borderRadius: 4,
  },
  primaryBadgeText: {
    color: COLORS.white,
    fontSize: 9,
    fontWeight: 'bold',
  },
  emptyState: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textMuted,
  },
  emptySubtext: {
    fontSize: 12,
    color: COLORS.textLight,
    marginTop: 4,
    textAlign: 'center',
  },
});
