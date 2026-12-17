import { Colors } from '@/constants/colors/colors';
import { head_to_head } from '@/types/game_info';
import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

type teamInfo = {
  name: string;
  id: string | undefined;
};

const MatchVersus = ({
  headtohead,
  team1Info,
  team2Info,
}: {
  headtohead: head_to_head;
  team1Info: teamInfo;
  team2Info: teamInfo;
}) => {
  const renderTeam = (team: teamInfo, wins: number, side: 'left' | 'right') => (
    <View style={styles.summary_team}>
      <View style={styles.logo_container}>
        <Image
          source={{
            uri: `https://api.promiedos.com.ar/images/team/${team.id}/2`,
          }}
          style={styles.team_logo}
          contentFit="contain"
        />
      </View>

      <Text style={styles.summary_team_name} numberOfLines={2}>
        {team.name}
      </Text>

      <Text style={styles.wins_number}>{wins}</Text>
      <Text style={styles.summary_label}>Victorias</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        {/* Encabezado */}
        <View style={styles.header_container}>
          <View style={styles.header_accent} />
          <View style={styles.header_text_container}>
            <Text style={styles.title}>Historial entre equipos</Text>
            <Text style={styles.subtitle}>
              Últimos enfrentamientos directos
            </Text>
          </View>
        </View>

        {/* Resumen de enfrentamientos */}
        <View style={styles.summary_container}>
          {renderTeam(team1Info, headtohead.home_wins, 'left')}

          <View style={styles.draw_container}>
            <View style={styles.draw_circle}>
              <Text style={styles.draw_number}>{headtohead.draws}</Text>
            </View>
            <Text style={styles.draw_label}>Empates</Text>
          </View>

          {renderTeam(team2Info, headtohead.away_wins, 'right')}
        </View>

        {/* Separador */}
        <View style={styles.section_divider}>
          <View style={styles.divider_line} />
          <Text style={styles.section_label}>PARTIDOS ANTERIORES</Text>
          <View style={styles.divider_line} />
        </View>

        {/* Historial de partidos */}
        <View style={styles.matches_list}>
          {headtohead?.games?.map((match, index) => {
            const team1Win = match.scores?.[0] > match.scores?.[1];
            const team2Win = match.scores?.[1] > match.scores?.[0];

            return (
              <View key={match?.id ?? index} style={styles.match_card}>
                <View style={styles.match_league_container}>
                  <Text style={styles.match_league} numberOfLines={1}>
                    {match?.league?.name}
                  </Text>
                </View>

                <View style={styles.match_content}>
                  <View style={styles.match_team}>
                    <Text style={styles.match_team_name} numberOfLines={2}>
                      {match?.teams?.[0]?.short_name}
                    </Text>
                  </View>

                  <View style={styles.match_result}>
                    <View style={styles.score_container}>
                      <Text
                        style={[
                          styles.score_text,
                          team1Win && styles.winner_score,
                        ]}
                      >
                        {match?.scores?.[0]}
                      </Text>

                      <Text style={styles.score_separator}>-</Text>

                      <Text
                        style={[
                          styles.score_text,
                          team2Win && styles.winner_score,
                        ]}
                      >
                        {match?.scores?.[1]}
                      </Text>
                    </View>

                    <Text style={styles.match_date}>
                      {match?.start_time?.split(' ')?.[0]}
                    </Text>
                  </View>

                  <View style={styles.match_team}>
                    <Text style={styles.match_team_name} numberOfLines={2}>
                      {match?.teams?.[1]?.short_name}
                    </Text>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 600,
    alignSelf: 'center',
    marginVertical: 10,
  },

  card: {
    backgroundColor: '#14243A',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#29476B',
    padding: 15,
    overflow: 'hidden',
  },

  header_container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    marginBottom: 18,
  },

  header_accent: {
    width: 4,
    height: 35,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },

  header_text_container: {
    flex: 1,
    gap: 3,
  },

  title: {
    fontSize: RFValue(17),
    fontWeight: 'bold',
    color: Colors.WHITE_GRAY,
  },

  subtitle: {
    fontSize: RFValue(11),
    color: '#8298B2',
  },

  summary_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#0F1E31',
    borderRadius: 15,
    paddingVertical: 17,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.12)',
  },

  summary_team: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  logo_container: {
    width: 57,
    height: 57,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,189,248,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.20)',
    marginBottom: 9,
  },

  team_logo: {
    width: 39,
    height: 39,
  },

  summary_team_name: {
    fontSize: RFValue(11),
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
    textAlign: 'center',
    minHeight: 30,
    paddingHorizontal: 3,
  },

  wins_number: {
    fontSize: RFValue(23),
    color: '#38C98B',
    fontWeight: '900',
    marginTop: 5,
  },

  summary_label: {
    fontSize: RFValue(10),
    color: '#91A5BC',
    fontWeight: '600',
  },

  draw_container: {
    width: 65,
    alignItems: 'center',
    justifyContent: 'center',
  },

  draw_circle: {
    width: 43,
    height: 43,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(234,179,8,0.10)',
    borderWidth: 1,
    borderColor: 'rgba(234,179,8,0.30)',
  },

  draw_number: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(17),
    fontWeight: 'bold',
  },

  draw_label: {
    color: '#91A5BC',
    fontSize: RFValue(9),
    fontWeight: '600',
    marginTop: 6,
  },

  section_divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 22,
    marginBottom: 13,
  },

  divider_line: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(148,163,184,0.16)',
  },

  section_label: {
    color: '#8298B2',
    fontSize: 9,
    fontWeight: 'bold',
    letterSpacing: 1,
  },

  matches_list: {
    gap: 9,
  },

  match_card: {
    backgroundColor: '#1A304A',
    borderRadius: 12,
    padding: 11,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
  },

  match_league_container: {
    alignItems: 'center',
    marginBottom: 9,
  },

  match_league: {
    color: '#8CA5C1',
    fontSize: RFValue(10),
    fontWeight: '600',
    textAlign: 'center',
  },

  match_content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 5,
  },

  match_team: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  match_team_name: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(12),
    fontWeight: 'bold',
    textAlign: 'center',
  },

  match_result: {
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 75,
  },

  score_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },

  score_text: {
    color: '#C4D0DF',
    fontSize: RFValue(19),
    fontWeight: 'bold',
  },

  winner_score: {
    color: '#38C98B',
  },

  score_separator: {
    color: '#647D99',
    fontSize: RFValue(15),
    fontWeight: 'bold',
  },

  match_date: {
    color: '#8298B2',
    fontSize: RFValue(10),
    marginTop: 5,
  },
});

export default MatchVersus;
