import { Colors } from '@/constants/colors/colors';
import { GameTable } from '@/types/team_info';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const FixtureTable = ({
  fixture_data,
  table_type,
}: {
  fixture_data: GameTable | undefined;
  table_type: 'next' | 'last';
}) => {
  const router = useRouter();
  const { width } = useWindowDimensions();

  const compact = width < 370;

  return (
    <View style={styles.container}>
      {/* Encabezado */}
      <View style={styles.header}>
        <View style={styles.header_teams}>
          <Text style={styles.header_text}>ENCUENTRO</Text>
        </View>

        <View style={styles.header_info}>
          <Text style={styles.header_text}>DÍA</Text>
          <Text style={styles.header_text}>L/V</Text>
          <Text style={styles.header_text}>
            {table_type === 'next' ? 'HORA' : 'MARCADOR'}
          </Text>
        </View>
      </View>

      {/* Filas */}
      {(table_type === 'last'
        ? fixture_data?.rows?.slice().reverse()
        : fixture_data?.rows
      )?.map((team, index) => {
        const matchId = team?.game?.id;

        const resultColor =
          table_type === 'last'
            ? team?.result_status === 1
              ? Colors.GREEN_WIN
              : team?.result_status === 2
                ? Colors.RED_CHANGE_PLAYER
                : team?.result_status === 3
                  ? Colors.YELLOW_GOAL
                  : Colors.GRAY_LIGHT
            : Colors.GRAY_LIGHT;

        return (
          <Pressable
            key={`${team.entity.object.id}_${index}`}
            style={({ pressed }) => [
              styles.team_container,
              {
                backgroundColor: index % 2 === 0 ? '#172F4A' : '#142A43',
              },
              pressed && styles.pressed,
            ]}
            onPress={() =>
              router.push({
                pathname: '/match_info/[match]',
                params: { match: matchId },
              })
            }
          >
            {table_type === 'last' && (
              <View
                style={[styles.result_bar, { backgroundColor: resultColor }]}
              />
            )}

            {/* Equipo */}
            <View style={styles.team_name_container}>
              <View style={styles.teamLogoContainer}>
                <Image
                  source={`https://api.promiedos.com.ar/images/team/${team?.entity?.object?.id}/4`}
                  style={styles.teamImage}
                  contentFit="contain"
                  transition={150}
                />
              </View>

              <Text
                style={[styles.team_name_text, compact && styles.compactName]}
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {team?.entity?.object?.short_name}
              </Text>
            </View>

            {/* Información */}
            <View style={styles.team_values_container}>
              <Text style={[styles.value_text, compact && styles.compactValue]}>
                {team?.values?.[0]?.value ?? '-'}
              </Text>

              <Text style={[styles.value_text, compact && styles.compactValue]}>
                {team?.values?.[1]?.value ?? '-'}
              </Text>

              <View style={styles.resultContainer}>
                <Text
                  style={[
                    styles.result_text,
                    { color: resultColor },
                    compact && styles.compactValue,
                  ]}
                  numberOfLines={1}
                >
                  {team?.values?.[2]?.value ?? '-'}
                </Text>
              </View>
            </View>
          </Pressable>
        );
      })}

      {(!fixture_data?.rows || fixture_data.rows.length === 0) && (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>
            {table_type === 'next' ? '📅' : '⚽'}
          </Text>

          <Text style={styles.emptyText}>
            {table_type === 'next'
              ? 'No hay próximos partidos'
              : 'No hay resultados disponibles'}
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    marginBottom: 10,
    borderRadius: 15,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(111,169,224,0.19)',
    backgroundColor: '#142943',
  },

  header: {
    flexDirection: 'row',
    minHeight: 42,
    alignItems: 'center',
    backgroundColor: '#1B3551',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
    paddingHorizontal: 11,
  },

  header_teams: {
    flex: 1,
  },

  header_info: {
    width: '45%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },

  header_text: {
    fontSize: RFValue(9),
    fontWeight: '900',
    color: '#91AAC5',
    letterSpacing: 0.4,
  },

  team_container: {
    flexDirection: 'row',
    minHeight: 62,
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },

  pressed: {
    opacity: 0.72,
    backgroundColor: '#244666',
  },

  result_bar: {
    width: 4,
    height: '100%',
  },

  team_name_container: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 10,
    gap: 8,
    paddingRight: 4,
  },

  teamLogoContainer: {
    width: 36,
    height: 36,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.07)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },

  teamImage: {
    width: 27,
    height: 27,
  },

  team_name_text: {
    fontSize: RFValue(12),
    color: Colors.WHITE_GRAY,
    fontWeight: '800',
    flex: 1,
  },

  compactName: {
    fontSize: RFValue(11),
  },

  team_values_container: {
    width: '45%',
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingRight: 5,
  },

  value_text: {
    fontSize: RFValue(11),
    color: '#AFC5DF',
    textAlign: 'center',
    flex: 1,
    fontWeight: '700',
  },

  compactValue: {
    fontSize: RFValue(10),
  },

  resultContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },

  result_text: {
    fontSize: RFValue(12),
    fontWeight: '900',
    textAlign: 'center',
  },

  emptyContainer: {
    paddingVertical: 26,
    paddingHorizontal: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIcon: {
    fontSize: 25,
    marginBottom: 8,
  },

  emptyText: {
    fontSize: RFValue(11),
    fontWeight: '700',
    color: '#91AAC5',
    textAlign: 'center',
  },
});

export default FixtureTable;
