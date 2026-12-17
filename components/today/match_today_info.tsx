import { Colors } from '@/constants/colors/colors';
import useGameInfo from '@/hooks/game_info/useGameInfo';

import { Game } from '@/types/todayMatches';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import MatchStats from '../match_info/match_stats/match_stats';

const { width, height } = Dimensions.get('window');

export const MatchTodayInfo = React.memo(function MatchTodayInfo(props: {
  teams: Game;
}) {
  {
    const { teams } = props;
    const team1 = teams?.teams?.[0];
    const team2 = teams?.teams?.[1];
    const [isExpanded, setIsExpanded] = useState(false);
    const [isInitialLoad, setIsInitialLoad] = useState(true);

    const matchStatus =
      teams?.status?.enum === 3
        ? 'finished'
        : teams?.status?.enum === 1
          ? 'pre'
          : 'live';

    const { data, isFetching } = useGameInfo(
      teams?.id,
      isExpanded,
      matchStatus,
    );

    const events = data?.game?.events || null;
    const statistics = data?.game?.statistics || null;
    const goals_team1 = data?.game?.teams?.[0]?.goals;
    const goals_team2 = data?.game?.teams?.[1]?.goals;
    const matchid = teams?.id;

    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
      if (isExpanded) {
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.ease,
          useNativeDriver: true,
        }).start();
      } else {
        fadeAnim.setValue(0);
      }
    }, [isExpanded, fadeAnim]);

    useEffect(() => {
      if (!isFetching && isInitialLoad && isExpanded) {
        setIsInitialLoad(false);
      }
    }, [isFetching, isInitialLoad, isExpanded]);

    return (
      <View style={styles.outer_container}>
        <Pressable
          style={[
            styles.info_match_container,
            {
              borderLeftColor:
                matchStatus === 'live'
                  ? '#37D99A'
                  : matchStatus === 'finished'
                    ? '#B8C7E0'
                    : '#FFD36A',
            },
          ]}
          onPress={() => {
            setIsExpanded(!isExpanded);
          }}
        >
          {/* CONTENEDOR DE LOS EQUIPOS Y RESULTADO */}
          <View style={styles.match_content}>
            <View style={styles.match_top_accent}>
              <View style={styles.accent_blue} />
              <View style={styles.accent_violet} />
              <View style={styles.accent_turquoise} />
            </View>

            <View style={styles.match_header}>
              <View style={styles.match_header_dot} />
              <Text style={styles.match_header_text}>
                {matchStatus === 'live'
                  ? 'PARTIDO EN VIVO'
                  : matchStatus === 'finished'
                    ? 'PARTIDO FINALIZADO'
                    : 'PRÓXIMO PARTIDO'}
              </Text>
              <View style={styles.match_header_dot} />
            </View>

            <View style={styles.team_match}>
              <View style={styles.team_match_info}>
                <View style={styles.team_logo_glow}>
                  <Image
                    source={{
                      uri: `https://api.promiedos.com.ar/images/team/${team1?.id}/2`,
                    }}
                    style={styles.team_logo}
                    contentFit="contain"
                  />
                </View>

                <Text
                  style={styles.team_match_text}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {team1?.short_name}
                </Text>
                <Text style={styles.team_side_label}>LOCAL</Text>
              </View>

              <View style={styles.team_match_score}>
                <View style={styles.score_status_container}>
                  <Text style={styles.time_match_text}>
                    {teams?.status?.enum === 3
                      ? teams?.status?.short_name === 'Final'
                        ? 'Final'
                        : teams?.status?.symbol_name + ' (Final)'
                      : teams?.status?.short_name === 'ET'
                        ? 'ET'
                        : teams?.status?.enum === 1
                          ? teams?.start_time?.split(' ')[1]
                          : teams?.game_time_to_display === '-1'
                            ? 'ERROR'
                            : teams?.game_time_to_display}
                  </Text>
                </View>

                <View style={styles.teams_scores}>
                  <View style={styles.goals_match_container_team1_results}>
                    <Text style={styles.team_match_score_text}>
                      {teams?.status?.enum === 1
                        ? ' '
                        : teams?.scores?.[0].toString()}
                    </Text>

                    {teams?.penalties && (
                      <Text style={styles.events_text_penalty}>
                        {'('}
                        {teams?.penalties?.[0].toString()}
                        {')'}
                      </Text>
                    )}
                  </View>

                  <View>
                    <Text style={styles.separator_score_text}>:</Text>
                  </View>

                  <View style={styles.goals_match_container_team2_results}>
                    <Text style={styles.team_match_score_text}>
                      {teams?.status?.enum === 1
                        ? ' '
                        : teams?.scores?.[1].toString()}
                    </Text>

                    {teams?.penalties && (
                      <Text style={styles.events_text_penalty}>
                        {'('}
                        {teams?.penalties?.[1].toString()}
                        {')'}
                      </Text>
                    )}
                  </View>
                </View>

                <Text style={styles.score_caption}>
                  {teams?.status?.enum === 1 ? 'VS' : 'RESULTADO'}
                </Text>
              </View>

              <View style={styles.team_match_info}>
                <View style={styles.team_logo_glow}>
                  <Image
                    source={{
                      uri: `https://api.promiedos.com.ar/images/team/${team2?.id}/2`,
                    }}
                    style={styles.team_logo}
                    contentFit="contain"
                  />
                </View>

                <Text
                  style={styles.team_match_text}
                  numberOfLines={2}
                  ellipsizeMode="tail"
                >
                  {team2.short_name}
                </Text>
                <Text style={styles.team_side_label}>VISITANTE</Text>
              </View>
            </View>

            <View style={styles.match_bottom_accent}>
              <View style={styles.bottom_line} />
              <View style={styles.bottom_line_center} />
              <View style={styles.bottom_line} />
            </View>

            {/* ICONO PARA EXPANDIR O CONTRAER */}
            <View style={styles.expand_container}>
              <View style={styles.expand_line} />
              <View style={styles.expand_button}>
                {isExpanded ? (
                  <MaterialIcons
                    name="keyboard-arrow-up"
                    size={24}
                    color="#FFFFFF"
                  />
                ) : (
                  <MaterialIcons
                    name="keyboard-arrow-down"
                    size={24}
                    color="#FFFFFF"
                  />
                )}
              </View>
              <View style={styles.expand_line} />
            </View>
          </View>

          {/* CONTENIDO DESPLEGABLE ORIGINAL */}
          {isExpanded ? (
            <Animated.View
              style={[styles.expandedContent, { opacity: fadeAnim }]}
            >
              {isFetching && isInitialLoad ? (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Cargando eventos...</Text>
                </View>
              ) : events ? (
                <>
                  <View>
                    <Link
                      asChild
                      href={{
                        pathname: '/match_info/[match]',
                        params: { match: matchid },
                      }}
                    >
                      <Pressable
                        onPress={(e) => e.stopPropagation()}
                        style={styles.moreInfo_container}
                      >
                        <MaterialCommunityIcons
                          name="information-outline"
                          size={20}
                          color="#FFF0B8"
                        />
                        <Text style={styles.moreInfo_text}>
                          Ver información completa
                        </Text>
                        <MaterialCommunityIcons
                          name="chevron-right"
                          size={20}
                          color="#FFF0B8"
                        />
                      </Pressable>
                    </Link>
                  </View>

                  <MatchStats
                    events={events}
                    statistics={statistics || undefined}
                    goals_team_1={goals_team1 ?? []}
                    goals_team_2={goals_team2 ?? []}
                    team1_name={team1?.short_name || 'Equipo 1'}
                    team2_name={team2?.short_name || 'Equipo 2'}
                    video_id={data?.game?.videos?.[0]?.video_id ?? ''}
                  />
                </>
              ) : (
                <View>
                  <Link
                    asChild
                    href={{
                      pathname: '/match_info/[match]',
                      params: { match: matchid },
                    }}
                  >
                    <Pressable
                      onPress={(e) => {
                        e.stopPropagation();
                      }}
                      style={styles.moreInfo_container}
                    >
                      <Text style={styles.moreInfo_text}>
                        Ver información completa
                      </Text>
                    </Pressable>
                  </Link>

                  <Text style={styles.noEventsText}>
                    No hay eventos disponibles
                  </Text>
                </View>
              )}
            </Animated.View>
          ) : null}
        </Pressable>
      </View>
    );
  }
});

