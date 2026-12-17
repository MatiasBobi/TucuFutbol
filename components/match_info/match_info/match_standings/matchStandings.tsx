import { Colors } from '@/constants/colors/colors';
import { StandingRow, Standings } from '@/types/game_info';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const STATS = [
  { key: 'Pos', getValue: (row: StandingRow) => row?.num },
  { key: 'PTS', getValue: (row: StandingRow) => row?.values?.[0]?.value },
  { key: 'J', getValue: (row: StandingRow) => row?.values?.[1]?.value },
  { key: '+/-', getValue: (row: StandingRow) => row?.values?.[2]?.value },
];

const MatchStandings = ({
  standings,
}: {
  standings: Standings | undefined;
}) => {
  const rows = standings?.rows?.slice(0, 2) ?? [];

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Título */}
        <View style={styles.title_container}>
          <View style={styles.title_accent} />
          <Text style={styles.title}>Posiciones</Text>
        </View>

        {/* Encabezado de columnas */}
        <View style={styles.header_row}>
          <View style={styles.team_col}>
            <Text style={styles.header_team_text}>EQUIPO</Text>
          </View>

          {STATS.map((stat) => (
            <View key={stat.key} style={styles.stat_col}>
              <Text style={styles.col_header}>{stat.key}</Text>
            </View>
          ))}
        </View>

        {/* Filas de equipos */}
        {rows.map((row, index) => (
          <View
            key={row?.entity?.object?.id ?? index}
            style={[styles.team_row, index === 0 && styles.first_team_row]}
          >
            {/* Equipo */}
            <View style={styles.team_col}>
              <View style={styles.team_logo_container}>
                <Image
                  source={{
                    uri: `https://api.promiedos.com.ar/images/team/${row?.entity?.object?.id}/2`,
                  }}
                  style={styles.team_logo}
                  contentFit="contain"
                />
              </View>

              <Text
                style={styles.team_name}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {row?.entity?.object?.short_name}
              </Text>
            </View>

            {/* Estadísticas */}
            {STATS.map((stat) => (
              <View key={stat.key} style={styles.stat_col}>
                <Text
                  style={[
                    styles.stat_value,
                    stat.key === 'PTS' && styles.points_value,
                  ]}
                >
                  {stat.getValue(row)}
                </Text>
              </View>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    marginVertical: 12,
  },

  card: {
    backgroundColor: '#14243A',
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#29476B',
  },

  title_container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: '#192D46',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148,163,184,0.12)',
  },

  title_accent: {
    width: 4,
    height: 22,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },

  title: {
    fontSize: RFValue(18),
    fontWeight: 'bold',
    color: Colors.WHITE_GRAY,
    letterSpacing: 0.3,
  },

  header_row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 11,
    backgroundColor: '#0F1E31',
  },

  team_col: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  header_team_text: {
    color: '#8298B2',
    fontSize: 10,
    fontWeight: 'bold',
    letterSpacing: 0.8,
  },

  stat_col: {
    width: '12%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  col_header: {
    fontSize: RFValue(11),
    color: '#8298B2',
    fontWeight: 'bold',
    textAlign: 'center',
  },

  team_row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 13,
    backgroundColor: '#172B43',
    borderTopWidth: 1,
    borderTopColor: 'rgba(148,163,184,0.10)',
  },

  first_team_row: {
    backgroundColor: '#1B3450',
  },

  team_logo_container: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,189,248,0.08)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.15)',
  },

  team_logo: {
    width: 27,
    height: 27,
  },

  team_name: {
    flex: 1,
    minWidth: 0,
    fontSize: RFValue(13),
    fontWeight: 'bold',
    color: Colors.WHITE_GRAY,
  },

  stat_value: {
    fontSize: RFValue(13),
    fontWeight: '600',
    color: '#C1CDDC',
    textAlign: 'center',
  },

  points_value: {
    color: Colors.YELLOW_LIGHT,
    fontWeight: 'bold',
  },
});

export default MatchStandings;
