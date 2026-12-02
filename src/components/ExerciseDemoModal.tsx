import React, { useEffect, useRef, useState } from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Svg, { Circle, Line, Rect } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { Pause, Play, X } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../theme';
import { ExerciseAnimType, ExerciseItem } from '../types';

interface ExerciseDemoModalProps {
  visible: boolean;
  exercise: ExerciseItem | null;
  onClose: () => void;
}

function getPhaseLabel(animType: ExerciseAnimType, t: number): string {
  const s = Math.sin(t * Math.PI * 2);
  switch (animType) {
    case 'SQUAT':
      return s > 0 ? 'DESCEND // LOAD HIPS' : 'DRIVE UP // LOCKOUT';
    case 'PUSHUP':
      return s > 0 ? 'LOWER CHEST // 2 SEC' : 'PRESS // FULL EXTENSION';
    case 'PLANK':
      return s > 0 ? 'BRACE CORE // STEADY BREATH' : 'HOLD LINE // ZERO SAG';
    case 'RUN':
      return s > 0 ? 'STRIDE // MIDFOOT LANDING' : 'DRIVE ARMS // RELAXED';
    case 'SWIM':
      return s > 0 ? 'REACH & GLIDE // EXHALE' : 'PULL & ROTATE // BREATHE';
    case 'ROW':
      return s > 0 ? 'PULL ELBOWS // SQUEEZE BACK' : 'CONTROLLED RETURN';
    case 'PRESS':
      return s > 0 ? 'PRESS UP // LOCK PATH' : 'LOWER SLOWLY // CHEST LEVEL';
    case 'LUNGE':
      return s > 0 ? 'STEP & LOWER // 90° KNEE' : 'PUSH FRONT HEEL // SWITCH';
    default:
      return 'CONTROLLED REP // STEADY TEMPO';
  }
}

