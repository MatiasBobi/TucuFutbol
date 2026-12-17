import MatchLineUp from '@/components/match_info/match_formations/matchLineUp';
import MatchInfoAndHistory from '@/components/match_info/match_info/matchInfoAndHistory';
import MatchStats from '@/components/match_info/match_stats/match_stats';
import { Colors } from '@/constants/colors/colors';
import useGameInfo from '@/hooks/game_info/useGameInfo';
import { Image } from 'expo-image';
import { Link, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const { width, height } = Dimensions.get('window');

const MatchInfo = () => {
  const { match } = useLocalSearchParams();

  if (!match || match === 'not_match_found') {
    return (
      <View>
        <Text>El partido no existe o no esta disponible todavia.</Text>
      </View>
    );
  }

  const { data, isFetching } = useGameInfo(match.toString());
  const matchData = data;

  const team1 = matchData?.game?.teams?.[0] || null;
  const team2 = matchData?.game?.teams?.[1] || null;
  const status = matchData?.game?.status;
  const start_time = matchData?.game?.start_time;
  const penalties = matchData?.game?.penalties;
  const game_time_to_display = matchData?.game?.game_time_to_display;
  const scores = matchData?.game?.scores;
  const game_info = matchData?.game?.game_info;
  const headtohead = matchData?.game?.head_to_head;
  const recent = matchData?.game?.recent_form;
  const standings = matchData?.game?.standings;
  const videoId = matchData?.game?.videos?.[0]?.video_id || '';
  const goals_team1 = matchData?.game?.teams?.[0]?.goals;
  const goals_team2 = matchData?.game?.teams?.[1]?.goals;

  const [activeSection, setActiveSection] = useState<
    'estadisticas' | 'lineup' | 'informacion'
  >('estadisticas');

  const [firstLoading, setFirstloading] = useState(true);

  useEffect(() => {
    if (!isFetching && firstLoading) {
      setFirstloading(false);
    }
  }, [isFetching, firstLoading]);

  const renderSection = () => {
    switch (activeSection) {
      case 'estadisticas':
        if (!matchData?.game?.events && !matchData?.game?.statistics) {
          return (
            <View style={styles.notfound_container}>
              <Text style={styles.notfound_text}>
                No hay estadisticas disponible todavia.
              </Text>
            </View>
          );
        }

        return (
          <MatchStats
            events={matchData?.game?.events}
            statistics={matchData?.game?.statistics}
            goals_team_1={goals_team1 ?? []}
            goals_team_2={goals_team2 ?? []}
            team1_name={team1?.short_name || 'Equipo 1'}
            team2_name={team2?.short_name || 'Equipo 2'}
            video_id={videoId ?? ''}
          />
        );

      case 'lineup':
        if (!matchData?.game?.players) {
          return (
            <View style={styles.notfound_container}>
              <Text style={styles.notfound_text}>
                Las formaciones no estan disponibles todavia.
              </Text>
            </View>
          );
        }

        if (!team1 || !team2) {
          return (
            <View style={styles.notfound_container}>
              <Text style={styles.notfound_text}>
                No estan todos los equipos disponibles.
              </Text>
            </View>
          );
        }

        return (
          <MatchLineUp
            lineups={matchData?.game?.players}
            team1={team1}
            team2={team2}
          />
        );

      case 'informacion':
        if (!game_info && !recent && !headtohead && !standings) {
          return (
            <View style={styles.notfound_container}>
              <Text style={styles.notfound_text}>
                No hay información disponible todavia.
              </Text>
            </View>
          );
        }

        return (
          <View>
            <MatchInfoAndHistory
              game_info={game_info}
              headtohead={headtohead}
              recent={recent}
              standings={standings}
              team1Info={{ name: team1?.name || 'Equipo 1', id: team1?.id }}
              team2Info={{ name: team2?.name || 'Equipo 2', id: team2?.id }}
            />
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Stack.Screen
          options={{
            headerShown: true,
            headerTitle:
              `${matchData?.game?.teams?.[0]?.name} vs ${matchData?.game?.teams?.[1]?.name}` ||
              'Cargando...',
            headerStyle: {
              backgroundColor: Colors.DARK_BLUE,
            },
            headerTintColor: Colors.WHITE_GRAY,
          }}
        />

        {/* PESTAÑAS */}
        <View style={styles.container_buttons}>
          <Pressable
            style={[
              styles.button_pressable,
              activeSection === 'estadisticas' && styles.button_active,
            ]}
            onPress={() => setActiveSection('estadisticas')}
          >
            <Text
              style={[
                styles.text_buttons,
                activeSection === 'estadisticas' && styles.text_button_active,
              ]}
            >
              Estadisticas
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.button_pressable,
              activeSection === 'lineup' && styles.button_active,
            ]}
            onPress={() => setActiveSection('lineup')}
          >
            <Text
              style={[
                styles.text_buttons,
                activeSection === 'lineup' && styles.text_button_active,
              ]}
            >
              Formación
            </Text>
          </Pressable>

          <Pressable
            style={[
              styles.button_pressable,
              activeSection === 'informacion' && styles.button_active,
            ]}
            onPress={() => setActiveSection('informacion')}
          >
            <Text
              style={[
                styles.text_buttons,
                activeSection === 'informacion' && styles.text_button_active,
              ]}
            >
              Información
            </Text>
          </Pressable>
        </View>

        {/* INFORMACIÓN PRINCIPAL DEL PARTIDO */}
        {isFetching && firstLoading ? (
          <View style={styles.loading_match_container}>
            <View style={styles.loading_indicator} />
            <Text style={styles.loading_images_text}>Cargando partido...</Text>
          </View>
        ) : (
          <View style={styles.match_card}>
            {/* ACENTOS SUPERIORES */}
            <View style={styles.match_top_accent}>
              <View style={styles.accent_blue} />
              <View style={styles.accent_violet} />
              <View style={styles.accent_turquoise} />
            </View>

            {/* ESTADO DEL PARTIDO */}
            <View style={styles.match_status_header}>
              <View
                style={[
                  styles.status_indicator,
                  status?.enum === 3 && styles.status_indicator_finished,
                  status?.enum === 2 && styles.status_indicator_live,
                  status?.enum === 1 && styles.status_indicator_pre,
                ]}
              />

              <View
                style={[
                  styles.status_badge,
                  status?.enum === 3 && styles.status_badge_finished,
                  status?.enum === 2 && styles.status_badge_live,
                  status?.enum === 1 && styles.status_badge_pre,
                ]}
              >
                <Text style={styles.status_badge_text}>
                  {status?.enum === 3
                    ? status?.short_name === 'Final'
                      ? 'PARTIDO FINALIZADO'
                      : `${status?.symbol_name} (FINAL)`
                    : status?.enum === 2
                      ? 'PARTIDO EN VIVO'
                      : status?.enum === 1
                        ? 'PRÓXIMO PARTIDO'
                        : status?.short_name || 'PARTIDO'}
                </Text>
              </View>
            </View>

            {/* EQUIPOS Y RESULTADO */}
            <View style={styles.team_match}>
              {/* EQUIPO LOCAL */}
              <Link
                href={{
                  pathname: '/team/[team]',
                  params: { team: team1?.id ?? '' },
                }}
                asChild
              >
                <Pressable style={styles.team_match_info}>
                  <View style={styles.team_logo_container}>
                    <View style={styles.team_logo_inner}>
                      <Image
                        source={{
                          uri: `https://api.promiedos.com.ar/images/team/${team1?.id}/2`,
                        }}
                        style={styles.team_logo}
                        contentFit="contain"
                      />
                    </View>
                  </View>

                  <Text style={styles.team_side_label}>LOCAL</Text>

                  <Text style={styles.team_match_text} numberOfLines={2}>
                    {team1?.short_name || 'Sin equipo'}
                  </Text>

                  {status?.enum !== 1 && (
                    <View style={styles.team_score_container}>
                      <Text
                        style={[
                          styles.team_match_score_text,
                          scores &&
                            scores?.[0] > scores?.[1] &&
                            styles.score_winner,
                        ]}
                      >
                        {scores?.[0].toString()}
                      </Text>

                      {penalties && (
                        <Text style={styles.events_text_penalty}>
                          ({penalties?.[0]})
                        </Text>
                      )}
                    </View>
                  )}
                </Pressable>
              </Link>

              {/* CENTRO: HORARIO / TIEMPO / ESTADO */}
              <View style={styles.team_match_score}>
                <View style={styles.score_center_glow}>
                  {status?.enum === 1 ? (
                    <>
                      <Text style={styles.center_caption}>COMIENZA</Text>
                      <Text style={styles.center_time}>
                        {start_time?.split(' ')[1]}
                      </Text>
                    </>
                  ) : (
                    <>
                      <Text style={styles.center_caption}>
                        {status?.enum === 3 ? 'RESULTADO' : 'TIEMPO'}
                      </Text>

                      <Text style={styles.center_time}>
                        {status?.short_name === 'ET'
                          ? 'ET'
                          : status?.enum === 3
                            ? 'FINAL'
                            : game_time_to_display === '-1'
                              ? 'ERROR'
                              : game_time_to_display}
                      </Text>
                    </>
                  )}
                </View>

                <View style={styles.center_separator}>
                  <View style={styles.center_separator_line} />
                  <Text style={styles.vs_text}>VS</Text>
                  <View style={styles.center_separator_line} />
                </View>
              </View>

              {/* EQUIPO VISITANTE */}
              <Link
                href={{
                  pathname: '/team/[team]',
                  params: { team: team2?.id ?? '' },
                }}
                asChild
              >
                <Pressable style={styles.team_match_info}>
                  <View style={styles.team_logo_container}>
                    <View style={styles.team_logo_inner}>
                      <Image
                        source={{
                          uri: `https://api.promiedos.com.ar/images/team/${team2?.id}/2`,
                        }}
                        style={styles.team_logo}
                        contentFit="contain"
                      />
                    </View>
                  </View>

                  <Text style={styles.team_side_label}>VISITANTE</Text>

                  <Text style={styles.team_match_text} numberOfLines={2}>
                    {team2?.short_name || 'Sin equipo'}
                  </Text>

                  {status?.enum !== 1 && (
                    <View style={styles.team_score_container}>
                      <Text
                        style={[
                          styles.team_match_score_text,
                          scores &&
                            scores[1] > scores[0] &&
                            styles.score_winner,
                        ]}
                      >
                        {scores?.[1].toString()}
                      </Text>

                      {penalties && (
                        <Text style={styles.events_text_penalty}>
                          ({penalties?.[1]})
                        </Text>
                      )}
                    </View>
                  )}
                </Pressable>
              </Link>
            </View>

            {/* ACENTO INFERIOR */}
            <View style={styles.match_bottom_accent}>
              <View style={styles.bottom_line} />
              <View style={styles.bottom_line_center} />
              <View style={styles.bottom_line} />
            </View>
          </View>
        )}

        {/* CONTENIDO DE LA PESTAÑA SELECCIONADA */}
        {renderSection()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
    padding: 10,
  },

  // PESTAÑAS
  container_buttons: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    marginBottom: 20,
    gap: 8,
  },

  button_pressable: {
    flex: 1,
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#294568',
    paddingHorizontal: 5,
    paddingVertical: 10,
    backgroundColor: '#152943',
  },

  button_active: {
    backgroundColor: '#315B91',
    borderColor: '#66B9D9',
    shadowColor: '#4B9DDE',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.24,
    shadowRadius: 7,
    elevation: 3,
  },

  text_buttons: {
    fontSize: RFValue(12),
    fontWeight: '800',
    color: '#A9BDD6',
    textAlign: 'center',
  },

  text_button_active: {
    color: '#FFFFFF',
  },

  // TARJETA PRINCIPAL DEL PARTIDO
  match_card: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    marginBottom: 22,
    borderRadius: 23,
    overflow: 'hidden',
    backgroundColor: '#315B91',
    borderWidth: 1,
    borderColor: '#527EAF',
    shadowColor: '#438BD1',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.23,
    shadowRadius: 12,
    elevation: 5,
  },

  match_top_accent: {
    flexDirection: 'row',
    height: 6,
    width: '100%',
  },

  accent_blue: {
    flex: 1,
    backgroundColor: '#38A5D9',
  },

  accent_violet: {
    flex: 1,
    backgroundColor: '#8177D8',
  },

  accent_turquoise: {
    flex: 1,
    backgroundColor: '#40C8B5',
  },

  // ESTADO
  match_status_header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 18,
    paddingBottom: 5,
    gap: 9,
  },

  status_indicator: {
    width: 7,
    height: 7,
    borderRadius: 10,
    backgroundColor: '#F4C96B',
  },

  status_indicator_live: {
    backgroundColor: '#FF646D',
  },

  status_indicator_finished: {
    backgroundColor: '#B8C7E0',
  },

  status_indicator_pre: {
    backgroundColor: '#40C8B5',
  },

  status_badge: {
    paddingHorizontal: 13,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.19)',
  },

  status_badge_finished: {
    backgroundColor: 'rgba(184,199,224,0.16)',
    borderColor: 'rgba(184,199,224,0.35)',
  },

  status_badge_live: {
    backgroundColor: 'rgba(255,90,100,0.18)',
    borderColor: 'rgba(255,120,125,0.55)',
  },

  status_badge_pre: {
    backgroundColor: 'rgba(64,200,181,0.15)',
    borderColor: 'rgba(64,200,181,0.4)',
  },

  status_badge_text: {
    fontSize: 9,
    fontWeight: '900',
    color: '#EAF5FF',
    letterSpacing: 1.6,
  },

  // EQUIPOS
  team_match: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 10,
    paddingTop: 19,
    paddingBottom: 18,
  },

  team_match_info: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    gap: 7,
  },

  team_logo_container: {
    width: 78,
    height: 78,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.27)',
    shadowColor: '#B9E7FF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.24,
    shadowRadius: 9,
    elevation: 3,
    marginBottom: 4,
  },

  team_logo_inner: {
    width: 65,
    height: 65,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  team_logo: {
    width: 54,
    height: 54,
  },

  team_side_label: {
    fontSize: 9,
    fontWeight: '900',
    color: '#BBD9F4',
    letterSpacing: 1.5,
  },

  team_match_text: {
    fontSize: RFValue(14),
    color: '#FFFFFF',
    textAlign: 'center',
    fontWeight: '900',
    maxWidth: '100%',
    minHeight: 35,
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  team_score_container: {
    minHeight: 43,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 3,
    borderRadius: 13,
    backgroundColor: 'rgba(19,42,83,0.32)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
    minWidth: 48,
  },

  team_match_score_text: {
    fontSize: RFValue(27),
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  score_winner: {
    color: '#FFE69A',
  },

  events_text_penalty: {
    fontSize: RFValue(11),
    color: '#FFE29A',
    fontWeight: '900',
  },

  // CENTRO DEL RESULTADO
  team_match_score: {
    flex: 0.85,
    minWidth: 75,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    gap: 12,
  },

  score_center_glow: {
    minWidth: 83,
    minHeight: 65,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(15,38,78,0.38)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.17)',
  },

  center_caption: {
    fontSize: 8,
    color: '#BBD9F4',
    fontWeight: '900',
    letterSpacing: 1.5,
    marginBottom: 5,
  },

  center_time: {
    fontSize: RFValue(17),
    color: '#FFE69A',
    fontWeight: '900',
    textAlign: 'center',
  },

  center_separator: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  center_separator_line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },

  vs_text: {
    fontSize: RFValue(11),
    color: '#D6E8FA',
    fontWeight: '900',
    letterSpacing: 1,
  },

  // ACENTO INFERIOR
  match_bottom_accent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 23,
    paddingBottom: 15,
  },

  bottom_line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  bottom_line_center: {
    width: 27,
    height: 3,
    borderRadius: 5,
    backgroundColor: '#75DAD2',
  },

  // CARGA
  loading_match_container: {
    minHeight: 190,
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: '#203E68',
    borderWidth: 1,
    borderColor: '#466D9F',
    marginBottom: 22,
  },

  loading_indicator: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#75DAD2',
    borderTopColor: 'rgba(255,255,255,0.15)',
    marginBottom: 13,
  },

  loading_images_text: {
    fontSize: RFValue(14),
    textAlign: 'center',
    color: '#D6E8FA',
    fontWeight: '700',
  },

  // MENSAJES SIN CONTENIDO
  notfound_container: {
    flex: 1,
    width: width * 0.9,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
    paddingHorizontal: 15,
    borderRadius: 18,
    backgroundColor: '#152943',
    borderWidth: 1,
    borderColor: '#294568',
    marginTop: 10,
  },

  notfound_text: {
    fontSize: RFValue(15),
    fontWeight: '700',
    textAlign: 'center',
    color: '#BBD0E9',
  },
});

export default MatchInfo;
