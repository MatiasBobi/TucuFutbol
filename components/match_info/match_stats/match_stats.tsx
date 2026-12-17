import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import { GameStage, Goal, Statistic } from '@/types/game_info';
import { Image } from 'expo-image';
import { useCallback, useState } from 'react';
import {
  Dimensions,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import YoutubePlayer from 'react-native-youtube-iframe';

const { width, height } = Dimensions.get('window');

const MatchStats = ({
  events,
  statistics,
  goals_team_1,
  goals_team_2,
  team1_name,
  team2_name,
  video_id,
}: {
  events?: GameStage[];
  statistics?: Statistic[];
  goals_team_1?: Goal[];
  goals_team_2?: Goal[];
  team1_name?: string;
  team2_name?: string;
  video_id?: string;
}) => {
  const [playing, setPlaying] = useState(false);

  const onStateChange = useCallback((state: any) => {
    if (state === 'ended') {
      setPlaying(false);
    }
  }, []);

  const togglePlaying = useCallback(() => {
    setPlaying((prev) => !prev);
  }, []);

  return (
    <ScreenContainer style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll_content}
      >
        {/* GOLES */}
        <View style={styles.section_header}>
          <View style={styles.section_icon_goals}>
            <Text style={styles.section_icon_text}>⚽</Text>
          </View>
          <View>
            <Text style={styles.goals_header_text}>Goles</Text>
            <Text style={styles.section_subtitle}>Detalle de anotaciones</Text>
          </View>
        </View>

        <View style={styles.goals_card}>
          <View style={styles.goals_match_container}>
            <View style={styles.goals_team_column}>
              {goals_team_1?.map((goal, index) => {
                return (
                  <View
                    key={`${goal.player_sname}_${index}`}
                    style={[
                      styles.team_goal_container,
                      { justifyContent: 'flex-start' },
                    ]}
                  >
                    <Text style={styles.team_goal_time}>
                      {goal.time_to_display}
                    </Text>
                    <Text style={styles.team_goal_type}>{goal.goal_type}</Text>
                    <Text style={styles.team_goal_sname}>
                      {goal.player_sname}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.goals_team_column}>
              {goals_team_2?.map((goal, index) => {
                return (
                  <View
                    key={`${goal.player_sname}_${index}`}
                    style={[
                      styles.team_goal_container,
                      { justifyContent: 'flex-end' },
                    ]}
                  >
                    <Text style={styles.team_goal_sname}>
                      {goal.player_sname}
                    </Text>
                    <Text style={styles.team_goal_time}>
                      {goal.time_to_display}
                    </Text>
                    <Text style={styles.team_goal_type}>{goal.goal_type}</Text>
                  </View>
                );
              })}
            </View>
          </View>

          <View style={styles.teamcolors_container}>
            <View style={styles.team_label_local}>
              <View style={styles.team_dot_local} />
              <Text style={styles.local_text}>{team1_name}</Text>
            </View>

            <Text style={styles.separator_text}>VS</Text>

            <View style={styles.team_label_visitante}>
              <Text style={styles.visitante_text}>{team2_name}</Text>
              <View style={styles.team_dot_visitante} />
            </View>
          </View>
        </View>

        {/* ESTADÍSTICAS */}
        <View style={styles.section_header}>
          <View style={styles.section_icon_stats}>
            <Text style={styles.section_icon_text}>▥</Text>
          </View>
          <View>
            <Text style={styles.section_title}>Estadísticas</Text>
            <Text style={styles.section_subtitle}>Comparación del partido</Text>
          </View>
        </View>

        <View style={styles.all_stats_container}>
          <View style={styles.stats_match_container}>
            {statistics === undefined ? (
              <View style={styles.empty_stats}>
                <Text style={styles.empty_stats_icon}>📊</Text>
                <Text style={styles.empty_stats_text}>
                  No hay estadísticas numéricas del partido.
                </Text>
              </View>
            ) : (
              statistics?.map((stats) => {
                return (
                  <View key={stats.name} style={styles.stat_item}>
                    <View style={styles.progress_bar_name}>
                      <Text style={styles.progress_bar_name_text}>
                        {stats.name}
                      </Text>
                    </View>

                    <View style={styles.progress_bar_container}>
                      <View
                        style={[
                          styles.bar_one,
                          {
                            width: `${stats?.percentages?.[0] * 100}%`,
                            backgroundColor: Colors.GREEN_TEAM_STATS_ONE,
                          },
                        ]}
                      >
                        <Text style={styles.value_stat_text}>
                          {stats?.values?.[0]}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.bar_two,
                          {
                            width: `${stats?.percentages?.[1] * 100}%`,
                            backgroundColor: Colors.GREEN_TEAM_STATS_TWO,
                          },
                        ]}
                      >
                        <Text style={styles.value_stat_text}>
                          {stats?.values?.[1]}
                        </Text>
                      </View>
                    </View>
                  </View>
                );
              })
            )}
          </View>

          {/* EVENTOS */}
          <View style={styles.events_section_header}>
            <View style={styles.section_icon_events}>
              <Text style={styles.section_icon_text}>◷</Text>
            </View>
            <View>
              <Text style={styles.section_title}>Eventos del partido</Text>
              <Text style={styles.section_subtitle}>
                Cronología del encuentro
              </Text>
            </View>
          </View>

          <Text style={styles.events_name}>Comienzo del partido</Text>

          {events === undefined ? (
            <View style={styles.events_container}>
              <Text style={styles.events_text}>
                No hay eventos en vivo disponibles.
              </Text>
            </View>
          ) : (
            events.map((event, index) => (
              <View
                key={`${event.name}_${index}`}
                style={styles.events_container}
              >
                {event.rows.map((row, index) => (
                  <View key={index} style={styles.events_row_container}>
                    <Text style={styles.events_time}>{row?.time}</Text>

                    {row?.events?.map((event, index) => (
                      <View key={index} style={styles.events_row}>
                        <View
                          style={
                            event.team === 1
                              ? styles.events_team1
                              : styles.events_team2
                          }
                        >
                          {event.team === 1 && (
                            <View style={styles.event_image_container}>
                              <Image
                                source={{
                                  uri: `https://api.promiedos.com.ar/images/games/event/${event.type}`,
                                }}
                                style={{ width: 20, height: 20 }}
                                contentFit="contain"
                              />
                            </View>
                          )}

                          <View style={styles.events_container_text}>
                            <Text style={styles.events_text}>
                              {event.texts?.[0]?.split(' ').slice(-1)}
                            </Text>

                            {event.texts?.[1] && (
                              <Text
                                style={
                                  event.type === 1
                                    ? styles.events_text_goal
                                    : styles.events_text_change
                                }
                              >
                                {event.texts?.[1]?.split(' ').slice(-1)}
                              </Text>
                            )}
                          </View>

                          {event.team === 2 && (
                            <View style={styles.event_image_container}>
                              <Image
                                source={{
                                  uri: `https://api.promiedos.com.ar/images/games/event/${event.type}`,
                                }}
                                style={{ width: 20, height: 20 }}
                                contentFit="contain"
                              />
                            </View>
                          )}
                        </View>
                      </View>
                    ))}
                  </View>
                ))}

                <View style={styles.stage_separator}>
                  <View style={styles.stage_line} />
                  <Text style={styles.stage_text}>{event.name}</Text>
                  <View style={styles.stage_line} />
                </View>
              </View>
            ))
          )}
        </View>

        {/* RESUMEN */}
        {video_id ? (
          <>
            <View style={styles.video_section_header}>
              <View style={styles.section_icon_video}>
                <Text style={styles.section_icon_text}>▶</Text>
              </View>
              <View>
                <Text style={styles.section_title}>Resumen del partido</Text>
                <Text style={styles.section_subtitle}>
                  Reviví los mejores momentos
                </Text>
              </View>
            </View>

            <Pressable
              onPress={(e) => {
                e.stopPropagation();
              }}
              style={styles.video_card}
            >
              <View style={styles.video_player_container}>
                <YoutubePlayer
                  height={300}
                  play={playing}
                  videoId={video_id ?? ''}
                  onChangeState={onStateChange}
                />
              </View>
            </Pressable>
          </>
        ) : null}
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 14,
    paddingTop: 12,
    backgroundColor: '#101B35',
  },

  scroll_content: {
    paddingBottom: 28,
  },

  /* ENCABEZADOS */

  section_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 14,
    paddingHorizontal: 3,
  },

  section_icon_goals: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#263D65',
    borderWidth: 1,
    borderColor: '#45618F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  section_icon_stats: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#263D65',
    borderWidth: 1,
    borderColor: '#45618F',
    alignItems: 'center',
    justifyContent: 'center',
  },

  section_icon_events: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#493A62',
    borderWidth: 1,
    borderColor: '#8064A5',
    alignItems: 'center',
    justifyContent: 'center',
  },

  section_icon_video: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: '#633B55',
    borderWidth: 1,
    borderColor: '#A75B7B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  section_icon_text: {
    fontSize: 19,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },

  goals_header_text: {
    fontSize: 19,
    color: '#F4F7FF',
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  section_title: {
    fontSize: 19,
    color: '#F4F7FF',
    fontWeight: '800',
    letterSpacing: 0.2,
  },

  section_subtitle: {
    fontSize: 12,
    color: '#9DACC9',
    marginTop: 3,
    fontWeight: '500',
  },

  /* GOLES */

  goals_card: {
    backgroundColor: '#1B2B4B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#344C75',
    padding: 14,
    marginBottom: 26,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 4,
  },

  goals_match_container: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#3A5278',
    marginBottom: 13,
    paddingBottom: 12,
    gap: 8,
  },

  goals_team_column: {
    flex: 1,
    minWidth: 0,
  },

  team_goal_container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: '100%',
    alignItems: 'center',
    paddingVertical: 9,
    gap: 5,
  },

  team_goal_time: {
    fontSize: 13,
    color: '#F5CE63',
    fontWeight: '800',
  },

  team_goal_type: {
    fontSize: 12,
    color: '#FF8B9A',
    fontWeight: '700',
  },

  team_goal_sname: {
    fontSize: 13,
    color: '#E5ECFA',
    fontWeight: '600',
    flexShrink: 1,
    flexWrap: 'wrap',
  },

  teamcolors_container: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    width: '100%',
    paddingHorizontal: 4,
  },

  team_label_local: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },

  team_label_visitante: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    justifyContent: 'flex-end',
    flex: 1,
  },

  team_dot_local: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: '#FF7185',
  },

  team_dot_visitante: {
    width: 8,
    height: 8,
    borderRadius: 10,
    backgroundColor: '#4DD6A0',
  },

  local_text: {
    fontSize: 13,
    fontWeight: '800',
    color: '#FF8998',
    flexShrink: 1,
  },

  visitante_text: {
    fontSize: 13,
    fontWeight: '800',
    color: '#61DDAF',
    flexShrink: 1,
    textAlign: 'right',
  },

  separator_text: {
    fontSize: 11,
    fontWeight: '900',
    color: '#AAB8D2',
    paddingHorizontal: 10,
  },

  /* ESTADÍSTICAS */

  all_stats_container: {
    flexDirection: 'column',
  },

  stats_match_container: {
    flexDirection: 'column',
    backgroundColor: '#1B2B4B',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#344C75',
    paddingHorizontal: 15,
    paddingVertical: 8,
    marginBottom: 26,
  },

  stat_item: {
    paddingVertical: 9,
  },

  progress_bar_name: {
    marginBottom: 9,
  },

  progress_bar_name_text: {
    textAlign: 'center',
    fontSize: 13,
    color: '#D8E3F8',
    fontWeight: '700',
    letterSpacing: 0.3,
  },

  progress_bar_container: {
    flexDirection: 'row',
    width: '100%',
    height: 30,
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: '#34435E',
    gap: 3,
  },

  bar_one: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopLeftRadius: 10,
    borderBottomLeftRadius: 10,
    minWidth: 0,
  },

  bar_two: {
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderTopRightRadius: 10,
    borderBottomRightRadius: 10,
    minWidth: 0,
  },

  value_stat_text: {
    fontSize: 13,
    fontWeight: '900',
    color: '#FFFFFF',
    textAlign: 'center',
  },

  empty_stats: {
    paddingVertical: 25,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  empty_stats_icon: {
    fontSize: 27,
  },

  empty_stats_text: {
    fontSize: 13,
    color: '#AAB8D2',
    textAlign: 'center',
  },

  /* EVENTOS */

  events_section_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
    paddingHorizontal: 3,
  },

  events_name: {
    fontSize: 13,
    color: '#F5CE63',
    paddingVertical: 13,
    fontWeight: '800',
    textAlign: 'center',
    backgroundColor: '#263858',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
  },

  events_container: {
    width: '100%',
  },

  events_row_container: {
    borderBottomWidth: 1,
    borderBottomColor: '#344967',
    paddingVertical: 16,
    paddingHorizontal: 12,
    position: 'relative',
    backgroundColor: '#1B2B4B',
    borderRadius: 14,
    marginBottom: 8,
    minHeight: 70,
    justifyContent: 'center',
  },

  events_time: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 4,
    fontSize: 11,
    color: '#F5CE63',
    fontWeight: '900',
    textAlign: 'center',
    zIndex: 1,
  },

  events_row: {
    paddingTop: 13,
    justifyContent: 'space-between',
    gap: 10,
    minHeight: 45,
  },

  events_team1: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 10,
  },

  events_team2: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },

  event_image_container: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: '#304365',
    alignItems: 'center',
    justifyContent: 'center',
  },

  events_container_text: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
  },

  events_text: {
    color: '#E7EDFA',
    textAlign: 'center',
    fontSize: 13,
    fontWeight: '700',
  },

  events_text_goal: {
    color: '#F5CE63',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },

  events_text_change: {
    color: '#FF8998',
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '700',
  },

  events_text_penalty: {
    color: '#FF8998',
    fontSize: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    marginLeft: 5,
  },

  stage_separator: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    gap: 10,
  },

  stage_line: {
    flex: 1,
    height: 1,
    backgroundColor: '#405779',
  },

  stage_text: {
    fontSize: 12,
    color: '#AFC0DD',
    fontWeight: '800',
    letterSpacing: 0.5,
  },

  /* VIDEO */

  video_section_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 8,
    marginBottom: 14,
    paddingHorizontal: 3,
  },

  video_card: {
    backgroundColor: '#1B2B4B',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#344C75',
    padding: 8,
    marginBottom: 20,
    overflow: 'hidden',
  },

  video_player_container: {
    width: '100%',
    borderRadius: 12,
    overflow: 'hidden',
  },

  /* ESTILOS EXISTENTES */

  moreInfo_container: {
    width: '100%',
    height: height * 0.1,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    alignItems: 'center',
    justifyContent: 'center',
  },

  moreInfo_text: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.YELLOW_LIGHT,
  },

  goal_player_name_text: {},

  goals_match_container_team1_results: {
    alignItems: 'center',
    flexDirection: 'row',
  },

  goals_match_container_team2_results: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  video_title_text: {
    textAlign: 'center',
    marginTop: 15,
    fontSize: 20,
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
  },
});

export default MatchStats;
