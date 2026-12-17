import { Colors } from '@/constants/colors/colors';
import { PlayerStatistic } from '@/types/league_full_info';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

export default function StatsTable({
  rows_table,
  table_name,
}: {
  rows_table: PlayerStatistic[];
  table_name: string;
}) {
  return (
    <View style={styles.container}>
      {/* ENCABEZADO */}
      <View style={styles.table_name_container}>
        <View style={styles.header_accent} />

        <Text style={styles.table_name_text}>{table_name}</Text>

        <View style={styles.header_accent} />
      </View>

      {/* COLUMNAS */}
      <View style={styles.column_header}>
        <View style={styles.player_header}>
          <Text style={styles.column_text}>JUGADOR / EQUIPO</Text>
        </View>

        <View style={styles.value_header}>
          <Text style={styles.column_text}>VALOR</Text>
        </View>
      </View>

      {/* FILAS */}
      <View style={styles.rows_container}>
        {rows_table.map((row, index) => (
          <View
            key={`${row?.entity?.object?.name}_${index}`}
            style={[
              styles.item_player_container,
              index % 2 === 0 ? styles.rowPar : styles.rowImpar,
              index === rows_table.length - 1 && styles.last_row,
            ]}
          >
            {/* JUGADOR Y ESCUDO */}
            <View style={styles.player_name_container}>
              <View style={styles.player_image_container}>
                <Image
                  source={{
                    uri: `https://api.promiedos.com.ar/images/team/${row?.entity?.object?.team_id}/4`,
                  }}
                  style={styles.player_image}
                  contentFit="contain"
                />
              </View>

              <Text style={styles.player_name_text} numberOfLines={2}>
                {row?.entity?.object?.name}
              </Text>
            </View>

            {/* VALOR */}
            <View style={styles.player_value_container}>
              <Text
                style={styles.player_value_text}
                numberOfLines={1}
                adjustsFontSizeToFit
              >
                {row?.values?.[0].value}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* TABLA */
  container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 13,
    backgroundColor: '#142440',
  },

  /* TÍTULO */
  table_name_container: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    paddingHorizontal: 10,
    paddingVertical: 12,
    backgroundColor: '#1D3458',
    borderBottomWidth: 1,
    borderBottomColor: '#385174',
  },

  header_accent: {
    width: 19,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  table_name_text: {
    flexShrink: 1,
    fontSize: RFValue(15),
    fontWeight: '900',
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    letterSpacing: 0.4,
  },

  /* CABECERA DE COLUMNAS */
  column_header: {
    width: '100%',
    minHeight: 34,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#10203A',
    borderBottomWidth: 1,
    borderBottomColor: '#304768',
  },

  player_header: {
    flex: 1,
    paddingLeft: 13,
    justifyContent: 'center',
  },

  value_header: {
    width: 76,
    alignItems: 'center',
    justifyContent: 'center',
  },

  column_text: {
    color: '#91A5C3',
    fontSize: RFValue(9),
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  /* FILAS */
  rows_container: {
    width: '100%',
  },

  item_player_container: {
    width: '100%',
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(142,166,204,0.10)',
    paddingVertical: 7,
    paddingHorizontal: 8,
  },

  rowPar: {
    backgroundColor: '#1C3152',
  },

  rowImpar: {
    backgroundColor: '#172A48',
  },

  last_row: {
    borderBottomWidth: 0,
  },

  /* JUGADOR */
  player_name_container: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingLeft: 3,
    paddingRight: 5,
  },

  player_image_container: {
    width: 35,
    height: 38,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
    backgroundColor: 'rgba(8,19,39,0.35)',
  },

  player_image: {
    width: 29,
    height: 29,
  },

  player_name_text: {
    flex: 1,
    minWidth: 0,
    color: '#F0F4FC',
    fontSize: RFValue(11),
    fontWeight: '700',
    lineHeight: 16,
    textAlign: 'left',
  },

  /* VALOR */
  player_value_container: {
    width: 76,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(142,166,204,0.15)',
    paddingHorizontal: 5,
  },

  player_value_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(13),
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
});
