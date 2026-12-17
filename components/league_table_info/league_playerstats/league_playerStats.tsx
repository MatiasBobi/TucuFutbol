import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { StatisticsTable } from '../../../types/league_full_info';
import StatsTable from './stats_table/stats_table';

export default function LeaguePlayerStats({
  league_stats,
}: {
  league_stats: StatisticsTable[] | undefined;
}) {
  const renderSubTable = ({ item }: { item: StatisticsTable }) => {
    return (
      <View style={styles.cardItem}>
        <StatsTable
          rows_table={item?.rows.slice(0, 20)}
          table_name={item?.name}
        />
      </View>
    );
  };

  // Si la respuesta no contiene información
  if (league_stats === undefined) {
    return (
      <View style={styles.error_container}>
        <View style={styles.error_card}>
          <Text style={styles.error_icon}>📊</Text>

          <Text style={styles.error_title}>Estadísticas no disponibles</Text>

          <Text style={styles.error_text}>
            La liga/copa actual no contiene estadísticas de los jugadores.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <FlatList
          data={league_stats}
          renderItem={renderSubTable}
          keyExtractor={(item, index) => `${item?.name || 'no-name'}_${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list_content}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 13,
    paddingTop: 18,
  },

  list_content: {
    paddingBottom: 40,
  },

  /* TARJETAS DE TABLAS */
  cardItem: {
    width: '100%',
    backgroundColor: '#142440',
    borderRadius: 17,
    padding: 7,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#304768',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.23,
    shadowRadius: 8,
    elevation: 5,
  },

  /* SIN ESTADÍSTICAS */
  error_container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    backgroundColor: '#0B1428',
  },

  error_card: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
    paddingVertical: 30,
    backgroundColor: '#192D4D',
    borderWidth: 1,
    borderColor: '#304768',
    borderRadius: 18,
  },

  error_icon: {
    fontSize: 36,
    marginBottom: 15,
  },

  error_title: {
    color: '#FFD75E',
    fontSize: RFValue(17),
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 10,
  },

  error_text: {
    fontSize: RFValue(12),
    lineHeight: 20,
    textAlign: 'center',
    color: '#D0D9E9',
  },
});
