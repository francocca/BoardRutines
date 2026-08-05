import { AnimatePresence, MotiText, MotiView } from 'moti';

import { styles } from './styles/Celebration.styles';

type Props = {
  visible: boolean;
  burstId: number;
};

export function Celebration({ visible, burstId }: Props) {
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
          <MotiView
            style={styles.glow}
            from={{ opacity: 0.9, scale: 0.2 }}
            animate={{ opacity: 0, scale: 2.4 }}
            transition={{ type: 'timing', duration: 550 }}
          />

          <MotiView
            from={{ opacity: 0, scale: 0.3 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            transition={{ type: 'spring', damping: 8, mass: 0.6 }}
          >
            <MotiText style={styles.star}>⭐</MotiText>
          </MotiView>
        </MotiView>
      )}
    </AnimatePresence>
  );
}
