import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { BookOpen, Cloud, Flame, Sliders, Wallet, Zap } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { UserProfile } from '../types';

interface AlterEgoHeaderProps {
  profile: UserProfile;
  readinessScore: number;
  onToggleAwaken: () => void;
  onOpenGmailSync: () => void;
  onOpenRecalibrate: () => void;
  onOpenGuide: () => void;
}

export const AlterEgoHeader: React.FC<AlterEgoHeaderProps> = ({
  profile,
  readinessScore,
  onToggleAwaken,
  onOpenGmailSync,
  onOpenRecalibrate,
  onOpenGuide,
}) => {
  const awakened = profile.alterEgo.awakened;
  const accent = awakened ? COLORS.cyberCyan : COLORS.electricBlue;

  return (
    <View
      style={[
        styles.container,
        {
          borderColor: awakened ? COLORS.awakenedBorder : COLORS.border,
          shadowColor: awakened ? COLORS.cyberCyan : 'transparent',
          shadowOpacity: awakened ? 0.25 : 0,
          shadowRadius: 12,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.codenameWrap}>
          <View style={[styles.statusDot, { backgroundColor: accent }]} />
          <Text style={styles.codename} numberOfLines={1}>
            {profile.alterEgo.codename}
          </Text>
          <View style={styles.readinessPill}>
            <Text style={[styles.readinessText, { color: accent }]}>
              RDY {readinessScore}%
            </Text>
          </View>
        </View>

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
            onToggleAwaken();
          }}
          style={[
            styles.awakenBtn,
            {
              backgroundColor: awakened ? COLORS.cyberCyan : COLORS.elevated,
              borderColor: awakened ? COLORS.cyberCyan : COLORS.borderStrong,
            },
          ]}
        >
          <Zap
            size={13}
            color={awakened ? COLORS.void : COLORS.cyberCyan}
            fill={awakened ? COLORS.void : 'transparent'}
          />
          <Text
            style={[
              styles.awakenText,
              { color: awakened ? COLORS.void : COLORS.textPrimary },
            ]}
          >
            {awakened ? 'AWAKENED' : 'AWAKEN'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.bottomRow}>
        <View style={styles.pillRow}>
          <View style={styles.metricPill}>
            <Flame size={12} color={COLORS.warning} />
            <Text style={styles.metricText}>{profile.streakDays}D STREAK</Text>
          </View>

          <View style={styles.metricPill}>
            <Wallet size={12} color={COLORS.cyberCyan} />
            <Text style={styles.metricText}>{profile.walletPoints} PTS</Text>
          </View>
        </View>

        <View style={styles.actionRow}>
          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              Haptics.selectionAsync();
              onOpenGuide();
            }}
            style={styles.iconBtn}
          >
            <BookOpen size={13} color={COLORS.cyberCyan} />
            <Text style={styles.iconBtnText}>GUIDE</Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              Haptics.selectionAsync();
              onOpenGmailSync();
            }}
            style={styles.iconBtn}
          >
            <Cloud
              size={13}
              color={profile.gmail ? COLORS.cyberCyan : COLORS.textSecondary}
            />
            <Text style={styles.iconBtnText}>
              {profile.gmail ? 'SYNCED' : 'GMAIL'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.75}
            onPress={() => {
              Haptics.selectionAsync();
              onOpenRecalibrate();
            }}
            style={styles.iconBtn}
          >
            <Sliders size={13} color={COLORS.textSecondary} />
            <Text style={styles.iconBtnText}>CALIBRATE</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 14,
    marginTop: 6,
    marginBottom: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    gap: 8,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  codenameWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  codename: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1,
    flexShrink: 1,
  },
  readinessPill: {
    backgroundColor: COLORS.elevated,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  readinessText: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  awakenBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    borderWidth: 1,
  },
  awakenText: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  bottomRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  metricPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.elevated,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  metricText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.elevated,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconBtnText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '600',
  },
});
