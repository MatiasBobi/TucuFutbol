import League_table from '@/components/leagues/league_container';
import { Colors } from '@/constants/colors/colors';
import { useLeagueList } from '@/hooks/league_list/useLeagueList';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function Leagues() {
  const { data, isLoading, error, refetch } = useLeagueList();

  useFocusEffect(
    useCallback(() => {
      if (error) {
        refetch();
      }
    }, [error, refetch]),
  );

  const renderLeagueItem = ({ item }: { item: any }) => (
    <League_table league={item} />
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerIcon}>
          <Text style={styles.headerIconText}>🏆</Text>
        </View>

        <Text style={styles.title}>Competiciones</Text>

        <Text style={styles.subtitle}>
          Explorá todos los campeonatos y sus respectivas ligas
        </Text>

        <View style={styles.headerDecoration}>
          <View style={styles.decorationLine} />
          <View style={styles.decorationDot} />
          <View style={styles.decorationLine} />
        </View>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.YELLOW_LIGHT} />
          <Text style={styles.loadingText}>Cargando competiciones...</Text>
        </View>
      ) : error ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>
            No se pudieron cargar las competiciones.
          </Text>
          <Text style={styles.loadingText}>Intentá nuevamente más tarde.</Text>
        </View>
      ) : (
        <FlatList
          data={data}
          renderItem={renderLeagueItem}
          keyExtractor={(item, index) =>
            String(item?.id ?? item?.name ?? index)
          }
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshing={isLoading}
          onRefresh={refetch}
          initialNumToRender={6}
          windowSize={5}
          removeClippedSubviews
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>🏟️</Text>
              <Text style={styles.emptyTitle}>
                No hay competiciones disponibles
              </Text>
              <Text style={styles.emptySubtitle}>
                Cuando haya ligas disponibles, aparecerán acá.
              </Text>
            </View>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
  },

  header: {
    alignItems: 'center',
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 22,
  },

  headerIcon: {
    width: 54,
    height: 54,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 211, 91, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 91, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  headerIconText: {
    fontSize: 27,
  },

  title: {
    color: '#FFFFFF',
    fontSize: 29,
    fontWeight: '900',
    letterSpacing: 0.4,
    textAlign: 'center',
  },

  subtitle: {
    color: '#9EADC2',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 7,
    lineHeight: 19,
  },

  headerDecoration: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginTop: 19,
  },

  decorationLine: {
    width: 45,
    height: 1,
    backgroundColor: 'rgba(255, 211, 91, 0.30)',
  },

  decorationDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  listContent: {
    paddingHorizontal: 14,
    paddingBottom: 35,
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 13,
  },

  loadingText: {
    color: '#A9B7CA',
    fontSize: 14,
  },

  errorText: {
    color: '#FF7777',
    fontSize: 15,
    fontWeight: '700',
    textAlign: 'center',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 65,
  },

  emptyIcon: {
    fontSize: 43,
    marginBottom: 15,
  },

  emptyTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '800',
    textAlign: 'center',
  },

  emptySubtitle: {
    color: '#899BB3',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    lineHeight: 19,
  },
});