const styles = StyleSheet.create({
  outer_container: {
    width: '100%',
    paddingHorizontal: 2,
    marginBottom: 12,
  },

  info_match_container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    borderRadius: 22,
    overflow: 'hidden',
    borderLeftWidth: 4,
    borderTopWidth: 1,
    borderTopColor: '#7D9CD4',
    borderRightWidth: 1,
    borderRightColor: '#466D9F',
    borderBottomWidth: 1,
    borderBottomColor: '#284B79',
    backgroundColor: '#315B91',
    shadowColor: '#5B9CFF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.22,
    shadowRadius: 12,
    elevation: 5,
  },

  match_content: {
    width: '100%',
    paddingTop: 0,
    overflow: 'hidden',
    backgroundColor: '#315B91',
  },

  match_top_accent: {
    flexDirection: 'row',
    height: 7,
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

  match_header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 9,
    paddingTop: 15,
    paddingBottom: 9,
  },

  match_header_dot: {
    width: 5,
    height: 5,
    borderRadius: 5,
    backgroundColor: '#9EE8E4',
  },

  match_header_text: {
    fontSize: 10,
    fontWeight: '900',
    color: '#E0F5FF',
    letterSpacing: 2,
  },

  team_match: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 15,
  },

  team_match_info: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    minWidth: 0,
  },

  team_logo_glow: {
    width: 76,
    height: 76,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.28)',
    shadowColor: '#B9E7FF',
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
    marginBottom: 10,
  },

  team_logo: {
    width: 57,
    height: 57,
  },

  team_match_text: {
    fontSize: RFValue(15),
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    flexShrink: 1,
    flexWrap: 'wrap',
    maxWidth: '95%',
    textShadowColor: 'rgba(0,0,0,0.18)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },

  team_side_label: {
    color: '#C5E1F6',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginTop: 5,
  },

  team_match_score: {
    flex: 1.15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 2,
    paddingVertical: 13,
    borderRadius: 20,
    backgroundColor: 'rgba(19,42,83,0.34)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.16)',
  },

  score_status_container: {
    backgroundColor: 'rgba(255,255,255,0.17)',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
  },

  time_match_text: {
    fontSize: RFValue(13),
    color: '#FFE69A',
    fontWeight: '900',
    textAlign: 'center',
  },

  teams_scores: {
    gap: 7,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },

  separator_score_text: {
    color: '#BBD9F4',
    fontSize: RFValue(23),
    fontWeight: '800',
  },

  team_match_score_text: {
    fontSize: RFValue(30),
    color: '#FFFFFF',
    fontWeight: '900',
    textAlign: 'center',
    textShadowColor: 'rgba(0,0,0,0.2)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },

  score_caption: {
    fontSize: 9,
    color: '#BFD9EF',
    fontWeight: '800',
    letterSpacing: 2,
  },

  goals_match_container_team1_results: {
    alignItems: 'center',
  },

  goals_match_container_team2_results: {
    alignItems: 'center',
  },

  events_text_penalty: {
    color: '#FFE29A',
    fontSize: RFValue(11),
    fontWeight: '900',
    textAlign: 'center',
    marginLeft: 3,
  },

  match_bottom_accent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 22,
    paddingTop: 4,
    paddingBottom: 5,
  },

  bottom_line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },

  bottom_line_center: {
    width: 24,
    height: 3,
    borderRadius: 4,
    backgroundColor: '#75DAD2',
  },

  expand_container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 9,
    paddingTop: 3,
    paddingHorizontal: 25,
  },

  expand_line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.19)',
  },

  expand_button: {
    width: 31,
    height: 25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.23)',
  },

  expandedContent: {
    width: '100%',
    overflow: 'hidden',
    backgroundColor: '#203E68',
    borderTopWidth: 1,
    borderTopColor: '#6588B5',
  },

  loadingContainer: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },

  loadingText: {
    color: '#E4F1FF',
    fontSize: RFValue(16),
  },

  noEventsText: {
    color: '#E4F1FF',
    textAlign: 'center',
    padding: 20,
    fontSize: RFValue(15),
  },

  moreInfo_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#37699B',
    marginHorizontal: 12,
    marginVertical: 12,
    paddingVertical: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#80C9D7',
  },

  moreInfo_text: {
    fontSize: RFValue(13),
    fontWeight: '900',
    color: '#FFF0B8',
  },

  goals_match_container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    width: '100%',
    paddingHorizontal: 10,
  },

  goals_match_container_team1: {
    width: 150,
    gap: 10,
    alignItems: 'flex-start',
  },

  goals_match_container_team2: {
    width: 150,
    gap: 10,
    alignItems: 'flex-end',
  },

  goal_text: {
    fontSize: RFValue(16),
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
  },

  time_text: {
    fontSize: RFValue(16),
    color: Colors.YELLOW_LIGHT,
    fontWeight: 'bold',
  },

  events_row_container: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.BLUE_BORDER,
    paddingVertical: 10,
    position: 'relative',
  },

  events_name: {
    fontSize: RFValue(16),
    color: Colors.WHITE_GRAY,
    paddingVertical: 20,
    fontWeight: 'bold',
    textAlign: 'center',
    borderBottomWidth: 1,
    borderBottomColor: Colors.BLUE_BORDER,
  },

  events_time: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: '50%',
    transform: [{ translateY: -10 }],
    fontSize: RFValue(16),
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
    textAlign: 'center',
    paddingVertical: 2,
    zIndex: 1,
  },

  events_row: {
    paddingTop: 10,
    justifyContent: 'space-between',
    gap: 10,
    height: 60,
  },

  events_container: {
    width: '100%',
    padding: 8,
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

  events_text_goal: {
    color: Colors.YELLOW_GOAL,
    textAlign: 'center',
  },

  events_container_text: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },

  events_text: {
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
  },

  events_text_change: {
    color: Colors.RED_CHANGE_PLAYER,
    textAlign: 'center',
  },

  goal_player_name_text: {},

  all_stats_container: {
    flexDirection: 'column',
  },

  stats_match_container: {
    flexDirection: 'column',
    borderBottomWidth: 10,
    borderBottomColor: Colors.BLUE_BORDER,
    marginBottom: 16,
  },

  progress_bar_container: {
    flexDirection: 'row',
    width: '100%',
    flex: 1,
  },

  bar_one: {
    height: '100%',
  },

  bar_two: {
    height: '100%',
  },

  value_stat_text: {
    fontSize: RFValue(16),
    fontWeight: 'bold',
    color: Colors.GRAY_LIGHT,
    textAlign: 'center',
  },

  progress_bar_name: {
    marginVertical: 14,
  },

  progress_bar_name_text: {
    textAlign: 'center',
    fontSize: RFValue(18),
    color: Colors.YELLOW_LIGHT,
  },
});