export const ExerciseDemoModal: React.FC<ExerciseDemoModalProps> = ({
  visible,
  exercise,
  onClose,
}) => {
  const [playing, setPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1.0>(1.0);
  const [phase, setPhase] = useState(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (!visible) return;
    setPlaying(true);
    setSpeed(1.0);
    setPhase(0);
    lastTimeRef.current = Date.now();
  }, [visible, exercise?.id]);

  useEffect(() => {
    if (!visible || !playing) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = () => {
      const now = Date.now();
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      setPhase((prev) => (prev + dt * 0.55 * speed) % 1);
      rafRef.current = requestAnimationFrame(tick);
    };
    lastTimeRef.current = Date.now();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [visible, playing, speed]);

  if (!exercise) return null;

  const wave = (Math.sin(phase * Math.PI * 2) + 1) / 2; // 0..1
  const animType = exercise.animType;

  // Compute cyber-athlete joint coordinates inside 220x160 SVG canvas
  let headX = 110;
  let headY = 32;
  let neckX = 110;
  let neckY = 46;
  let hipX = 110;
  let hipY = 90;
  let handLX = 85;
  let handLY = 76;
  let handRX = 135;
  let handRY = 76;
  let footLX = 92;
  let footLY = 142;
  let footRX = 128;
  let footRY = 142;
  let kneeLX = 94;
  let kneeLY = 116;
  let kneeRX = 126;
  let kneeRY = 116;

  if (animType === 'SQUAT') {
    const drop = wave * 28;
    headY = 32 + drop;
    neckY = 46 + drop;
    hipY = 90 + drop;
    hipX = 110 - wave * 12;
    kneeLX = 90 + wave * 10;
    kneeLY = 116 + drop * 0.35;
    kneeRX = 130 + wave * 6;
    kneeRY = 116 + drop * 0.35;
    handLX = 88 + wave * 28;
    handLY = 74 + drop * 0.4;
    handRX = 132 + wave * 20;
    handRY = 74 + drop * 0.4;
  } else if (animType === 'PUSHUP' || animType === 'PLANK') {
    const dip = animType === 'PUSHUP' ? wave * 20 : Math.sin(phase * Math.PI * 4) * 2;
    headX = 166;
    headY = 82 + dip;
    neckX = 152;
    neckY = 88 + dip;
    hipX = 100;
    hipY = 104 + dip * 0.55;
    footLX = 46;
    footLY = 124;
    footRX = 52;
    footRY = 124;
    kneeLX = 74;
    kneeLY = 114 + dip * 0.25;
    kneeRX = 78;
    kneeRY = 114 + dip * 0.25;
    handLX = 152;
    handLY = 124;
    handRX = 144;
    handRY = 124;
  } else if (animType === 'RUN') {
    const swing = Math.sin(phase * Math.PI * 2);
    headX = 116;
    headY = 32 - Math.abs(swing) * 4;
    neckX = 112;
    neckY = 46 - Math.abs(swing) * 4;
    hipX = 106;
    hipY = 88 - Math.abs(swing) * 4;
    kneeLX = 106 + swing * 22;
    kneeLY = 114 - Math.max(0, swing) * 10;
    kneeRX = 106 - swing * 22;
    kneeRY = 114 - Math.max(0, -swing) * 10;
    footLX = kneeLX - 10 + swing * 12;
    footLY = 140 - Math.max(0, swing) * 16;
    footRX = kneeRX - 10 - swing * 12;
    footRY = 140 - Math.max(0, -swing) * 16;
    handLX = 112 - swing * 22;
    handLY = 70;
    handRX = 112 + swing * 22;
    handRY = 70;
  } else if (animType === 'SWIM') {
    const stroke = Math.sin(phase * Math.PI * 2);
    headX = 162;
    headY = 74;
    neckX = 146;
    neckY = 78;
    hipX = 94;
    hipY = 84;
    kneeLX = 66;
    kneeLY = 86 + stroke * 6;
    kneeRX = 66;
    kneeRY = 82 - stroke * 6;
    footLX = 38;
    footLY = 88 + stroke * 10;
    footRX = 38;
    footRY = 80 - stroke * 10;
    handLX = 146 + stroke * 32;
    handLY = 76 + Math.cos(phase * Math.PI * 2) * 16;
    handRX = 146 - stroke * 32;
    handRY = 76 - Math.cos(phase * Math.PI * 2) * 16;
  } else if (animType === 'PRESS') {
    const lift = wave * 30;
    handLX = 84;
    handLY = 64 - lift;
    handRX = 136;
    handRY = 64 - lift;
  } else if (animType === 'ROW') {
    const pull = wave * 24;
    handLX = 136 - pull;
    handLY = 74;
    handRX = 142 - pull;
    handRY = 78;
  } else if (animType === 'LUNGE') {
    const dip = wave * 24;
    headY = 32 + dip * 0.7;
    neckY = 46 + dip * 0.7;
    hipY = 88 + dip * 0.7;
    kneeLX = 132;
    kneeLY = 114 + dip * 0.4;
    footLX = 136;
    footLY = 142;
    kneeRX = 82;
    kneeRY = 116 + dip * 0.85;
    footRX = 66;
    footRY = 142;
  } else if (animType === 'JUMPING_JACK') {
    const spread = wave * 24;
    handLX = 85 - spread * 0.6;
    handLY = 76 - spread * 1.6;
    handRX = 135 + spread * 0.6;
    handRY = 76 - spread * 1.6;
    kneeLX = 94 - spread * 0.5;
    footLX = 92 - spread;
    kneeRX = 126 + spread * 0.5;
    footRX = 128 + spread;
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.tag}>2D MOTION GUIDE // {exercise.facility}</Text>
              <Text style={styles.title}>{exercise.name}</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <X size={20} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>

          <View style={styles.stage}>
            <Svg width="100%" height={165} viewBox="0 0 220 160">
              {/* Subtle ground / floor line */}
              <Line
                x1="18"
                y1="144"
                x2="202"
                y2="144"
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="2"
                strokeDasharray="4 4"
              />
              {animType === 'SWIM' && (
                <Rect
                  x="16"
                  y="76"
                  width="188"
                  height="28"
                  rx="8"
                  fill="rgba(0,229,255,0.08)"
                />
              )}

              {/* Legs */}
              <Line x1={hipX} y1={hipY} x2={kneeLX} y2={kneeLY} stroke={COLORS.electricBlue} strokeWidth="5" strokeLinecap="round" />
              <Line x1={kneeLX} y1={kneeLY} x2={footLX} y2={footLY} stroke={COLORS.electricBlue} strokeWidth="5" strokeLinecap="round" />
              <Line x1={hipX} y1={hipY} x2={kneeRX} y2={kneeRY} stroke={COLORS.cyberCyan} strokeWidth="5" strokeLinecap="round" />
              <Line x1={kneeRX} y1={kneeRY} x2={footRX} y2={footRY} stroke={COLORS.cyberCyan} strokeWidth="5" strokeLinecap="round" />

              {/* Torso */}
              <Line x1={neckX} y1={neckY} x2={hipX} y2={hipY} stroke={COLORS.textPrimary} strokeWidth="6" strokeLinecap="round" />

              {/* Arms */}
              <Line x1={neckX} y1={neckY + 4} x2={handLX} y2={handLY} stroke={COLORS.electricBlue} strokeWidth="4.5" strokeLinecap="round" />
              <Line x1={neckX} y1={neckY + 4} x2={handRX} y2={handRY} stroke={COLORS.cyberCyan} strokeWidth="4.5" strokeLinecap="round" />

              {/* Head */}
              <Circle cx={headX} cy={headY} r="10" fill={COLORS.elevated} stroke={COLORS.cyberCyan} strokeWidth="2.5" />
            </Svg>

            <View style={styles.phasePill}>
              <Text style={styles.phaseText}>{getPhaseLabel(animType, phase)}</Text>
            </View>
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                setPlaying((p) => !p);
              }}
              style={styles.ctrlBtn}
            >
              {playing ? (
                <Pause size={15} color={COLORS.cyberCyan} />
              ) : (
                <Play size={15} color={COLORS.cyberCyan} />
              )}
              <Text style={styles.ctrlText}>{playing ? 'PAUSE' : 'PLAY'}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync();
                setSpeed((s) => (s === 1.0 ? 0.5 : 1.0));
              }}
              style={styles.ctrlBtn}
            >
              <Text style={styles.ctrlText}>SPEED: {speed.toFixed(1)}x</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cueBox}>
            <Text style={styles.cueLabel}>FORM CUE</Text>
            <Text style={styles.cueText}>{exercise.formCue}</Text>
          </View>

          <View style={styles.stepsBox}>
            <Text style={styles.cueLabel}>3-STEP GUIDE</Text>
            {exercise.steps.map((step, idx) => (
              <Text key={idx} style={styles.stepText}>
                {idx + 1}. {step}
              </Text>
            ))}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.82)',
    justifyContent: 'flex-end',
  },
  card: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADII.cardLg,
    borderTopRightRadius: RADII.cardLg,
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
  tag: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  title: {
    color: COLORS.textPrimary,
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  closeBtn: {
    padding: 6,
  },
  stage: {
    backgroundColor: COLORS.void,
    borderRadius: RADII.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 10,
    alignItems: 'center',
  },
  phasePill: {
    marginTop: 4,
    backgroundColor: COLORS.elevated,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  phaseText: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  ctrlBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.button,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    paddingVertical: 10,
  },
  ctrlText: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.mono,
    fontSize: 11,
    fontWeight: '700',
  },
  cueBox: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 4,
  },
  cueLabel: {
    color: COLORS.textMuted,
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
  cueText: {
    color: COLORS.textPrimary,
    fontSize: 13,
    lineHeight: 18,
  },
  stepsBox: {
    backgroundColor: COLORS.elevated,
    borderRadius: RADII.input,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 6,
    marginBottom: 8,
  },
  stepText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    lineHeight: 18,
  },
});
