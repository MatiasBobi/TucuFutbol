import { Colors } from '@/constants/colors/colors';
import { GamesData } from '@/types/team_info';
import { useEffect, useRef } from 'react';
import {
  Animated,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import FixtureTable from './fixture_table/fixture_table';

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

function FixtureLoading() {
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

  const renderSectionHeader = (results = false) => (
    <View style={[styles.section_header, results && styles.resultsHeader]}>
      <View style={[styles.sectionIcon, results && styles.resultsIcon]}>
        <SkeletonBlock width={17} height={17} opacity={opacity} />
      </View>

      <View style={styles.sectionTextContainer}>
        <SkeletonBlock
          width={results ? 95 : 145}
          height={14}
          opacity={opacity}
        />

        <SkeletonBlock
          width={results ? 155 : 195}
          height={9}
          opacity={opacity}
        />
      </View>

      <View style={[styles.sectionAccent, results && styles.resultsAccent]} />
    </View>
  );

  const renderMatch = (index: number) => (
    <View key={index} style={styles.matchCard}>
      <View style={styles.matchTop}>
        <SkeletonBlock
          width={index % 2 === 0 ? 90 : 110}
          height={10}
          opacity={opacity}
        />

        <SkeletonBlock width={48} height={19} opacity={opacity} />
      </View>

      <View style={styles.matchDivider} />

      <View style={styles.teamsContainer}>
        <View style={styles.team}>
          <SkeletonBlock
            width={compact ? 36 : 43}
            height={compact ? 36 : 43}
            opacity={opacity}
          />
          <SkeletonBlock
            width={compact ? 62 : 80}
            height={10}
            opacity={opacity}
          />
        </View>

        <View style={styles.scoreContainer}>
          <SkeletonBlock
            width={compact ? 36 : 43}
            height={21}
            opacity={opacity}
          />
          <SkeletonBlock width={16} height={8} opacity={opacity} />
        </View>

        <View style={styles.team}>
          <SkeletonBlock
            width={compact ? 36 : 43}
            height={compact ? 36 : 43}
            opacity={opacity}
          />
          <SkeletonBlock
            width={compact ? 62 : 80}
            height={10}
            opacity={opacity}
          />
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {renderSectionHeader()}

      <View style={styles.matchesContainer}>
        {renderMatch(0)}
        {renderMatch(1)}
      </View>

      {renderSectionHeader(true)}

      <View style={styles.matchesContainer}>
        {renderMatch(2)}
        {renderMatch(3)}
      </View>
    </View>
  );
}

export default function FixtureTeam({
  fixture,
  loading = false,
}: {
  fixture?: GamesData;
  loading?: boolean;
}) {
  if (loading) {
    return <FixtureLoading />;
  }

  return (
    <View style={styles.container}>
      <View style={styles.section_header}>
        <View style={styles.sectionIcon}>
          <Text style={styles.sectionIconText}>⚽</Text>
        </View>

        <View style={styles.sectionTextContainer}>
          <Text style={styles.table_name_text}>Próximos partidos</Text>
          <Text style={styles.sectionSubtitle}>
            Los siguientes compromisos del equipo
          </Text>
        </View>

        <View style={styles.sectionAccent} />
      </View>

      <FixtureTable fixture_data={fixture?.next} table_type="next" />

      <View style={[styles.section_header, styles.resultsHeader]}>
        <View style={[styles.sectionIcon, styles.resultsIcon]}>
          <Text style={styles.sectionIconText}>✓</Text>
        </View>

        <View style={styles.sectionTextContainer}>
          <Text style={styles.table_name_text}>Resultados</Text>
          <Text style={styles.sectionSubtitle}>
            Últimos encuentros disputados
          </Text>
        </View>

        <View style={[styles.sectionAccent, styles.resultsAccent]} />
      </View>

      <FixtureTable fixture_data={fixture?.last} table_type="last" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },

  section_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 13,
    paddingHorizontal: 12,
    marginTop: 5,
    marginBottom: 9,
    backgroundColor: '#142D49',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'rgba(91,169,255,0.13)',
    overflow: 'hidden',
  },

  resultsHeader: {
    marginTop: 17,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(72,168,255,0.14)',
    borderWidth: 1,
    borderColor: 'rgba(72,168,255,0.22)',
  },

  resultsIcon: {
    backgroundColor: 'rgba(55,217,154,0.12)',
    borderColor: 'rgba(55,217,154,0.22)',
  },

  sectionIconText: {
    fontSize: RFValue(17),
    fontWeight: '900',
    color: '#80C4FF',
  },

  sectionTextContainer: {
    flex: 1,
    gap: 6,
  },

  table_name_text: {
    fontSize: RFValue(14),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
  },

  sectionSubtitle: {
    fontSize: RFValue(10),
    color: '#8FAAC6',
    marginTop: 3,
  },

  sectionAccent: {
    width: 4,
    height: 31,
    borderRadius: 4,
    backgroundColor: '#48A8FF',
  },

  resultsAccent: {
    backgroundColor: '#37D99A',
  },

  skeletonBlock: {
    backgroundColor: '#45617E',
    borderRadius: 7,
  },

  matchesContainer: {
    gap: 9,
  },

  matchCard: {
    width: '100%',
    backgroundColor: '#122943',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(111,169,224,0.15)',
    paddingHorizontal: 13,
    paddingVertical: 12,
  },

  matchTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },

  matchDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.055)',
    marginBottom: 13,
  },

  teamsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  team: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },

  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 7,
  },
});
