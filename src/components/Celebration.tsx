import { AnimatePresence, MotiText, MotiView } from 'moti';
import { useMemo } from 'react';
import { StyleSheet } from 'react-native';

const ANIMAL_FACES = ['🐶', '🐱', '🐰', '🐼', '🦊', '🐨', '🐸', '🐵'];
const PARTICLE_EMOJIS = ['🎉', '✨', '⭐', '🌟', '🎊'];
const PARTICLE_COUNT = 8;

type Props = {
  visible: boolean;
  burstId: number;
};

export function Celebration({ visible, burstId }: Props) {
  const animal = useMemo(
    () => ANIMAL_FACES[Math.floor(Math.random() * ANIMAL_FACES.length)],
    [burstId]
  );

  const particles = useMemo(
    () =>
      Array.from({ length: PARTICLE_COUNT }).map((_, i) => {
        const angle = (Math.PI * 2 * i) / PARTICLE_COUNT + Math.random() * 0.4;
        const distance = 44 + Math.random() * 20;
        return {
          key: i,
          emoji: PARTICLE_EMOJIS[Math.floor(Math.random() * PARTICLE_EMOJIS.length)],
          dx: Math.cos(angle) * distance,
          dy: Math.sin(angle) * distance,
        };
      }),
    [burstId]
  );

  return (
    <AnimatePresence>
      {visible && (
        <MotiView
          key={burstId}
          style={styles.overlay}
          pointerEvents="none"
          from={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: 'timing', duration: 150 }}
        >
          {particles.map((p) => (
            <MotiText
              key={p.key}
              style={styles.particle}
              from={{ opacity: 1, scale: 0.4, translateX: 0, translateY: 0 }}
              animate={{ opacity: 0, scale: 1, translateX: p.dx, translateY: p.dy }}
              transition={{ type: 'timing', duration: 750 }}
            >
              {p.emoji}
            </MotiText>
          ))}

          <MotiView
            from={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', damping: 8, mass: 0.6 }}
          >
            <MotiText style={styles.animal}>{animal}</MotiText>
          </MotiView>
        </MotiView>
      )}
    </AnimatePresence>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  particle: {
    position: 'absolute',
    fontSize: 20,
  },
  animal: {
    fontSize: 40,
  },
});
