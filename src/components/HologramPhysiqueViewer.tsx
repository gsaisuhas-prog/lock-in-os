import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  Ellipse,
  Line,
  LinearGradient,
  Path,
  Polygon,
  Rect,
  Stop,
} from 'react-native-svg';
import { COLORS, FONTS, RADII } from '../theme';
import { BodyCompositionTier, ExerciseAnimType, WorkoutPlan } from '../types';

interface HologramPhysiqueViewerProps {
  tier: BodyCompositionTier;
  awakened?: boolean;
  height?: number;
}

export const HologramPhysiqueViewer: React.FC<HologramPhysiqueViewerProps> = ({
  tier,
  awakened = false,
  height = 190,
}) => {
  const [angleDeg, setAngleDeg] = useState(18);
  const [scanPhase, setScanPhase] = useState(0);
  const draggingRef = useRef(false);

  useEffect(() => {
    let rafId: number;
    const tick = () => {
      setScanPhase((p) => (p + 0.025) % 1);
      if (!draggingRef.current) {
        setAngleDeg((a) => (a + 0.55) % 360);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        draggingRef.current = true;
      },
      onPanResponderMove: (_, gesture) => {
        setAngleDeg((a) => (a + gesture.dx * 0.45 + 360) % 360);
      },
      onPanResponderRelease: () => {
        draggingRef.current = false;
      },
      onPanResponderTerminate: () => {
        draggingRef.current = false;
      },
    })
  ).current;

  const scaleWidth =
    tier === 'HIGHER_BF_BROAD'
      ? 1.26
      : tier === 'SKINNY_FAT_RECOMP'
      ? 1.08
      : tier === 'ATHLETIC_BALANCED'
      ? 1.0
      : 0.88;

  const accent = awakened ? COLORS.cyberCyan : COLORS.electricBlue;
  const rad = (angleDeg * Math.PI) / 180;
  // Perspective foreshortening as the hologram rotates around Y
  const persp = 0.45 + 0.55 * Math.abs(Math.cos(rad));
  const shoulderHalf = 28 * scaleWidth * persp;
  const waistHalf =
    (tier === 'HIGHER_BF_BROAD' ? 24 : tier === 'SKINNY_FAT_RECOMP' ? 21 : 17) *
    persp;
  const scanY = 20 + scanPhase * 140;

  return (
    <View style={[styles.holoWrap, { height }]} {...panResponder.panHandlers}>
      <Svg width="100%" height="100%" viewBox="0 0 220 180">
        <Defs>
          <LinearGradient id="holoBodyGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={accent} stopOpacity="0.45" />
            <Stop offset="1" stopColor={COLORS.electricBlue} stopOpacity="0.12" />
          </LinearGradient>
        </Defs>

        {/* Hologram emitter rings */}
        <Ellipse
          cx="110"
          cy="158"
          rx="62"
          ry="11"
          fill="none"
          stroke={accent}
          strokeWidth="1.4"
          opacity={0.65}
        />
        <Ellipse
          cx="110"
          cy="158"
          rx="38"
          ry="6"
          fill="none"
          stroke={COLORS.cyberCyan}
          strokeWidth="1"
          opacity={0.4}
        />

        {/* Head */}
        <Circle
          cx="110"
          cy="34"
          r="13"
          fill="url(#holoBodyGrad)"
          stroke={accent}
          strokeWidth="2"
        />

        {/* Torso with dynamic 3D rotation perspective */}
        <Polygon
          points={`${110 - shoulderHalf},54 ${110 + shoulderHalf},54 ${
            110 + waistHalf
          },102 ${110 - waistHalf},102`}
          fill="url(#holoBodyGrad)"
          stroke={accent}
          strokeWidth="2"
        />

        {/* Center spine wireframe line */}
        <Line
          x1="110"
          y1="48"
          x2="110"
          y2="102"
          stroke={COLORS.cyberCyan}
          strokeWidth="1.2"
          strokeDasharray="3 3"
          opacity={0.75}
        />

        {/* Arms */}
        <Line
          x1={110 - shoulderHalf - 2}
          y1="57"
          x2={110 - shoulderHalf - 10 * persp}
          y2="100"
          stroke={accent}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <Line
          x1={110 + shoulderHalf + 2}
          y1="57"
          x2={110 + shoulderHalf + 10 * persp}
          y2="100"
          stroke={accent}
          strokeWidth="5"
          strokeLinecap="round"
        />

        {/* Legs */}
        <Rect
          x={110 - waistHalf + 2}
          y="104"
          width={Math.max(8, 13 * persp)}
          height="48"
          rx="5"
          fill="url(#holoBodyGrad)"
          stroke={accent}
          strokeWidth="1.6"
        />
        <Rect
          x={110 + waistHalf - Math.max(8, 13 * persp) - 2}
          y="104"
          width={Math.max(8, 13 * persp)}
          height="48"
          rx="5"
          fill="url(#holoBodyGrad)"
          stroke={accent}
          strokeWidth="1.6"
        />

        {/* Animated Fresnel scanline */}
        <Line
          x1="44"
          y1={scanY}
          x2="176"
          y2={scanY}
          stroke={COLORS.cyberCyan}
          strokeWidth="1.5"
          opacity={0.75}
        />
      </Svg>

      <View style={styles.holoOverlay}>
        <Text style={styles.holoBadge}>
          HOLOGRAM // {tier.replace(/_/g, ' ')} • {Math.round(angleDeg)}° // DRAG
        </Text>
      </View>
    </View>
  );
};

