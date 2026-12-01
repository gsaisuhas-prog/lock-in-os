import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { ArrowDownLeft, CheckCircle2, RefreshCw, Utensils } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { DayKey, TreatOption, UserProfile } from '../types';
import {
  getMessMenuForDay,
  getTodayDayKey,
  TREAT_OPTIONS,
} from '../data/vitData';

interface MessScreenProps {
  profile: UserProfile;
  onLogMessMeal: (slot: string) => void;
  onRedeemTreat: (treat: TreatOption) => void;
  onResetWeekWallet: () => void;
}

const DAYS: DayKey[] = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

export const MessScreen: React.FC<MessScreenProps> = ({
  profile,
  onLogMessMeal,
  onRedeemTreat,
  onResetWeekWallet,
}) => {
  const [selectedDay, setSelectedDay] = useState<DayKey>(getTodayDayKey());
  const [showWithdraw, setShowWithdraw] = useState(false);
  const cardBorder = profile.alterEgo.awakened ? COLORS.awakenedBorder : COLORS.border;

  const menu = useMemo(
    () =>
      getMessMenuForDay(
        selectedDay,
        profile.hostelBlock,
        profile.messCategory
      ),
    [selectedDay, profile.hostelBlock, profile.messCategory]
  );

  return (
    <ScrollView style={styles.root} contentContainerStyle={styles.content}>
      {/* Sleek Wallet Card with Graphic & Withdraw Button */}
      <View style={[styles.walletCard, { borderColor: cardBorder }]}>
        <Svg
          width="100%"
          height={150}
          viewBox="0 0 360 150"
          preserveAspectRatio="none"
          style={StyleSheet.absoluteFill}
        >
          <Defs>
            <LinearGradient id="walletBg" x1="0" y1="0" x2="1" y2="1">
              <Stop offset="0" stopColor="#121624" />
              <Stop offset="0.6" stopColor="#14233C" />
              <Stop offset="1" stopColor="#0A2A3B" />
            </LinearGradient>
          </Defs>
          <Rect x="0" y="0" width="360" height="150" rx="20" fill="url(#walletBg)" />
          <Circle cx="315" cy="25" r="55" fill="#00E5FF" opacity="0.10" />
          <Circle cx="340" cy="125" r="40" fill="#007AFF" opacity="0.14" />
          {/* Card chip graphic */}
          <Rect x="22" y="22" width="32" height="22" rx="5" fill="#00E5FF" opacity="0.25" stroke="#00E5FF" strokeWidth="1" />
        </Svg>

        <View style={styles.walletInner}>
          <View style={styles.walletTop}>
            <Text style={styles.walletBrand}>FOOD TREAT WALLET</Text>
            <TouchableOpacity onPress={onResetWeekWallet} style={styles.resetBtn}>
              <RefreshCw size={12} color={COLORS.textSecondary} />
              <Text style={styles.resetText}>Reset</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.balanceRow}>
            <Text style={styles.balanceVal}>{profile.walletPoints}</Text>
            <Text style={styles.balanceUnit}>PTS</Text>
          </View>

          <View style={styles.walletBottom}>
            <Text style={styles.walletHint}>
              Mess = Free • Clean Log +10 • Workout +40
            </Text>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                setShowWithdraw((s) => !s);
              }}
              style={styles.withdrawBtn}
            >
              <ArrowDownLeft size={14} color={COLORS.void} />
              <Text style={styles.withdrawText}>
                {showWithdraw ? 'Hide' : 'Withdraw'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Withdraw Treats Drawer */}
      {showWithdraw && (
        <View style={[styles.card, { borderColor: COLORS.cyberCyan }]}>
          <Text style={styles.cardHeader}>WITHDRAW FOR CAMPUS TREATS</Text>
          <View style={styles.treatsGrid}>
            {TREAT_OPTIONS.map((t) => {
              const affordable = profile.walletPoints >= t.cost;
              return (
                <TouchableOpacity
                  key={t.id}
                  disabled={!affordable}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    onRedeemTreat(t);
                  }}
                  style={[styles.treatCard, !affordable && { opacity: 0.45 }]}
                >
                  <View style={styles.treatTop}>
                    <Text style={styles.treatOutlet}>{t.outlet}</Text>
                    <Text style={styles.treatCost}>-{t.cost} PTS</Text>
                  </View>
                  <Text style={styles.treatName}>{t.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {profile.walletTransactions.slice(0, 3).map((tx) => (
            <View key={tx.id} style={styles.txRow}>
              <Text style={styles.txLabel} numberOfLines={1}>
                {tx.label}
              </Text>
              <Text
                style={[
                  styles.txDelta,
                  { color: tx.delta >= 0 ? COLORS.success : COLORS.warning },
                ]}
              >
                {tx.delta >= 0 ? `+${tx.delta}` : tx.delta} PTS
              </Text>
            </View>
          ))}
        </View>
      )}

      {/* Clean MessIT Menu */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowTitle}>
          <Utensils size={16} color={COLORS.cyberCyan} />
          <Text style={styles.cardHeader}>
            {profile.hostelBlock} MESS • {profile.messCategory.replace('_', '-')}
          </Text>
        </View>

        <View style={styles.dayRow}>
          {DAYS.map((d) => (
            <TouchableOpacity
              key={d}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedDay(d);
              }}
              style={[styles.dayChip, selectedDay === d && styles.dayChipActive]}
            >
              <Text
                style={[
                  styles.dayChipText,
                  selectedDay === d && styles.dayChipTextActive,
                ]}
              >
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {menu.map((m) => {
          const timing = profile.hostelBlock === 'MH' ? m.timingMH : m.timingLH;
          const logged = profile.loggedMessSlotsToday.includes(m.slot);
          return (
            <View key={m.slot} style={styles.mealCard}>
              <View style={styles.mealTop}>
                <View>
                  <Text style={styles.mealSlot}>{m.slot}</Text>
                  <Text style={styles.mealTiming}>{timing}</Text>
                </View>

                <TouchableOpacity
                  disabled={logged}
                  onPress={() => {
                    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                    onLogMessMeal(m.slot);
                  }}
                  style={[styles.logBtn, logged && styles.logBtnDone]}
                >
                  {logged && <CheckCircle2 size={12} color={COLORS.success} />}
                  <Text
                    style={[styles.logBtnText, logged && { color: COLORS.success }]}
                  >
                    {logged ? 'Logged' : 'Log +10 PTS'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.itemsText}>{m.items.join(' • ')}</Text>

              <View style={styles.pickPill}>
                <Text style={styles.pickLabel}>Best: </Text>
                <Text style={styles.pickVal}>{m.bestPick}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.void },
  content: { paddingHorizontal: 14, paddingBottom: 28, gap: 12 },
  walletCard: {
    borderRadius: RADII.cardLg,
    borderWidth: 1,
    overflow: 'hidden',
    minHeight: 150,
  },
  walletInner: {
    padding: 18,
    justifyContent: 'space-between',
    minHeight: 150,
  },
  walletTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingLeft: 44,
  },
  walletBrand: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  resetText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '600' },
  balanceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8 },
  balanceVal: { color: COLORS.textPrimary, fontSize: 38, fontWeight: '800' },
  balanceUnit: { color: COLORS.cyberCyan, fontSize: 14, fontWeight: '700' },
  walletBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
    gap: 8,
  },
  walletHint: { color: COLORS.textSecondary, fontSize: 11, flex: 1 },
  withdrawBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.cyberCyan,
    borderRadius: RADII.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  withdrawText: { color: COLORS.void, fontSize: 12, fontWeight: '800' },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  rowTitle: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  treatsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  treatCard: {
    width: '48.5%',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    gap: 4,
  },
  treatTop: { flexDirection: 'row', justifyContent: 'space-between' },
  treatOutlet: { color: COLORS.textMuted, fontSize: 10, fontWeight: '700' },
  treatCost: { color: COLORS.cyberCyan, fontSize: 11, fontWeight: '800' },
  treatName: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700' },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  txLabel: { color: COLORS.textSecondary, fontSize: 11, flex: 1 },
  txDelta: { fontFamily: FONTS.mono, fontSize: 11, fontWeight: '700' },
  dayRow: { flexDirection: 'row', gap: 6 },
  dayChip: {
    flex: 1,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    paddingVertical: 7,
    alignItems: 'center',
  },
  dayChipActive: { backgroundColor: COLORS.electricBlue },
  dayChipText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
  dayChipTextActive: { color: COLORS.textPrimary },
  mealCard: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 12,
    gap: 6,
  },
  mealTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  mealSlot: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '700' },
  mealTiming: { color: COLORS.textMuted, fontSize: 11 },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.cyberCyan,
    paddingHorizontal: 11,
    paddingVertical: 5,
  },
  logBtnDone: { borderColor: COLORS.success, backgroundColor: COLORS.successSoft },
  logBtnText: { color: COLORS.cyberCyan, fontSize: 11, fontWeight: '700' },
  itemsText: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 17 },
  pickPill: { flexDirection: 'row', flexWrap: 'wrap' },
  pickLabel: { color: COLORS.success, fontSize: 11, fontWeight: '700' },
  pickVal: { color: COLORS.textPrimary, fontSize: 11, flex: 1 },
});
