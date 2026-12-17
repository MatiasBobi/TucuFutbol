import { Colors } from '@/constants/colors/colors';
import useLeagueFixture from '@/hooks/league_fixture/league_fixture';
import { Picker } from '@react-native-picker/picker';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { Game, GameFilter } from '../../../types/league_full_info';

export default function LeagueFixture({
  league_fixture,
  league_id,
}: {
  league_fixture: GameFilter[];
  league_id: string;
}) {
  /* FECHA ACTUAL */
  const fixtureIdNow = league_fixture.find(
    (idFixture) => idFixture.selected === true,
  );

  const [fixturekey, setFixtureKey] = useState(fixtureIdNow?.key || ' ');

  const { data, isLoading, error } = useLeagueFixture(fixturekey, league_id);

  /* SKELETON */
  const SkeletonView = () => {
    const opacity = useState(new Animated.Value(0.35))[0];

    useEffect(() => {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 1,
            duration: 700,
            useNativeDriver: true,
          }),
          Animated.timing(opacity, {
            toValue: 0.35,
            duration: 700,
            useNativeDriver: true,
          }),
        ]),
      );

      animation.start();

      return () => animation.stop();
    }, []);

    return (
      <Animated.View style={[styles.skeleton_container, { opacity }]}>
        <View style={styles.skeleton_header}>
          <View style={styles.skeleton_status} />
          <View style={styles.skeleton_line_small} />
        </View>

        <View style={styles.skeleton_content}>
          <View style={styles.skeleton_team}>
            <View style={styles.skeleton_image} />
            <View style={styles.skeleton_name} />
          </View>

          <View style={styles.skeleton_score} />

          <View style={styles.skeleton_team}>
            <View style={styles.skeleton_image} />
            <View style={styles.skeleton_name} />
          </View>
        </View>
      </Animated.View>
    );
  };

  /* RENDER DE CADA PARTIDO */
  const renderItem = ({ item }: { item: Game }) => {
    const matchid = item.id;

    return (
      <View style={styles.match_card}>
        <Link
          href={{
            pathname: '/match_info/[match]',
            params: { match: matchid },
          }}
          asChild
        >
          <Pressable
            style={({ pressed }) => [
              styles.match_pressable,
              pressed && styles.item_pressed,
            ]}
          >
            {/* ACENTO SUPERIOR */}
            <View style={styles.card_top_accent} />

            {/* ESTADO */}
            <View style={styles.result_container}>
              <View style={styles.status_badge}>
                <View style={styles.status_indicator} />

                <Text
                  style={styles.time_match_text}
                  numberOfLines={1}
                  adjustsFontSizeToFit
                >
                  {item?.status?.enum === 3
                    ? item?.status?.short_name === 'Final'
                      ? 'Final'
                      : item?.status?.symbol_name + ' (Final)'
                    : item?.status?.short_name === 'ET'
                      ? 'ET'
                      : item?.status?.enum === 1
                        ? `${item?.start_time?.split(' ')[0].split('-')[0]}/${
                            item?.start_time?.split(' ')[0].split('-')[1]
                          } ${item?.start_time?.split(' ')[1]}`
                        : item?.game_time_status_to_display === '-1'
                          ? 'ERROR'
                          : item?.game_time_status_to_display}
                </Text>
              </View>
            </View>

            {/* EQUIPOS Y MARCADOR */}
            <View style={styles.infoGame_container}>
              {/* LOCAL */}
              <View style={styles.team_container}>
                <View style={styles.team_image_container}>
                  <Image
                    source={`https://api.promiedos.com.ar/images/team/${item?.teams?.[0]?.id}/4`}
                    style={styles.teamImage}
                    contentFit="contain"
                    transition={200}
                  />
                </View>

                <Text style={styles.teamText} numberOfLines={2}>
                  {item?.teams?.[0]?.short_name}
                </Text>
              </View>

              {/* MARCADOR */}
              <View style={styles.center_match_container}>
                <Text style={styles.score_label}>MARCADOR</Text>

                <View style={styles.score_background}>
                  {item?.penalties ? (
                    <Text
                      style={styles.scoreText}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      ({item?.penalties?.[0]}) {item?.scores?.[0]} -{' '}
                      {item?.scores?.[1]} ({item?.penalties?.[1]})
                    </Text>
                  ) : (
                    <Text
                      style={styles.scoreText}
                      numberOfLines={1}
                      adjustsFontSizeToFit
                    >
                      {item?.scores?.[0]} - {item?.scores?.[1]}
                    </Text>
                  )}
                </View>

                <Text style={styles.score_caption}>VS</Text>
              </View>

              {/* VISITANTE */}
              <View style={styles.team_container}>
                <View style={styles.team_image_container}>
                  <Image
                    source={`https://api.promiedos.com.ar/images/team/${item?.teams?.[1]?.id}/4`}
                    style={styles.teamImage}
                    contentFit="contain"
                    transition={200}
                  />
                </View>

                <Text style={styles.teamText} numberOfLines={2}>
                  {item?.teams?.[1]?.short_name}
                </Text>
              </View>
            </View>
          </Pressable>
        </Link>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* SELECTOR DE FECHAS */}
      <View style={styles.picker_section}>
        <View style={styles.section_heading}>
          <View style={styles.heading_accent} />
          <Text style={styles.section_title}>CALENDARIO</Text>
          <View style={styles.heading_accent} />
        </View>

        <View style={styles.picker_container}>
          <Picker
            selectedValue={fixturekey}
            onValueChange={(itemValue) => setFixtureKey(itemValue)}
            dropdownIconColor={Colors.YELLOW_LIGHT}
            dropdownIconRippleColor={Colors.DARK_BLUE}
            mode="dialog"
            style={styles.picker}
          >
            <Picker.Item
              style={styles.picker_item}
              label={`Fecha disputándose: ${
                fixtureIdNow?.name ? fixtureIdNow?.name : 'Seleccionar fecha'
              }`}
              value={fixtureIdNow?.key}
            />

            {league_fixture.map((fixture) => (
              <Picker.Item
                key={fixture.key}
                label={`${fixture.name}`}
                value={`${fixture.key}`}
                style={styles.picker_item}
              />
            ))}
          </Picker>
        </View>
      </View>

      {/* PARTIDOS */}
      <View style={styles.table_container}>
        {error ? (
          <View style={styles.message_container}>
            <Text style={styles.message_icon}>⚠️</Text>

            <Text style={styles.message_title}>No se pudo cargar la fecha</Text>

            <Text style={styles.message_description}>
              Verificá tu conexión o intentá nuevamente.
            </Text>

            <Pressable
              style={({ pressed }) => [
                styles.retry_button,
                pressed && styles.button_pressed,
              ]}
              onPress={() => {
                setFixtureKey('');
                setTimeout(() => {
                  setFixtureKey(fixtureIdNow?.key || ' ');
                }, 0);
              }}
            >
              <Text style={styles.retry_text}>Reintentar</Text>
            </Pressable>
          </View>
        ) : isLoading ? (
          <View style={styles.mapteam_container}>
            {Array.from({ length: 6 }).map((_, index) => (
              <SkeletonView key={index} />
            ))}
          </View>
        ) : (data?.games.length === 0 && fixtureIdNow === undefined) ||
          (fixtureIdNow === undefined && data === undefined) ? (
          <View style={styles.message_container}>
            <Text style={styles.message_icon}>📅</Text>

            <Text style={styles.message_title}>
              No hay partidos disponibles
            </Text>

            <Text style={styles.message_description}>
              Probá seleccionando otra fecha del calendario.
            </Text>
          </View>
        ) : (
          <View style={styles.mapteam_container}>
            {data?.games?.map((game: Game) => (
              <View key={game.id}>{renderItem({ item: game })}</View>
            ))}
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  /* FONDO GENERAL */
  container: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: '#0B1428',
    paddingBottom: 25,
  },

  /* CALENDARIO */
  picker_section: {
    width: '100%',
    paddingHorizontal: 15,
    paddingTop: 20,
  },

  section_heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 15,
  },

  heading_accent: {
    width: 27,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  section_title: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(13),
    fontWeight: '900',
    letterSpacing: 1.6,
  },

  picker_container: {
    width: '100%',
    minHeight: 58,
    justifyContent: 'center',
    backgroundColor: '#192E50',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#344D75',
    paddingHorizontal: 5,
    overflow: 'hidden',
  },

  picker: {
    width: '100%',
    color: Colors.YELLOW_LIGHT,
  },

  picker_item: {
    color: Colors.YELLOW_LIGHT,
    backgroundColor: '#192E50',
  },

  /* LISTA DE PARTIDOS */
  table_container: {
    width: '100%',
    paddingHorizontal: 15,
    marginTop: 25,
    marginBottom: 50,
  },

  mapteam_container: {
    width: '100%',
    gap: 17,
  },

  /* SUPERFICIE EXTERIOR DE LA TARJETA */
  match_card: {
    width: '100%',
    backgroundColor: '#1C355D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3B5681',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.32,
    shadowRadius: 9,
    elevation: 7,
  },

  /* ÁREA INTERACTIVA */
  match_pressable: {
    width: '100%',
    minHeight: 170,
    paddingHorizontal: 13,
    paddingTop: 17,
    paddingBottom: 17,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
  },

  item_pressed: {
    opacity: 0.78,
    backgroundColor: '#29466F',
  },

  card_top_accent: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 58,
    height: 3,
    backgroundColor: Colors.YELLOW_LIGHT,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },

  /* ESTADO */
  result_container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  status_badge: {
    minHeight: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#102440',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3C5780',
  },

  status_indicator: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  time_match_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(11),
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },

  /* EQUIPOS */
  infoGame_container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 95,
  },

  team_container: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  team_image_container: {
    width: 56,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },

  teamImage: {
    width: 45,
    height: 45,
  },

  teamText: {
    width: '100%',
    fontSize: RFValue(12),
    color: '#F5F7FC',
    textAlign: 'center',
    fontWeight: '800',
    lineHeight: 17,
    paddingHorizontal: 2,
  },

  /* MARCADOR */
  center_match_container: {
    width: 108,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },

  score_label: {
    color: '#AABBD5',
    fontSize: RFValue(8),
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 8,
  },

  score_background: {
    width: '100%',
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#101E38',
    borderWidth: 1,
    borderColor: '#526B92',
    borderRadius: 13,
    paddingHorizontal: 5,
    paddingVertical: 8,
  },

  scoreText: {
    fontWeight: '900',
    fontSize: RFValue(17),
    textAlign: 'center',
    color: Colors.YELLOW_LIGHT,
    fontVariant: ['tabular-nums'],
  },

  score_caption: {
    color: '#9AACC9',
    fontSize: RFValue(8),
    fontWeight: '900',
    letterSpacing: 1.7,
    marginTop: 7,
  },

  /* SKELETON */
  skeleton_container: {
    width: '100%',
    minHeight: 170,
    borderRadius: 20,
    backgroundColor: '#1C355D',
    padding: 15,
    borderWidth: 1,
    borderColor: '#3B5681',
  },

  skeleton_header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginBottom: 20,
  },

  skeleton_line_small: {
    width: 70,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_status: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },

  skeleton_team: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },

  skeleton_image: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#49648D',
  },

  skeleton_name: {
    width: '65%',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_score: {
    width: 70,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#49648D',
    marginHorizontal: 9,
  },

  /* MENSAJES */
  message_container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderRadius: 19,
    backgroundColor: '#1C355D',
    borderWidth: 1,
    borderColor: '#3B5681',
    marginTop: 5,
  },

  message_icon: {
    fontSize: 30,
    marginBottom: 12,
  },

  message_title: {
    fontSize: RFValue(16),
    fontWeight: '900',
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    marginBottom: 7,
  },

  message_description: {
    fontSize: RFValue(12),
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 15,
  },

  retry_button: {
    backgroundColor: Colors.YELLOW_LIGHT,
    paddingVertical: 11,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  button_pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },

  retry_text: {
    color: Colors.DARK_BLUE,
    fontSize: RFValue(13),
    fontWeight: '900',
  },
});
