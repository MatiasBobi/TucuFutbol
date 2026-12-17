import { ScreenContainer } from '@/components/ui/ScreenContainer';
import {
  GameInfoItem,
  RecentForm,
  Standings,
  head_to_head,
} from '@/types/game_info';
import { StyleSheet, Text, View } from 'react-native';
import MatchGameInfo from './match_game_info/matchGameInfo';
import MatchResults from './match_results/matchResults';
import MatchStandings from './match_standings/matchStandings';
import MatchVersus from './match_versus/matchVersus';

type teamInfo = {
  name: string;
  id: string | undefined;
};

const MatchInfoAndHistory = ({
  game_info,
  headtohead,
  recent,
  standings,
  team1Info,
  team2Info,
}: {
  game_info: GameInfoItem[] | undefined;
  headtohead: head_to_head | undefined;
  recent: RecentForm | undefined;
  standings: Standings | undefined;
  team1Info: teamInfo;
  team2Info: teamInfo;
}) => {
  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.intro_container}>
          <View style={styles.intro_accent} />

          <View style={styles.intro_text_container}>
            <Text style={styles.intro_title}>Análisis del partido</Text>
            <Text style={styles.intro_subtitle}>
              Estadísticas, historial y datos de los equipos
            </Text>
          </View>
        </View>

        {standings && (
          <View style={styles.section_container}>
            <MatchStandings standings={standings} />
          </View>
        )}

        {recent && (
          <View style={styles.section_container}>
            <MatchResults
              recent={recent}
              team1Info={team1Info}
              team2Info={team2Info}
            />
          </View>
        )}

        {headtohead && (
          <View style={styles.section_container}>
            <MatchVersus
              headtohead={headtohead}
              team1Info={team1Info}
              team2Info={team2Info}
            />
          </View>
        )}

        {game_info && (
          <View style={styles.section_container}>
            <MatchGameInfo game_info={game_info} />
          </View>
        )}

        <View style={styles.bottom_accent} />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 25,
  },

  intro_container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    marginBottom: 12,
    borderRadius: 16,
    backgroundColor: '#14243A',
    borderWidth: 1,
    borderColor: '#29476B',
  },

  intro_accent: {
    width: 5,
    height: 42,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },

  intro_text_container: {
    flex: 1,
    gap: 4,
  },

  intro_title: {
    color: '#F1F5F9',
    fontSize: 17,
    fontWeight: 'bold',
    letterSpacing: 0.2,
  },

  intro_subtitle: {
    color: '#8FA5BF',
    fontSize: 11,
    lineHeight: 16,
  },

  section_container: {
    width: '100%',
    marginBottom: 5,
  },

  bottom_accent: {
    height: 3,
    width: 45,
    borderRadius: 5,
    alignSelf: 'center',
    marginTop: 10,
    backgroundColor: '#29476B',
  },
});

export default MatchInfoAndHistory;
