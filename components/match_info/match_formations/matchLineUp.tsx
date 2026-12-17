import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import { MissingPlayer, Team, TeamLineup } from '@/types/game_info';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import {
  Dimensions,
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

type LineupsTeam = {
  lineups: {
    support_visual_lineups: boolean;
    teams: TeamLineup[];
  };
  missing_players?: MissingPlayer[][];
};

type TeamSide = 'local' | 'visitante';

const { width } = Dimensions.get('window');

const PLAYER_MARKER_WIDTH = 76;
const PLAYER_MARKER_HEIGHT = 54;
const FIELD_MARGIN = 8;

const getPositionLabel = (position?: string) => {
  const value = position?.toLowerCase() || '';

  if (
    value.includes('arquero') ||
    value.includes('portero') ||
    value.includes('goalkeeper')
  ) {
    return 'ARQ';
  }

  if (
    value.includes('defensor') ||
    value.includes('defensa') ||
    value.includes('defender')
  ) {
    return 'DEF';
  }

  if (
    value.includes('mediocampista') ||
    value.includes('volante') ||
    value.includes('midfielder')
  ) {
    return 'MED';
  }

  if (
    value.includes('delantero') ||
    value.includes('atacante') ||
    value.includes('forward')
  ) {
    return 'DEL';
  }

  return position?.split(' ')[0]?.substring(0, 3).toUpperCase() || 'N/A';
};

const MatchLineUp = ({
  lineups,
  team1,
  team2,
}: {
  lineups: LineupsTeam;
  team1: Team;
  team2: Team;
}) => {
  const [teamLineUp, setTeamLineUp] = useState<TeamSide>('local');

  const [fieldSize, setFieldSize] = useState({
    width: Math.min(width - 32, 560),
    height: Math.min(width - 32, 560) / 0.72,
  });

  const onFieldLayout = (event: LayoutChangeEvent) => {
    const { width: fieldWidth, height: fieldHeight } = event.nativeEvent.layout;

    setFieldSize({
      width: fieldWidth,
      height: fieldHeight,
    });
  };

  // Cada jugador se posiciona dentro de la mitad de su propio equipo.
  const calculatePlayerPosition = (xPercent: number, yPercent: number) => {
    const halfHeight = fieldSize.height / 2;

    const availableWidth = fieldSize.width - FIELD_MARGIN * 2;
    const availableHeight = halfHeight - FIELD_MARGIN * 2;

    const horizontalCenter = FIELD_MARGIN + (yPercent / 100) * availableWidth;

    const verticalCenter = FIELD_MARGIN + (xPercent / 100) * availableHeight;

    const left = horizontalCenter - PLAYER_MARKER_WIDTH / 2;
    const top = verticalCenter - PLAYER_MARKER_HEIGHT / 2;

    return {
      left: Math.max(
        2,
        Math.min(left, fieldSize.width - PLAYER_MARKER_WIDTH - 2),
      ),
      top: Math.max(2, Math.min(top, halfHeight - PLAYER_MARKER_HEIGHT - 2)),
    };
  };

  const renderPlayerEvents = (player: any): React.ReactNode[] => {
    const events: React.ReactNode[] = [];

    if (player.events?.cards?.yellow === true) {
      events.push(
        <View key="yellow_card" style={styles.eventItem}>
          <MaterialCommunityIcons
            name="card"
            size={19}
            color={Colors.YELLOW_LIGHT}
          />
        </View>,
      );
    }

    if (player.events?.cards?.red === true) {
      events.push(
        <View key="red_card" style={styles.eventItem}>
          <MaterialCommunityIcons
            name="card"
            size={19}
            color={Colors.RED_CHANGE_PLAYER}
          />
        </View>,
      );
    }

    if (player.events?.substitution?.has_substitution === true) {
      events.push(
        <View key="substitution" style={styles.eventItem}>
          <Text style={styles.eventNumber}>
            {player.events.substitution.time}'
          </Text>
          <FontAwesome
            name="exchange"
            size={16}
            color={Colors.RED_CHANGE_PLAYER}
          />
        </View>,
      );
    }

    if (player.events?.goals?.goals > 0) {
      events.push(
        <View key="goals" style={styles.eventItem}>
          <Text style={styles.eventNumber}>{player.events.goals.goals}x</Text>
          <FontAwesome
            name="soccer-ball-o"
            size={17}
            color={Colors.WHITE_GRAY}
          />
        </View>,
      );
    }

    return events.flatMap((event, index) => {
      if (index === events.length - 1) {
        return [event];
      }

      return [
        event,
        <Text key={`separator_${index}`} style={styles.eventSeparator}>
          |
        </Text>,
      ];
    });
  };

  const renderTeamHeader = (
    team: Team,
    formation: string | undefined,
    side: TeamSide,
  ) => (
    <View style={styles.teamHeader}>
      <View style={styles.teamHeaderMain}>
        <View style={styles.teamLogoContainer}>
          <Image
            source={{
              uri: `https://api.promiedos.com.ar/images/team/${team?.id}/2`,
            }}
            style={styles.teamLogo}
            contentFit="contain"
          />
        </View>

        <View style={styles.teamHeaderInfo}>
          <Text style={styles.teamName} numberOfLines={1}>
            {team?.name ||
              (side === 'local' ? 'Equipo Local' : 'Equipo Visitante')}
          </Text>

          <Text style={styles.teamHeaderSubtitle}>
            {side === 'local' ? 'LOCAL' : 'VISITANTE'}
          </Text>
        </View>
      </View>

      <View style={styles.formationBadge}>
        <Text style={styles.formationLabel}>FORMACIÓN</Text>
        <Text style={styles.formationValue}>{formation || 'x-x-x'}</Text>
      </View>
    </View>
  );

  const renderFieldPlayer = (player: any, index: number, side: TeamSide) => {
    const isLocal = side === 'local';

    const invertedY = 100 - (player?.pitch_location?.y ?? 0);
    const invertedX = 100 - (player?.pitch_location?.x ?? 0);

    const position = isLocal
      ? calculatePlayerPosition(player?.pitch_location?.x ?? 0, invertedY)
      : calculatePlayerPosition(invertedX, player?.pitch_location?.y ?? 0);

    const shirtColor = isLocal
      ? team1?.colors?.color || 'red'
      : team2?.colors?.color || 'blue';

    return (
      <View
        key={`${side}_field_${player?.jersey_num}_${index}`}
        style={[
          styles.fieldPlayer,
          {
            left: position.left,
            top: position.top,
          },
        ]}
      >
        <View style={styles.shirtContainer}>
          <FontAwesome5 name="tshirt" size={25} color={shirtColor} />

          {player?.jersey_num !== undefined && (
            <Text style={styles.shirtNumber}>{player.jersey_num}</Text>
          )}
        </View>

        <View style={styles.fieldPlayerNameContainer}>
          <Text style={styles.fieldPlayerName} numberOfLines={1}>
            {player?.player_short_name || player?.name || 'Jugador'}
          </Text>
        </View>
      </View>
    );
  };

  const renderRosterSection = (
    title: string,
    players: any[] | undefined,
    side: TeamSide,
    showEvents: boolean = true,
  ) => {
    if (!players || players.length === 0) {
      return null;
    }

    return (
      <View style={styles.rosterSection}>
        <View style={styles.sectionTitleContainer}>
          <View style={styles.sectionTitleLine} />

          <Text style={styles.sectionTitle}>{title}</Text>

          <View style={styles.sectionCount}>
            <Text style={styles.sectionCountText}>{players.length}</Text>
          </View>

          <View style={styles.sectionTitleLine} />
        </View>

        <View style={styles.rosterList}>
          {players.map((player, index) => (
            <View
              key={`${side}_${title}_${player?.jersey_num}_${player?.name}_${index}`}
              style={styles.playerCard}
            >
              {/* POSICIÓN */}
              <View style={styles.positionBadge}>
                <Text style={styles.positionText}>
                  {getPositionLabel(player?.formation_position)}
                </Text>
              </View>

              {/* NÚMERO */}
              <View style={styles.playerNumberContainer}>
                <Text style={styles.playerNumber}>
                  {player?.jersey_num ?? '-'}
                </Text>
              </View>

              {/* INFORMACIÓN DEL JUGADOR */}
              <View style={styles.playerDetails}>
                <Text style={styles.rosterPlayerName} numberOfLines={1}>
                  {player?.name || 'Jugador sin nombre'}
                </Text>

                <View style={styles.playerMeta}>
                  {player?.height ? (
                    <Text style={styles.metaText}>{player.height} m</Text>
                  ) : null}

                  {player?.age ? (
                    <Text style={styles.metaText}>{player.age} años</Text>
                  ) : null}
                </View>
              </View>

              {/* EVENTOS */}
              {showEvents && (
                <View style={styles.eventsContainer}>
                  {renderPlayerEvents(player)}
                </View>
              )}
            </View>
          ))}
        </View>
      </View>
    );
  };

  const selectedTeamIndex = teamLineUp === 'local' ? 0 : 1;
  const selectedTeam = teamLineUp === 'local' ? team1 : team2;

  const selectedTeamLineup = lineups?.lineups?.teams?.[selectedTeamIndex];

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* CANCHA Y FORMACIONES */}
        {lineups?.lineups === undefined ? (
          <View style={styles.noLineupContainer}>
            <FontAwesome5 name="futbol" size={34} color={Colors.YELLOW_LIGHT} />

            <Text style={styles.noLineupText}>
              No hay formación disponible todavía.
            </Text>
          </View>
        ) : (
          <View style={styles.fieldSection}>
            {renderTeamHeader(
              team1,
              lineups?.lineups?.teams?.[0]?.formation,
              'local',
            )}

            {/* CANCHA */}
            <View style={styles.pitch} onLayout={onFieldLayout}>
              {/* FRANJAS DEL CÉSPED */}
              <View style={styles.pitchStripeOne} />
              <View style={styles.pitchStripeTwo} />
              <View style={styles.pitchStripeThree} />
              <View style={styles.pitchStripeFour} />

              {/* LÍNEAS */}
              <View style={styles.pitchBorder} />
              <View style={styles.midfieldLine} />
              <View style={styles.centerCircle} />
              <View style={styles.centerSpot} />

              {/* ÁREA SUPERIOR */}
              <View style={styles.penaltyAreaTop} />
              <View style={styles.goalAreaTop} />
              <View style={styles.penaltySpotTop} />

              {/* ÁREA INFERIOR */}
              <View style={styles.penaltyAreaBottom} />
              <View style={styles.goalAreaBottom} />
              <View style={styles.penaltySpotBottom} />

              {/* MITAD EXCLUSIVA DEL LOCAL */}
              <View style={styles.localHalf}>
                <View style={styles.halfLabelContainer}>
                  <Text style={styles.halfLabel}>LOCAL</Text>
                </View>

                {lineups?.lineups?.teams?.[0]?.starting?.map((player, index) =>
                  renderFieldPlayer(player, index, 'local'),
                )}
              </View>

              {/* MITAD EXCLUSIVA DEL VISITANTE */}
              <View style={styles.visitorHalf}>
                <View style={styles.halfLabelContainer}>
                  <Text style={styles.halfLabel}>VISITANTE</Text>
                </View>

                {lineups?.lineups?.teams?.[1]?.starting?.map((player, index) =>
                  renderFieldPlayer(player, index, 'visitante'),
                )}
              </View>
            </View>

            {renderTeamHeader(
              team2,
              lineups?.lineups?.teams?.[1]?.formation,
              'visitante',
            )}
          </View>
        )}

        {/* PLANTELES */}
        <View style={styles.rosterContainer}>
          <View style={styles.rosterHeader}>
            <Text style={styles.rosterTitle}>Planteles</Text>

            <Text style={styles.rosterSubtitle}>
              Consultá los jugadores y sus estadísticas
            </Text>
          </View>

          {/* SELECTOR DE EQUIPOS */}
          <View style={styles.teamSelector}>
            <Pressable
              onPress={() => setTeamLineUp('local')}
              style={[
                styles.teamSelectorButton,
                teamLineUp === 'local' && styles.teamSelectorButtonActive,
              ]}
            >
              <Image
                source={{
                  uri: `https://api.promiedos.com.ar/images/team/${team1?.id}/2`,
                }}
                style={styles.selectorLogo}
                contentFit="contain"
              />

              <View style={styles.selectorTextContainer}>
                <Text
                  style={[
                    styles.selectorTeamName,
                    teamLineUp === 'local' && styles.selectorTeamNameActive,
                  ]}
                  numberOfLines={1}
                >
                  {team1?.name || 'Local'}
                </Text>

                <Text style={styles.selectorTeamLabel}>LOCAL</Text>
              </View>

              {teamLineUp === 'local' && (
                <FontAwesome
                  name="check-circle"
                  size={17}
                  color={Colors.YELLOW_LIGHT}
                />
              )}
            </Pressable>

            <Pressable
              onPress={() => setTeamLineUp('visitante')}
              style={[
                styles.teamSelectorButton,
                teamLineUp === 'visitante' && styles.teamSelectorButtonActive,
              ]}
            >
              <Image
                source={{
                  uri: `https://api.promiedos.com.ar/images/team/${team2?.id}/2`,
                }}
                style={styles.selectorLogo}
                contentFit="contain"
              />

              <View style={styles.selectorTextContainer}>
                <Text
                  style={[
                    styles.selectorTeamName,
                    teamLineUp === 'visitante' && styles.selectorTeamNameActive,
                  ]}
                  numberOfLines={1}
                >
                  {team2?.name || 'Visitante'}
                </Text>

                <Text style={styles.selectorTeamLabel}>VISITANTE</Text>
              </View>

              {teamLineUp === 'visitante' && (
                <FontAwesome
                  name="check-circle"
                  size={17}
                  color={Colors.YELLOW_LIGHT}
                />
              )}
            </Pressable>
          </View>

          {/* EQUIPO SELECCIONADO */}
          <View style={styles.selectedTeamHeader}>
            <Image
              source={{
                uri: `https://api.promiedos.com.ar/images/team/${selectedTeam?.id}/2`,
              }}
              style={styles.selectedTeamLogo}
              contentFit="contain"
            />

            <View style={styles.selectedTeamInfo}>
              <Text style={styles.selectedTeamName}>{selectedTeam?.name}</Text>

              <Text style={styles.selectedTeamFormation}>
                Formación: {selectedTeamLineup?.formation || 'No disponible'}
              </Text>
            </View>
          </View>

          {/* AMBAS PLANTILLAS PERMANECEN MONTADAS */}

          {/* PLANTILLA LOCAL */}
          <View
            style={{
              display: teamLineUp === 'local' ? 'flex' : 'none',
            }}
          >
            {renderRosterSection(
              'Titulares',
              lineups?.lineups?.teams?.[0]?.starting,
              'local',
            )}

            {renderRosterSection(
              'Suplentes',
              lineups?.lineups?.teams?.[0]?.bench,
              'local',
            )}

            {renderRosterSection(
              'Lesionados',
              lineups?.missing_players?.[0],
              'local',
              false,
            )}
          </View>

          {/* PLANTILLA VISITANTE */}
          <View
            style={{
              display: teamLineUp === 'visitante' ? 'flex' : 'none',
            }}
          >
            {renderRosterSection(
              'Titulares',
              lineups?.lineups?.teams?.[1]?.starting,
              'visitante',
            )}

            {renderRosterSection(
              'Suplentes',
              lineups?.lineups?.teams?.[1]?.bench,
              'visitante',
            )}

            {renderRosterSection(
              'Lesionados',
              lineups?.missing_players?.[1],
              'visitante',
              false,
            )}
          </View>

          {!selectedTeamLineup?.starting?.length &&
            !selectedTeamLineup?.bench?.length &&
            !lineups?.missing_players?.[selectedTeamIndex]?.length && (
              <View style={styles.emptyRoster}>
                <FontAwesome5
                  name="users"
                  size={28}
                  color={Colors.WHITE_GRAY}
                />

                <Text style={styles.emptyRosterText}>
                  No hay información disponible para este equipo.
                </Text>
              </View>
            )}
        </View>
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingBottom: 24,
  },

  fieldSection: {
    width: '100%',
    alignItems: 'center',
  },

  // CABECERAS DE EQUIPOS
  teamHeader: {
    width: '100%',
    maxWidth: 560,
    minHeight: 76,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginVertical: 7,
    borderRadius: 16,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  teamHeaderMain: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    minWidth: 0,
    gap: 11,
  },

  teamLogoContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.DARK_BLUE,
  },

  teamLogo: {
    width: 38,
    height: 38,
  },

  teamHeaderInfo: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  teamName: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(15),
    fontWeight: '800',
  },

  teamHeaderSubtitle: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  formationBadge: {
    backgroundColor: Colors.DARK_BLUE,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  formationLabel: {
    fontSize: 8,
    color: Colors.WHITE_GRAY,
    opacity: 0.65,
    fontWeight: '800',
    letterSpacing: 1,
  },

  formationValue: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(15),
    fontWeight: '900',
    marginTop: 3,
  },

  // CANCHA
  pitch: {
    width: '100%',
    maxWidth: 560,
    aspectRatio: 0.72,
    alignSelf: 'center',
    backgroundColor: '#174A34',
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.45)',
  },

  pitchStripeOne: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(255,255,255,0.035)',
  },

  pitchStripeTwo: {
    position: 'absolute',
    top: '25%',
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(0,0,0,0.07)',
  },

  pitchStripeThree: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(255,255,255,0.035)',
  },

  pitchStripeFour: {
    position: 'absolute',
    top: '75%',
    left: 0,
    right: 0,
    height: '25%',
    backgroundColor: 'rgba(0,0,0,0.07)',
  },

  pitchBorder: {
    position: 'absolute',
    top: 9,
    bottom: 9,
    left: 9,
    right: 9,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    borderRadius: 5,
  },

  midfieldLine: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1.5,
    backgroundColor: 'rgba(255,255,255,0.5)',
    zIndex: 1,
  },

  centerCircle: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    transform: [{ translateX: -38 }, { translateY: -38 }],
    zIndex: 1,
  },

  centerSpot: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.65)',
    transform: [{ translateX: -3 }, { translateY: -3 }],
    zIndex: 1,
  },

  penaltyAreaTop: {
    position: 'absolute',
    top: 0,
    left: '17%',
    width: '66%',
    height: '13%',
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: 'rgba(255,255,255,0.42)',
    zIndex: 1,
  },

  goalAreaTop: {
    position: 'absolute',
    top: 0,
    left: '32%',
    width: '36%',
    height: '5%',
    borderWidth: 1.5,
    borderTopWidth: 0,
    borderColor: 'rgba(255,255,255,0.42)',
    zIndex: 1,
  },

  penaltySpotTop: {
    position: 'absolute',
    top: '10%',
    left: '50%',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.65)',
    transform: [{ translateX: -2.5 }],
    zIndex: 1,
  },

  penaltyAreaBottom: {
    position: 'absolute',
    bottom: 0,
    left: '17%',
    width: '66%',
    height: '13%',
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.42)',
    zIndex: 1,
  },

  goalAreaBottom: {
    position: 'absolute',
    bottom: 0,
    left: '32%',
    width: '36%',
    height: '5%',
    borderWidth: 1.5,
    borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.42)',
    zIndex: 1,
  },

  penaltySpotBottom: {
    position: 'absolute',
    bottom: '10%',
    left: '50%',
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.65)',
    transform: [{ translateX: -2.5 }],
    zIndex: 1,
  },

  // MITADES INDEPENDIENTES
  localHalf: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    overflow: 'hidden',
    zIndex: 3,
  },

  visitorHalf: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
    overflow: 'hidden',
    zIndex: 3,
  },

  halfLabelContainer: {
    position: 'absolute',
    top: 5,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 2,
  },

  halfLabel: {
    color: 'rgba(255,255,255,0.38)',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 2,
  },

  // JUGADORES DE LA CANCHA
  fieldPlayer: {
    position: 'absolute',
    width: PLAYER_MARKER_WIDTH,
    height: PLAYER_MARKER_HEIGHT,
    alignItems: 'center',
    justifyContent: 'flex-start',
    zIndex: 5,
  },

  shirtContainer: {
    width: 33,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },

  shirtNumber: {
    position: 'absolute',
    top: 9,
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '900',
    textShadowColor: 'rgba(0,0,0,0.8)',
    textShadowRadius: 3,
  },

  fieldPlayerNameContainer: {
    maxWidth: PLAYER_MARKER_WIDTH,
    minWidth: 35,
    backgroundColor: 'rgba(5,15,25,0.88)',
    borderRadius: 5,
    paddingHorizontal: 5,
    paddingVertical: 2,
    marginTop: 1,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
  },

  fieldPlayerName: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '800',
    textAlign: 'center',
  },

  // SIN FORMACIÓN
  noLineupContainer: {
    minHeight: 160,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    padding: 20,
    gap: 14,
  },

  noLineupText: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(15),
    fontWeight: '700',
    textAlign: 'center',
  },

  // PLANTELES
  rosterContainer: {
    width: '100%',
    marginTop: 24,
  },

  rosterHeader: {
    marginBottom: 18,
    paddingHorizontal: 4,
  },

  rosterTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(23),
    fontWeight: '900',
  },

  rosterSubtitle: {
    color: Colors.WHITE_GRAY,
    opacity: 0.6,
    fontSize: RFValue(11),
    marginTop: 4,
  },

  // SELECTOR
  teamSelector: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginBottom: 18,
  },

  teamSelectorButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 75,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    borderRadius: 13,
  },

  teamSelectorButtonActive: {
    backgroundColor: Colors.SLAT_BLUE,
    borderColor: Colors.YELLOW_LIGHT,
    borderWidth: 1.5,
  },

  selectorLogo: {
    width: 34,
    height: 34,
    flexShrink: 0,
  },

  selectorTextContainer: {
    flex: 1,
    minWidth: 0,
    gap: 4,
  },

  selectorTeamName: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(11),
    fontWeight: '800',
  },

  selectorTeamNameActive: {
    color: Colors.YELLOW_LIGHT,
  },

  selectorTeamLabel: {
    color: Colors.WHITE_GRAY,
    opacity: 0.55,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1,
  },

  // EQUIPO SELECCIONADO
  selectedTeamHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    borderRadius: 15,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    marginBottom: 12,
  },

  selectedTeamLogo: {
    width: 46,
    height: 46,
  },

  selectedTeamInfo: {
    flex: 1,
    minWidth: 0,
  },

  selectedTeamName: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(15),
    fontWeight: '900',
  },

  selectedTeamFormation: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(11),
    marginTop: 4,
    fontWeight: '700',
  },

  // SECCIONES
  rosterSection: {
    width: '100%',
    marginTop: 12,
  },

  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },

  sectionTitleLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.BLUE_BORDER,
  },

  sectionTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(15),
    fontWeight: '900',
  },

  sectionCount: {
    minWidth: 23,
    height: 23,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.SLAT_BLUE,
    paddingHorizontal: 5,
  },

  sectionCountText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 11,
    fontWeight: '900',
  },

  rosterList: {
    gap: 9,
  },

  // FILAS SIMÉTRICAS
  playerCard: {
    width: '100%',
    minHeight: 72,
    paddingHorizontal: 10,
    paddingVertical: 10,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  positionBadge: {
    width: 42,
    height: 34,
    flexShrink: 0,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.SLAT_BLUE,
  },

  positionText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 10,
    fontWeight: '900',
    textAlign: 'center',
  },

  playerNumberContainer: {
    width: 27,
    flexShrink: 0,
    alignItems: 'center',
  },

  playerNumber: {
    color: Colors.RED_CHANGE_PLAYER,
    fontSize: RFValue(14),
    fontWeight: '900',
  },

  playerDetails: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    gap: 5,
  },

  rosterPlayerName: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(12),
    fontWeight: '800',
  },

  playerMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 9,
  },

  metaText: {
    color: Colors.WHITE_GRAY,
    opacity: 0.65,
    fontSize: 10,
    fontWeight: '600',
  },

  // EVENTOS
  eventsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexShrink: 0,
    gap: 4,
  },

  eventItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  eventNumber: {
    color: Colors.WHITE_GRAY,
    fontSize: 10,
    fontWeight: '900',
  },

  eventSeparator: {
    color: Colors.WHITE_GRAY,
    opacity: 0.35,
    fontSize: 13,
    marginHorizontal: 2,
  },

  // LISTA VACÍA
  emptyRoster: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 12,
    borderRadius: 14,
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
    borderWidth: 1,
    borderColor: Colors.BLUE_BORDER,
  },

  emptyRosterText: {
    color: Colors.WHITE_GRAY,
    opacity: 0.65,
    textAlign: 'center',
    fontSize: RFValue(12),
  },
});

export default MatchLineUp;
