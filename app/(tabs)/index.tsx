import { LeagueTableToday } from '@/components/today/table_today';
import { Colors } from '@/constants/colors/colors';
import useToday from '@/hooks/today_data/useTodayData';
import { League, TodayMatches } from '@/types/todayMatches';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

// Skeleton de un partido
const SkeletonMatch = () => {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return <Animated.View style={[styles.skeletonMatch, { opacity }]} />;
};

// Skeleton de una liga
const SkeletonLeague = () => (
  <View style={styles.skeletonLeague}>
    <View style={styles.skeletonLeagueHeader} />
    <SkeletonMatch />
    <SkeletonMatch />
    <SkeletonMatch />
  </View>
);

export default function HomeScreen() {
  const [selectedDay, setSelectedDay] = useState<
    'yesterday' | 'today' | 'tomorrow'
  >('today');

  const days = [
    { key: 'yesterday', label: 'Ayer' },
    { key: 'today', label: 'Hoy' },
    { key: 'tomorrow', label: 'Mañana' },
  ];

  const { data, isLoading, error, isFetching, refetch } = useToday(selectedDay);

  const [lastData, setLastData] = useState<TodayMatches | null>(null);
  const [showSkeleton, setShowSkeleton] = useState(false);

  // Actualiza el estado con la data vieja.
  useEffect(() => {
    if (data?.leagues) {
      setLastData(data);
      setShowSkeleton(false);
    }
  }, [data]);

  const renderMatches = useCallback(
    ({ item }: { item: League }) => <LeagueTableToday league={item} />,
    [],
  );

  const handleDayChange = (day: 'yesterday' | 'today' | 'tomorrow') => {
    //setLastData(null);
    setShowSkeleton(true);
    setSelectedDay(day);
  };

  const oneTimeLoading = (isLoading && !lastData) || showSkeleton;

  // Primera carga
  if (oneTimeLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.daysWrapper}>
          <View style={styles.leagueDataDays_Container}>
            {days.map((day) => (
              <Pressable
                key={day.key}
                onPress={() =>
                  handleDayChange(day.key as 'yesterday' | 'today' | 'tomorrow')
                }
                style={[
                  styles.matchesDay_container,
                  selectedDay === day.key && styles.selectedDay,
                ]}
              >
                <Text
                  style={[
                    styles.dayText,
                    selectedDay === day.key && styles.selectedDayText,
                  ]}
                >
                  {day.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        <View style={styles.skeletonContent}>
          <SkeletonLeague />
          <SkeletonLeague />
          <SkeletonLeague />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.daysWrapper}>
        <View style={styles.leagueDataDays_Container}>
          {days.map((day) => (
            <Pressable
              key={day.key}
              onPress={() =>
                handleDayChange(day.key as 'yesterday' | 'today' | 'tomorrow')
              }
              style={[
                styles.matchesDay_container,
                selectedDay === day.key && styles.selectedDay,
              ]}
            >
              <Text
                style={[
                  styles.dayText,
                  selectedDay === day.key && styles.selectedDayText,
                ]}
              >
                {day.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {error && !lastData && (
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>
            Error: No se pudieron consultar los partidos de hoy.
          </Text>
        </View>
      )}

      {lastData && (
        <FlatList
          data={data?.leagues}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderMatches}
          contentContainerStyle={styles.contentContainer}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching}
              onRefresh={() => refetch()}
              colors={[Colors.YELLOW_GOAL]}
              tintColor={Colors.YELLOW_GOAL}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B1423',
  },

  // Selector de días
  daysWrapper: {
    paddingHorizontal: 14,
    paddingTop: 12,
    paddingBottom: 14,
    backgroundColor: '#101C2D',
    borderBottomWidth: 1,
    borderBottomColor: '#202D42',
  },

  leagueDataDays_Container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: '#1A2638',
    borderRadius: 30,
    padding: 5,
  },

  matchesDay_container: {
    flex: 1,
    minWidth: 0,
    minHeight: 43,
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },

  selectedDay: {
    backgroundColor: '#F5C94C',
    shadowColor: '#F5C94C',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },

  dayText: {
    color: '#B9C5D7',
    fontWeight: '600',
    fontSize: RFValue(14),
    textAlign: 'center',
  },

  selectedDayText: {
    color: '#172033',
    fontWeight: '800',
  },

  // Lista de ligas
  contentContainer: {
    paddingTop: 8,
    paddingBottom: 24,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 25,
    backgroundColor: '#0B1423',
  },

  errorText: {
    fontSize: RFValue(16),
    fontWeight: '600',
    color: '#FF7272',
    textAlign: 'center',
  },

  // Skeletons
  skeletonContent: {
    paddingTop: 12,
  },

  skeletonLeague: {
    paddingHorizontal: 14,
    marginBottom: 24,
  },

  skeletonLeagueHeader: {
    height: 65,
    backgroundColor: '#18263A',
    borderRadius: 16,
    marginBottom: 12,
  },

  skeletonMatch: {
    height: 110,
    backgroundColor: '#263750',
    borderRadius: 17,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#34445C',
  },
});
