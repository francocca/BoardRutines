import { MotiView } from 'moti';
import { Text, View } from 'react-native';

import { styles } from './styles/ProgressBar.styles';

type Props = {
  completed: number;
  total: number;
};

export function ProgressBar({ completed, total }: Props) {
  const ratio = total === 0 ? 0 : completed / total;

  return (
    <View style={styles.wrapper}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>Progreso de hoy</Text>
        <Text style={styles.count}>
          {completed}/{total}
        </Text>
      </View>
      <View style={styles.track}>
        <MotiView
          animate={{ width: `${ratio * 100}%` }}
          transition={{ type: 'timing', duration: 350 }}
          style={styles.fill}
        />
      </View>
    </View>
  );
}
