import { Colors } from '@/constants/colors/colors';
import { SquadData, SquadGroup } from '@/types/team_info';
import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import SquadTable from './squad_table/squad_table';

function SkeletonBlock({
  width,
  height,
  opacity,
}: {
  width: number | `${number}%`;
  height: number;
  opacity: Animated.Value;
}) {
  return (
    <Animated.View style={[styles.skeletonBlock, { width, height, opacity }]} />
  );
}

function SquadLoading() {
  const opacity = useRef(new Animated.Value(0.4)).current;
  const { width } = useWindowDimensions();
  const compact = width < 360;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 850,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.4,
          duration: 850,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();
    return () => animation.stop();
  }, [opacity]);

  const renderRows = (count: number, offset = 0) =>
    Array.from({ length: count }, (_, index) => (
      <View key={index + offset} style={styles.skeletonPlayerRow}>
        <View style={styles.skeletonNumber}>
          <SkeletonBlock width={22} height={22} opacity={opacity} />
        </View>

        <View style={styles.skeletonPlayerInfo}>
          <SkeletonBlock
            width={index % 3 === 0 ? '58%' : index % 2 === 0 ? '72%' : '64%'}
            height={12}
            opacity={opacity}
          />
          <SkeletonBlock width="35%" height={7} opacity={opacity} />
        </View>

        <View style={styles.skeletonStat}>
          <SkeletonBlock width={23} height={10} opacity={opacity} />
        </View>

        <View style={styles.skeletonStat}>
          <SkeletonBlock
            width={compact ? 24 : 28}
            height={10}
            opacity={opacity}
          />
        </View>
      </View>
    ));

  return (
    <View style={styles.container}>
      <View style={styles.tableCard}>
        <View style={styles.tableTitle}>
          <View style={styles.titleAccent} />

          <SkeletonBlock
            width={compact ? 125 : 155}
            height={16}
            opacity={opacity}
          />

          <View style={styles.playerBadge}>
            <SkeletonBlock width={14} height={11} opacity={opacity} />
          </View>
        </View>

        <View style={styles.header}>
          <View style={styles.header_num}>
            <SkeletonBlock width={10} height={9} opacity={opacity} />
          </View>

          <View style={styles.header_name}>
            <SkeletonBlock width={65} height={9} opacity={opacity} />
          </View>

          <View style={styles.header_stat}>
            <SkeletonBlock width={27} height={9} opacity={opacity} />
          </View>

          <View style={styles.header_stat}>
            <SkeletonBlock width={27} height={9} opacity={opacity} />
          </View>
        </View>

        <View style={styles.skeletonGroup}>
          <SkeletonBlock width="35%" height={11} opacity={opacity} />
          <SkeletonBlock width={20} height={9} opacity={opacity} />
        </View>

        {renderRows(5)}

        <View style={styles.skeletonGroup}>
          <SkeletonBlock width="28%" height={11} opacity={opacity} />
          <SkeletonBlock width={20} height={9} opacity={opacity} />
        </View>

        {renderRows(3, 5)}
      </View>
    </View>
  );
}

export default function SquadTeam({
  squad,
  loading = false,
}: {
  squad?: SquadData;
  loading?: boolean;
}) {
  if (loading) {
    return <SquadLoading />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.tableCard}>
        <View style={styles.tableTitle}>
          <View style={styles.titleAccent} />
          <Text style={styles.tableTitleText}>Plantel profesional</Text>
          <View style={styles.playerBadge}>
            <Text style={styles.playerBadgeText}>
              {squad?.groups?.reduce(
                (total, group) => total + (group.rows?.length ?? 0),
                0,
              ) ?? 0}
            </Text>
          </View>
        </View>

        <View style={styles.header}>
          <View style={styles.header_num}>
            <Text style={styles.header_text}>#</Text>
          </View>

          <View style={styles.header_name}>
            <Text style={styles.header_text}>JUGADOR</Text>
          </View>

          <View style={styles.header_stat}>
            <Text style={styles.header_text}>EDAD</Text>
          </View>

          <View style={styles.header_stat}>
            <Text style={styles.header_text}>ALT.</Text>
          </View>
        </View>

        {squad?.groups?.map((item: SquadGroup, index: number) => (
          <SquadTable key={`${item.name}_${index}`} squad={item} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },

  tableCard: {
    width: '100%',
    backgroundColor: '#122943',
    borderRadius: 17,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(111, 169, 224, 0.17)',
    paddingBottom: 5,
  },

  tableTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 9,
  },

  titleAccent: {
    width: 4,
    height: 20,
    borderRadius: 5,
    backgroundColor: '#48A8FF',
  },

  tableTitleText: {
    flex: 1,
    fontSize: RFValue(14),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    letterSpacing: 0.3,
  },

  playerBadge: {
    minWidth: 30,
    height: 27,
    paddingHorizontal: 8,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(72, 168, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(72, 168, 255, 0.25)',
  },

  playerBadgeText: {
    color: '#80C4FF',
    fontSize: RFValue(12),
    fontWeight: '900',
  },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#1B3551',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },

  header_num: {
    width: 38,
    alignItems: 'center',
  },

  header_name: {
    flex: 1,
    paddingLeft: 8,
  },

  header_stat: {
    width: 49,
    alignItems: 'center',
  },

  header_text: {
    fontSize: RFValue(10),
    fontWeight: '900',
    color: '#91AAC5',
    letterSpacing: 0.7,
  },

  skeletonBlock: {
    backgroundColor: '#45617E',
    borderRadius: 5,
  },

  skeletonGroup: {
    minHeight: 37,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },

  skeletonPlayerRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.055)',
  },

  skeletonNumber: {
    width: 38,
    alignItems: 'center',
  },

  skeletonPlayerInfo: {
    flex: 1,
    paddingLeft: 8,
    gap: 6,
  },

  skeletonStat: {
    width: 49,
    alignItems: 'center',
  },
});
