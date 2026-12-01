import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Cloud, Download, X } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { UserProfile } from '../types';
import {
  exportProfileJsonBackup,
  isFirebaseConfigured,
  pullProfileFromCloud,
  syncProfileToCloud,
} from '../services/firebaseAuth';

interface GmailAuthModalProps {
  visible: boolean;
  profile: UserProfile;
  onClose: () => void;
  onUpdateProfile: (next: UserProfile) => void;
}

export const GmailAuthModal: React.FC<GmailAuthModalProps> = ({
  visible,
  profile,
  onClose,
  onUpdateProfile,
}) => {
  const [emailInput, setEmailInput] = useState(profile.gmail ?? '');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSaveAndSync = async () => {
    const clean = emailInput.trim().toLowerCase();
    if (!clean.includes('@')) {
      setStatusMsg('Enter a valid Gmail address (e.g. name@vitstudent.ac.in or @gmail.com).');
      return;
    }
    setBusy(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    const updated: UserProfile = { ...profile, gmail: clean };
    const res = await syncProfileToCloud(updated);
    onUpdateProfile(updated);
    setStatusMsg(res.message);
    setBusy(false);
  };

  const handlePull = async () => {
    const clean = emailInput.trim().toLowerCase();
    if (!clean.includes('@')) {
      setStatusMsg('Enter your Gmail address first.');
      return;
    }
    setBusy(true);
    const remote = await pullProfileFromCloud(clean);
    if (remote) {
      onUpdateProfile(remote);
      setStatusMsg(`Restored profile for ${clean} from Firestore.`);
    } else {
      setStatusMsg(
        isFirebaseConfigured()
          ? 'No cloud backup found for this Gmail yet.'
          : 'Firebase placeholders active — using local AsyncStorage profile.'
      );
    }
    setBusy(false);
  };

  const handleExport = async () => {
    setBusy(true);
    try {
      const uri = await exportProfileJsonBackup(profile);
      setStatusMsg(`Exported JSON backup: ${uri.split('/').pop()}`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Export failed');
    }
    setBusy(false);
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={styles.titleRow}>
              <Cloud size={18} color={COLORS.cyberCyan} />
              <Text style={styles.title}>GMAIL // CLOUD SYNC</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={18} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <Text style={styles.desc}>
            Link your Gmail to key your Firestore cloud backup. Offline mode always saves automatically to AsyncStorage.
          </Text>

          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              MODE: {isFirebaseConfigured() ? 'FIREBASE FIRESTORE LIVE' : 'OFFLINE ASYNCSTORAGE (PLACEHOLDER CONFIG)'}
            </Text>
          </View>

          <TextInput
            value={emailInput}
            onChangeText={setEmailInput}
            placeholder="yourname@gmail.com"
            placeholderTextColor={COLORS.textMuted}
            autoCapitalize="none"
            keyboardType="email-address"
            style={styles.input}
          />

          {statusMsg && <Text style={styles.status}>{statusMsg}</Text>}

          <View style={styles.btnCol}>
            <TouchableOpacity
              disabled={busy}
              onPress={handleSaveAndSync}
              style={styles.primaryBtn}
            >
              <Text style={styles.primaryBtnText}>
                {busy ? 'SYNCING...' : 'LINK GMAIL & SYNC NOW'}
              </Text>
            </TouchableOpacity>

            <View style={styles.rowBtns}>
              <TouchableOpacity
                disabled={busy}
                onPress={handlePull}
                style={styles.secondaryBtn}
              >
                <Text style={styles.secondaryBtnText}>PULL BACKUP</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={busy}
                onPress={handleExport}
                style={styles.secondaryBtn}
              >
                <Download size={14} color={COLORS.textPrimary} />
                <Text style={styles.secondaryBtnText}>JSON EXPORT</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.78)',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADII.cardLg,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    padding: 18,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 1,
  },
  closeBtn: {
    padding: 4,
  },
  desc: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
  badge: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    alignSelf: 'flex-start',
  },
  badgeText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
  },
  input: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    color: COLORS.textPrimary,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FONTS.mono,
    fontSize: 13,
  },
  status: {
    color: COLORS.cyberCyan,
    fontSize: 12,
    lineHeight: 17,
  },
  btnCol: {
    gap: 8,
    marginTop: 4,
  },
  primaryBtn: {
    backgroundColor: COLORS.electricBlue,
    borderRadius: RADII.button,
    paddingVertical: 13,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  rowBtns: {
    flexDirection: 'row',
    gap: 8,
  },
  secondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
});
