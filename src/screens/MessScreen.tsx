import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { CheckCircle2, RefreshCw, Utensils, Wallet } from 'lucide-react-native';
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
      {/* Weekly Food Treat Point Wallet */}
      <View style={[styles.walletCard, { borderColor: cardBorder }]}>
        <View style={styles.walletTop}>
          <View style={styles.rowTitle}>
            <Wallet size={17} color={COLORS.cyberCyan} />
            <Text style={styles.cardHeader}>WEEKLY FOOD TREAT WALLET</Text>
          </View>
          <TouchableOpacity onPress={onResetWeekWallet} style={styles.resetBtn}>
            <RefreshCw size={12} color={COLORS.textSecondary} />
            <Text style={styles.resetText}>WEEKLY RESET</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.balanceRow}>
          <Text style={styles.balanceVal}>{profile.walletPoints}</Text>
          <Text style={styles.balanceUnit}>PTS AVAILABLE</Text>
        </View>
        <Text style={styles.walletSub}>
          Starts at 150 base PTS/week. Regular VIT mess meals are 0 PTS (Free) — log a clean mess meal for +10 PTS, workouts +40, Lock-In +25, 8.5k steps +20.
        </Text>

        <Text style={styles.subHeader}>SPEND AT FOODYS / DC / NIGHT CANTEEN</Text>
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
                style={[
                  styles.treatCard,
                  !affordable && { opacity: 0.45 },
                ]}
              >
                <View style={styles.treatTop}>
                  <Text style={styles.treatOutlet}>{t.outlet}</Text>
                  <Text style={styles.treatCost}>-{t.cost} PTS</Text>
                </View>
                <Text style={styles.treatName}>{t.name}</Text>
                <Text style={styles.treatNote}>{t.note}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {profile.walletTransactions.length > 0 && (
          <View style={styles.txBox}>
            <Text style={styles.subHeader}>RECENT WALLET LOG</Text>
            {profile.walletTransactions.slice(0, 5).map((tx) => (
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
      </View>

      {/* MessIT Menu & Timings */}
      <View style={[styles.card, { borderColor: cardBorder }]}>
        <View style={styles.rowTitle}>
          <Utensils size={16} color={COLORS.cyberCyan} />
          <Text style={styles.cardHeader}>
            MESSIT MENU // {profile.hostelBlock} • {profile.messCategory.replace('_', '-')}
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
              style={[
                styles.dayChip,
                selectedDay === d && styles.dayChipActive,
              ]}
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
          const timing =
            profile.hostelBlock === 'MH' ? m.timingMH : m.timingLH;
          const logged = profile.loggedMessSlotsToday.includes(m.slot);
          return (
            <View key={m.slot} style={styles.mealCard}>
              <View style={styles.mealTop}>
                <View>
                  <Text style={styles.mealSlot}>{m.slot}</Text>
                  <Text style={styles.mealTiming}>
                    {profile.hostelBlock}: {timing} • 0 PTS (FREE)
                  </Text>
                </View>

                <TouchableOpacity
                  disabled={logged}
                  onPress={() => {
                    Haptics.notificationAsync(
                      Haptics.NotificationFeedbackType.Success
                    );
                    onLogMessMeal(m.slot);
                  }}
                  style={[styles.logBtn, logged && styles.logBtnDone]}
                >
                  {logged && <CheckCircle2 size={12} color={COLORS.success} />}
                  <Text
                    style={[
                      styles.logBtnText,
                      logged && { color: COLORS.success },
                    ]}
                  >
                    {logged ? 'LOGGED +10' : 'LOG CLEAN +10 PTS'}
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.itemsText}>{m.items.join(' • ')}</Text>

              <View style={styles.calloutPick}>
                <Text style={styles.calloutLabel}>BEST PICK:</Text>
                <Text style={styles.calloutVal}>{m.bestPick}</Text>
              </View>
              <View style={styles.calloutWatch}>
                <Text style={styles.watchLabel}>WATCH OUT:</Text>
                <Text style={styles.calloutVal}>{m.watchOut}</Text>
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.void,
  },
  content: {
    paddingHorizontal: 14,
    paddingBottom: 28,
    gap: 12,
  },
  walletCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.cardLg,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  walletTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  cardHeader: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  resetText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  balanceVal: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 34,
    fontWeight: '800',
  },
  balanceUnit: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '700',
  },
  walletSub: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  subHeader: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    marginTop: 4,
  },
  treatsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  treatCard: {
    width: '48.5%',
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    gap: 3,
  },
  treatTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  treatOutlet: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '700',
  },
  treatCost: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  treatName: {
    color: COLORS.textPrimary,
    fontSize: 13,
    fontWeight: '700',
  },
  treatNote: {
    color: COLORS.textSecondary,
    fontSize: 10,
  },
  txBox: {
    backgroundColor: COLORS.void,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    gap: 6,
  },
  txRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  txLabel: {
    color: COLORS.textSecondary,
    fontSize: 11,
    flex: 1,
  },
  txDelta: {
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.card,
    borderWidth: 1,
    padding: 14,
    gap: 10,
  },
  dayRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayChip: {
    flex: 1,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 7,
    alignItems: 'center',
  },
  dayChipActive: {
    backgroundColor: COLORS.cyberCyanSoft,
    borderColor: COLORS.cyberCyan,
  },
  dayChipText: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  dayChipTextActive: {
    color: COLORS.cyberCyan,
  },
  mealCard: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 6,
  },
  mealTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  mealSlot: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
  },
  mealTiming: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
  },
  logBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.surface,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.cyberCyan,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  logBtnDone: {
    borderColor: COLORS.success,
    backgroundColor: COLORS.successSoft,
  },
  logBtnText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '800',
  },
  itemsText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 17,
  },
  calloutPick: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    marginTop: 2,
  },
  calloutWatch: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
  },
  calloutLabel: {
    color: COLORS.success,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  watchLabel: {
    color: COLORS.warning,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
  },
  calloutVal: {
    color: COLORS.textPrimary,
    fontSize: 11,
    flex: 1,
  },
});
