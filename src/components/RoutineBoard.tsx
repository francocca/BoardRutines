import { useRouter } from 'expo-router';
import { AnimatePresence, MotiView } from 'moti';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Celebration } from '@/components/Celebration';
import { Palette, Radius } from '@/constants/theme';
import { useScreenMetrics } from '@/hooks/useScreenMetrics';
import { pickTaskEmoji } from '@/lib/taskIcon';
import { Routine, useAppStore } from '@/store/useAppStore';

import { styles } from './styles/RoutineBoard.styles';

const BOARD_BACKGROUND = require('@/assets/images/backgroundImageTabRoutines.png');
// Alto/ancho reales del archivo — se usa para repetir el mosaico sin
// estirar/deformar la imagen, sin importar cuántas rutinas haya.
const BOARD_BACKGROUND_ASPECT = 1024 / 761;

type Props = {
  routines: Routine[];
  isParent: boolean;
  onToggle: (routineId: string) => void;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

/**
 * Todas las medidas del tablero (nodo, camino, tipografía, separaciones)
 * se derivan del ancho real disponible, manteniendo las proporciones del
 * diseño original (pensado para un nodo de 64px en un tablero de 300px).
 * Nada de breakpoints fijos: en una pantalla más ancha, `boardWidth` crece
 * y todo lo demás escala con `s` a partir de ahí.
 */
function computeSizes(availableWidth: number) {
  const boardWidth = Math.max(240, availableWidth);
  const nodeSize = clamp(boardWidth * (80 / 300), 70, 116);
  const s = nodeSize / 64;
  const nodeR = nodeSize / 2;
  const margin = 56 * s;

  return {
    boardWidth,
    nodeSize,
    nodeR,
    colLeft: margin,
    colRight: boardWidth - margin,
    rowHeight: 120 * s,
    topPad: 56 * s,
    bottomPad: 40 * s,
    borderWidth: 4 * s,
    nodeRadius: Radius.pill,
    glowInset: 12 * s,
    glowExtra: 24 * s,
    shineLeft: 8 * s,
    shineTop: 6 * s,
    shineW: 18 * s,
    shineH: 12 * s,
    shineRadius: 8 * s,
    emojiSize: nodeSize * 0.72,
    badgeSize: 16 * s,
    ribbonTop: nodeSize + 4 * s,
    ribbonLeftOffset: -20 * s,
    ribbonWidth: nodeSize + 40 * s,
    ribbonRadius: Radius.small * s,
    ribbonPaddingV: 3 * s,
    ribbonTimeSize: 9 * s,
    ribbonTextSize: 10 * s,
    ribbonTextMaxWidth: nodeSize + 32 * s,
    actionsTop: -10 * s,
    actionsLeft: -10 * s,
    actionsGap: 4 * s,
    actionButtonSize: 24 * s,
    actionButtonBorderWidth: 1 * s,
    actionIconSize: 12 * s,
    avatarFontSize: 40 * s,
    // Centra el avatar en el punto medio entre la esquina inferior
    // izquierda del nodo y la esquina superior izquierda del ribbon, para
    // que tape lo menos posible la imagen de la tarea.
    avatarWrapperDX: -(2 * nodeR + 10 * s),
    avatarWrapperDY: 2 * s,
    pathStrokeOuter: 14 * s,
    pathStrokeInner: 7 * s,
    pathDash: `${2 * s} ${16 * s}`,
  };
}

function buildPathD(count: number, nodeX: (index: number) => number, nodeY: (index: number) => number) {
  if (count < 2) return '';
  let d = `M ${nodeX(0)} ${nodeY(0)}`;
  for (let i = 1; i < count; i++) {
    const x1 = nodeX(i - 1);
    const y1 = nodeY(i - 1);
    const x2 = nodeX(i);
    const y2 = nodeY(i);
    const midY = (y1 + y2) / 2;
    d += ` C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
  }
  return d;
}

export function RoutineBoard({ routines, isParent, onToggle }: Props) {
  const router = useRouter();
  const deleteRoutine = useAppStore((state) => state.deleteRoutine);
  const scrollRef = useRef<ScrollView>(null);
  const [celebration, setCelebration] = useState({ routineId: '', burstId: 0 });
  const hideTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [showAllDone, setShowAllDone] = useState(false);
  const wasAllCompleted = useRef(false);
  const allDoneTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Editar/eliminar solo se muestran para la tarea que se mantiene
  // presionada — cualquier otro toque la vuelve a ocultar.
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // El tablero ocupa todo el ancho disponible de su contenedor (que ya no
  // tiene padding lateral) para que el fondo llegue de borde a borde; los
  // nodos igual quedan con aire gracias a su propio margen (colLeft/colRight).
  const { width: windowWidth } = useScreenMetrics();
  const sizes = useMemo(() => computeSizes(windowWidth), [windowWidth]);
  const { boardWidth, nodeR, colLeft, colRight, topPad, rowHeight, bottomPad } = sizes;

  const nodeX = (index: number) => (index % 2 === 0 ? colLeft : colRight);
  const nodeY = (index: number) => topPad + index * rowHeight;

  useEffect(() => () => {
    if (hideTimeout.current) clearTimeout(hideTimeout.current);
  }, []);

  const currentIndex = useMemo(() => {
    const idx = routines.findIndex((r) => !r.completedToday);
    return idx === -1 ? routines.length - 1 : idx;
  }, [routines]);

  const allCompleted = routines.length > 0 && routines.every((r) => r.completedToday);

  useEffect(() => {
    if (allCompleted && !wasAllCompleted.current) {
      setShowAllDone(true);
      if (allDoneTimeout.current) clearTimeout(allDoneTimeout.current);
      allDoneTimeout.current = setTimeout(() => setShowAllDone(false), 2800);
    }
    wasAllCompleted.current = allCompleted;
  }, [allCompleted]);

  useEffect(() => () => {
    if (allDoneTimeout.current) clearTimeout(allDoneTimeout.current);
  }, []);

  const boardHeight = useMemo(
    () => (routines.length === 0 ? 0 : topPad + (routines.length - 1) * rowHeight + nodeR + bottomPad),
    [routines.length, topPad, rowHeight, nodeR, bottomPad]
  );

  const pathD = useMemo(
    () => buildPathD(routines.length, nodeX, nodeY),
    [routines.length, colLeft, colRight, topPad, rowHeight]
  );

  const bgTileHeight = boardWidth * BOARD_BACKGROUND_ASPECT;
  const bgTileCount = boardHeight > 0 ? Math.ceil(boardHeight / bgTileHeight) : 0;

  const avatarX = useSharedValue(nodeX(0));
  const avatarY = useSharedValue(nodeY(0));
  const hop = useSharedValue(0);

  useEffect(() => {
    hop.value = withRepeat(
      withSequence(
        withTiming(-10, { duration: 420 }),
        withTiming(0, { duration: 420 })
      ),
      -1,
      true
    );
    // Runs once; the hop keeps looping independently of position changes below.
  }, [hop]);

  useEffect(() => {
    if (currentIndex < 0) return;
    avatarX.value = withTiming(nodeX(currentIndex), { duration: 500 });
    avatarY.value = withTiming(nodeY(currentIndex), { duration: 500 });

    scrollRef.current?.scrollTo({
      y: Math.max(0, nodeY(currentIndex) - 180),
      animated: true,
    });
  }, [currentIndex, avatarX, avatarY, colLeft, colRight, topPad, rowHeight]);

  const avatarPositionStyle = useAnimatedStyle(() => ({
    left: avatarX.value + sizes.avatarWrapperDX,
    top: avatarY.value + sizes.avatarWrapperDY,
  }));

  const avatarHopStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hop.value }, { rotate: `${hop.value * 0.6}deg` }],
  }));

  const handleToggle = (routine: Routine, index: number) => {
    const isLocked = !routine.completedToday && index !== currentIndex;
    if (isLocked) {
      Alert.alert(
        'Todavía no puedes',
        'Primero completa las rutinas anteriores en orden.'
      );
      return;
    }

    if (!routine.completedToday) {
      if (hideTimeout.current) clearTimeout(hideTimeout.current);
      setCelebration((prev) => ({ routineId: routine.id, burstId: prev.burstId + 1 }));
      hideTimeout.current = setTimeout(() => {
        setCelebration((prev) => ({ ...prev, routineId: '' }));
      }, 900);
    }
    onToggle(routine.id);
  };

  // Si hay una tarea con editar/eliminar visibles, el primer toque (en esa
  // misma tarea o en cualquier otra) solo las oculta, sin completar nada.
  const handlePress = (routine: Routine, index: number) => {
    if (selectedId) {
      setSelectedId(null);
      return;
    }
    handleToggle(routine, index);
  };

  const handleLongPress = (routine: Routine) => {
    if (!isParent) return;
    setSelectedId(routine.id);
  };

  const handleDelete = (routine: Routine) => {
    Alert.alert('Eliminar rutina', `¿Quieres eliminar "${routine.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Eliminar',
        style: 'destructive',
        onPress: () => {
          setSelectedId(null);
          deleteRoutine(routine.id).catch((err) => {
            console.error('deleteRoutine error:', err);
            Alert.alert('Ocurrió un error', 'No se pudo eliminar la rutina. Intenta de nuevo.');
          });
        },
      },
    ]);
  };

  if (routines.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>Aún no tienes rutinas. ¡Agrega la primera! 👇</Text>
      </View>
    );
  }

  return (
    <View style={styles.scroll}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        contentContainerStyle={{ width: boardWidth, alignSelf: 'center', height: boardHeight }}
        showsVerticalScrollIndicator={false}
      >
        <View style={[StyleSheet.absoluteFill, styles.boardBackground]}>
        {Array.from({ length: bgTileCount }).map((_, i) => (
          <Image
            key={i}
            source={BOARD_BACKGROUND}
            style={{ width: boardWidth, height: bgTileHeight }}
            resizeMode="cover"
          />
        ))}
        <View style={[StyleSheet.absoluteFill, styles.boardBackgroundOverlay]} />
      </View>

      <Svg width={boardWidth} height={boardHeight} style={StyleSheet.absoluteFill}>
        <Path d={pathD} stroke={Palette.border} strokeWidth={sizes.pathStrokeOuter} strokeLinecap="round" fill="none" />
        <Path
          d={pathD}
          stroke="#FFFFFF"
          strokeWidth={sizes.pathStrokeInner}
          strokeLinecap="round"
          strokeDasharray={sizes.pathDash}
          fill="none"
        />
      </Svg>

      {routines.map((routine, index) => {
        const colors = Palette[routine.color];
        const state = routine.completedToday ? 'done' : index === currentIndex ? 'current' : 'locked';
        const nodeSoft = state === 'done' ? Palette.green.soft : colors.soft;
        const nodeAccent = state === 'done' ? Palette.success : colors.accent;
        const x = nodeX(index);
        const y = nodeY(index);

        return (
          <View
            key={routine.id}
            style={{
              position: 'absolute',
              left: x - nodeR,
              top: y - nodeR,
              width: sizes.nodeSize,
              height: sizes.nodeSize,
            }}
          >
            {state === 'current' && (
              <MotiView
                style={[
                  styles.glow,
                  {
                    backgroundColor: colors.accent,
                    left: -sizes.glowInset,
                    top: -sizes.glowInset,
                    width: sizes.nodeSize + sizes.glowExtra,
                    height: sizes.nodeSize + sizes.glowExtra,
                    borderRadius: sizes.nodeRadius + sizes.glowInset,
                  },
                ]}
                from={{ opacity: 0.55, scale: 1 }}
                animate={{ opacity: 0.15, scale: 1.35 }}
                transition={{ type: 'timing', duration: 900, loop: true }}
              />
            )}

            <Celebration visible={celebration.routineId === routine.id} burstId={celebration.burstId} />

            <Pressable
              onPress={() => handlePress(routine, index)}
              onLongPress={() => handleLongPress(routine)}
              style={[
                styles.node,
                {
                  width: sizes.nodeSize,
                  height: sizes.nodeSize,
                  borderRadius: sizes.nodeRadius,
                  borderWidth: sizes.borderWidth,
                  backgroundColor: nodeSoft,
                  borderColor: nodeAccent,
                },
                state === 'locked' && styles.nodeLocked,
              ]}
            >
              <View
                style={[
                  styles.shine,
                  {
                    left: sizes.shineLeft,
                    top: sizes.shineTop,
                    width: sizes.shineW,
                    height: sizes.shineH,
                    borderRadius: sizes.shineRadius,
                  },
                ]}
              />
              {routine.photoUri ? (
                <Image source={{ uri: routine.photoUri }} style={styles.photo} />
              ) : (
                <Text style={{ fontSize: sizes.emojiSize }}>
                  {pickTaskEmoji(routine.name, routine.id)}
                </Text>
              )}
              {state === 'locked' && (
                <Text style={{ position: 'absolute', fontSize: sizes.badgeSize }}>🔒</Text>
              )}
            </Pressable>

            <View
              style={[
                styles.ribbon,
                {
                  top: sizes.ribbonTop,
                  left: sizes.ribbonLeftOffset,
                  width: sizes.ribbonWidth,
                  borderRadius: sizes.ribbonRadius,
                  paddingVertical: sizes.ribbonPaddingV,
                  backgroundColor: nodeAccent,
                },
              ]}
            >
              <Text style={[styles.ribbonTime, { fontSize: sizes.ribbonTimeSize }]}>{routine.time}</Text>
              <Text
                style={[styles.ribbonText, { fontSize: sizes.ribbonTextSize, maxWidth: sizes.ribbonTextMaxWidth }]}
                numberOfLines={1}
              >
                {routine.name}
              </Text>
            </View>

            {isParent && selectedId === routine.id && (
              <View
                style={[
                  styles.actionsRow,
                  { top: sizes.actionsTop, left: sizes.actionsLeft, gap: sizes.actionsGap },
                ]}
              >
                <Pressable
                  style={[
                    styles.actionButton,
                    {
                      width: sizes.actionButtonSize,
                      height: sizes.actionButtonSize,
                      borderWidth: sizes.actionButtonBorderWidth,
                    },
                  ]}
                  onPress={() => {
                    setSelectedId(null);
                    router.push({ pathname: '/edit-routine', params: { id: routine.id } });
                  }}
                  hitSlop={6}
                >
                  <Text style={{ fontSize: sizes.actionIconSize }}>✏️</Text>
                </Pressable>
                <Pressable
                  style={[
                    styles.actionButton,
                    {
                      width: sizes.actionButtonSize,
                      height: sizes.actionButtonSize,
                      borderWidth: sizes.actionButtonBorderWidth,
                    },
                  ]}
                  onPress={() => handleDelete(routine)}
                  hitSlop={6}
                >
                  <Text style={{ fontSize: sizes.actionIconSize }}>🗑️</Text>
                </Pressable>
              </View>
            )}
          </View>
        );
      })}

      <Animated.View
        style={[
          styles.avatarWrapper,
          { width: sizes.nodeSize, height: sizes.nodeSize },
          avatarPositionStyle,
        ]}
      >
        <Animated.Text style={[{ fontSize: sizes.avatarFontSize }, avatarHopStyle]}>🧒</Animated.Text>
      </Animated.View>
    </ScrollView>

      <AnimatePresence>
        {showAllDone && (
          <MotiView
            style={styles.allDoneOverlay}
            from={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ type: 'timing', duration: 250 }}
          >
            <MotiView
              from={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', damping: 9 }}
              style={styles.allDoneCard}
            >
              <Text style={styles.allDoneEmoji}>🎉</Text>
              <Text style={styles.allDoneTitle}>¡Lo lograste!</Text>
              <Text style={styles.allDoneSubtitle}>Completaste todas tus rutinas de hoy</Text>
            </MotiView>
          </MotiView>
        )}
      </AnimatePresence>
    </View>
  );
}