export const AriseBannerSvg: React.FC<{
  theme: WorkoutPlan['bannerTheme'];
  title: string;
  subtitle: string;
}> = ({ theme, title, subtitle }) => {
  const accent =
    theme === 'AWAKENED'
      ? COLORS.cyberCyan
      : theme === 'SWIMMING'
      ? '#38BDF8'
      : theme === 'GYM'
      ? COLORS.electricBlue
      : '#818CF8';

  return (
    <View style={[styles.bannerBox, { borderColor: accent }]}>
      <Svg width="100%" height={78} viewBox="0 0 360 78" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="ariseGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#0A0A0C" />
            <Stop offset="0.6" stopColor="#12121A" />
            <Stop offset="1" stopColor={accent} stopOpacity="0.28" />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="360" height="78" fill="url(#ariseGrad)" />
        {/* Cel-shaded cyber-anime speed lines */}
        <Polygon points="240,0 290,0 260,78 210,78" fill={accent} opacity="0.10" />
        <Polygon points="300,0 330,0 295,78 265,78" fill={accent} opacity="0.18" />
        <Path
          d="M 310 18 L 326 38 L 316 38 L 328 62 L 302 36 L 312 36 Z"
          fill={accent}
          opacity="0.7"
        />
      </Svg>
      <View style={styles.bannerContent}>
        <Text style={[styles.bannerTag, { color: accent }]}>
          ARISE // {theme} PROTOCOL
        </Text>
        <Text style={styles.bannerTitle}>{title}</Text>
        <Text style={styles.bannerSub}>{subtitle}</Text>
      </View>
    </View>
  );
};

export const ExerciseSvgIcon: React.FC<{ type: ExerciseAnimType }> = ({ type }) => {
  const color = type === 'RUN' || type === 'SWIM' ? COLORS.cyberCyan : COLORS.electricBlue;
  return (
    <View style={styles.iconBox}>
      <Svg width={28} height={28} viewBox="0 0 28 28">
        <Circle cx="14" cy="14" r="12" fill="rgba(0,122,255,0.12)" stroke={color} strokeWidth="1.4" />
        {type === 'RUN' ? (
          <Path d="M10 19 L13 13 L17 15 L20 9" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : type === 'SWIM' ? (
          <Path d="M6 16 Q10 12 14 16 T22 16" stroke={color} strokeWidth="2" fill="none" strokeLinecap="round" />
        ) : (
          <Path d="M8 14 H20 M10 10 V18 M18 10 V18" stroke={color} strokeWidth="2" strokeLinecap="round" />
        )}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  holoWrap: {
    borderRadius: RADII.card,
    backgroundColor: COLORS.void,
    borderWidth: 1,
    borderColor: COLORS.borderStrong,
    overflow: 'hidden',
    position: 'relative',
  },
  holoOverlay: {
    position: 'absolute',
    bottom: 8,
    left: 10,
    backgroundColor: 'rgba(10,10,12,0.8)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  holoBadge: {
    color: COLORS.cyberCyan,
    fontFamily: FONTS.mono,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  bannerBox: {
    borderRadius: RADII.card,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 78,
    justifyContent: 'center',
  },
  bannerContent: {
    position: 'absolute',
    left: 14,
    right: 54,
  },
  bannerTag: {
    fontFamily: FONTS.mono,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  bannerTitle: {
    color: COLORS.textPrimary,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  bannerSub: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 2,
  },
  iconBox: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
