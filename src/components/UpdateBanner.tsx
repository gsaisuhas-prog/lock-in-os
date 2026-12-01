import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Download, RefreshCw } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { UpdateState } from '../types';
import { applyOtaUpdateNow } from '../services/updateManager';

interface UpdateBannerProps {
  updateState: UpdateState;
}

export const UpdateBanner: React.FC<UpdateBannerProps> = ({ updateState }) => {
  if (!updateState.otaAvailable && !updateState.apkUpdateAvailable) {
    return null;
  }

  return (
    <View style={styles.wrap}>
      {updateState.otaAvailable && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.banner, styles.otaBanner]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            void applyOtaUpdateNow();
          }}
        >
          <RefreshCw size={16} color={COLORS.cyberCyan} />
          <View style={styles.textCol}>
            <Text style={styles.title}>INSTANT OTA UPDATE READY</Text>
            <Text style={styles.sub}>Tap to restart & apply latest patch now</Text>
          </View>
        </TouchableOpacity>
      )}

      {updateState.apkUpdateAvailable && updateState.apkUrl && (
        <TouchableOpacity
          activeOpacity={0.85}
          style={[styles.banner, styles.apkBanner]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (updateState.apkUrl) {
              void Linking.openURL(updateState.apkUrl);
            }
          }}
        >
          <Download size={16} color={COLORS.electricBlue} />
          <View style={styles.textCol}>
            <Text style={styles.title}>
              MAJOR APK UPDATE (v{updateState.latestApkVersion})
            </Text>
            <Text style={styles.sub}>
              {updateState.apkReleaseNotes || 'Tap to download new Android APK'}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 14,
    paddingTop: 6,
    gap: 6,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.input,
    borderWidth: 1,
  },
  otaBanner: {
    backgroundColor: COLORS.cyberCyanSoft,
    borderColor: COLORS.cyberCyan,
  },
  apkBanner: {
    backgroundColor: COLORS.electricBlueSoft,
    borderColor: COLORS.electricBlue,
  },
  textCol: {
    flex: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  sub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
});
