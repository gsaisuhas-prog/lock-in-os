import React, { useEffect, useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, View } from 'react-native';
import { GLView, ExpoWebGLRenderingContext } from 'expo-gl';
import * as THREE from 'three';
import Svg, {
  Circle,
  Defs,
  Ellipse,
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
  const [webglError, setWebglError] = useState(false);
  const [svgAngle, setSvgAngle] = useState(0);
  const rotYRef = useRef(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        rotYRef.current += gesture.dx * 0.015;
        setSvgAngle((a) => (a + gesture.dx * 0.6) % 360);
      },
    })
  ).current;

  const scaleWidth =
    tier === 'HIGHER_BF_BROAD'
      ? 1.24
      : tier === 'SKINNY_FAT_RECOMP'
      ? 1.08
      : tier === 'ATHLETIC_BALANCED'
      ? 1.02
      : 0.9;

  const onContextCreate = (gl: ExpoWebGLRenderingContext) => {
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas: {
          width: gl.drawingBufferWidth,
          height: gl.drawingBufferHeight,
          style: {},
          addEventListener: () => {},
          removeEventListener: () => {},
          clientHeight: gl.drawingBufferHeight,
        } as unknown as HTMLCanvasElement,
        context: gl as unknown as WebGLRenderingContext,
      });
      renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
      renderer.setClearColor(0x0a0a0c, 1);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        45,
        gl.drawingBufferWidth / gl.drawingBufferHeight,
        0.1,
        100
      );
      camera.position.set(0, 0.2, 4.2);

      const uniforms = {
        uTime: { value: 0 },
        uColor: {
          value: new THREE.Color(awakened ? '#00E5FF' : '#007AFF'),
        },
      };

      const mat = new THREE.ShaderMaterial({
        uniforms,
        transparent: true,
        wireframe: false,
        vertexShader: `
          varying vec3 vNormal;
          varying vec3 vPos;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            vPos = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform vec3 uColor;
          varying vec3 vNormal;
          varying vec3 vPos;
          void main() {
            float fresnel = pow(1.0 - abs(vNormal.z), 2.0);
            float scan = 0.5 + 0.5 * sin(vPos.y * 28.0 - uTime * 4.0);
            float alpha = clamp(fresnel * 0.85 + scan * 0.22, 0.15, 0.95);
            gl_FragColor = vec4(uColor * (0.75 + scan * 0.45), alpha);
          }
        `,
      });

      const group = new THREE.Group();
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 18, 18), mat);
      head.position.y = 1.05;
      group.add(head);

      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42 * scaleWidth, 0.32 * scaleWidth, 1.0, 18),
        mat
      );
      torso.position.y = 0.28;
      group.add(torso);

      const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.95, 12), mat);
      legL.position.set(-0.2 * scaleWidth, -0.7, 0);
      group.add(legL);

      const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.95, 12), mat);
      legR.position.set(0.2 * scaleWidth, -0.7, 0);
      group.add(legR);

      scene.add(group);

      const animate = () => {
        uniforms.uTime.value += 0.03;
        group.rotation.y = rotYRef.current + uniforms.uTime.value * 0.35;
        renderer.render(scene, camera);
        gl.endFrameEXP();
        rafRef.current = requestAnimationFrame(animate);
      };
      animate();
    } catch {
      setWebglError(true);
    }
  };

  return (
    <View
      style={[styles.holoWrap, { height }]}
      {...panResponder.panHandlers}
    >
      {!webglError ? (
        <GLView style={StyleSheet.absoluteFill} onContextCreate={onContextCreate} />
      ) : (
        <Svg width="100%" height="100%" viewBox="0 0 200 180">
          <Ellipse
            cx="100"
            cy="158"
            rx="56"
            ry="10"
            fill="none"
            stroke={COLORS.cyberCyan}
            strokeWidth="1.5"
            opacity={0.6}
          />
          <Circle
            cx="100"
            cy="34"
            r="14"
            fill="rgba(0,229,255,0.16)"
            stroke={COLORS.cyberCyan}
            strokeWidth="2"
          />
          <Polygon
            points={`${100 - 28 * scaleWidth},54 ${100 + 28 * scaleWidth},54 ${100 + 20 * scaleWidth},104 ${100 - 20 * scaleWidth},104`}
            fill="rgba(0,122,255,0.2)"
            stroke={COLORS.cyberCyan}
            strokeWidth="2"
          />
          <Rect x="80" y="106" width="14" height="46" rx="6" fill="rgba(0,229,255,0.18)" stroke={COLORS.electricBlue} strokeWidth="1.5" />
          <Rect x="106" y="106" width="14" height="46" rx="6" fill="rgba(0,229,255,0.18)" stroke={COLORS.electricBlue} strokeWidth="1.5" />
        </Svg>
      )}
      <View style={styles.holoOverlay}>
        <Text style={styles.holoBadge}>
          HOLOGRAM // {tier.replace(/_/g, ' ')} {webglError ? `(${Math.round(svgAngle)}°)` : '// DRAG TO ROTATE'}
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
