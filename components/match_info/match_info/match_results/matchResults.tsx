import { Colors } from '@/constants/colors/colors';
import { RecentForm } from '@/types/game_info';
import { Image } from 'expo-image';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const { width } = Dimensions.get('window');

type teamInfo = {
  name: string;
  id: string | undefined;
};

const MatchResults = ({
  recent,
  team1Info,
  team2Info,
}: {
  recent: RecentForm;
  team1Info: teamInfo;
  team2Info: teamInfo;
}) => {
  const renderResults = (results: number[]) => (
    <View style={styles.last_results_container}>
      {results.map((value, index) => (
        <View
          key={index}
          style={[
            styles.result_badge,
            {
              backgroundColor:
                value === 1 ? '#168B55' : value === 0 ? '#B93646' : '#A18128',
            },
          ]}
        >
          <Text style={styles.text_recent}>
            {value === 1 ? 'V' : value === 0 ? 'P' : 'E'}
          </Text>
        </View>
      ))}
    </View>
  );

  const renderTeam = (team: teamInfo, results: number[]) => (
    <View style={styles.team_container}>
      <View style={styles.image_container}>
        <View style={styles.logo_background}>
          <Image
            source={{
              uri: `https://api.promiedos.com.ar/images/team/${team.id}/2`,
            }}
            style={styles.team_logo}
            contentFit="contain"
          />
        </View>

        <Text
          style={styles.team_name_text}
          numberOfLines={2}
          ellipsizeMode="tail"
        >
          {team.name}
        </Text>
      </View>

      <View style={styles.results_section}>
        <Text style={styles.results_label}>ÚLTIMOS 5</Text>
        {renderResults(results)}
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header_container}>
          <View style={styles.header_accent} />
          <Text style={styles.title_text}>Últimos partidos</Text>
        </View>

        <View style={styles.teams_container}>
          {renderTeam(team1Info, recent.home)}

          <View style={styles.center_separator}>
            <Text style={styles.separator_text}>VS</Text>
          </View>

          {renderTeam(team2Info, recent.away)}
        </View>

        <View style={styles.legend_container}>
          <View style={styles.legend_item}>
            <View style={[styles.legend_dot, { backgroundColor: '#168B55' }]} />
            <Text style={styles.legend_text}>Victoria</Text>
          </View>

          <View style={styles.legend_item}>
            <View style={[styles.legend_dot, { backgroundColor: '#A18128' }]} />
            <Text style={styles.legend_text}>Empate</Text>
          </View>

          <View style={styles.legend_item}>
            <View style={[styles.legend_dot, { backgroundColor: '#B93646' }]} />
            <Text style={styles.legend_text}>Derrota</Text>
          </View>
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
    marginTop: 10,
    marginBottom: 15,
  },

  card: {
    backgroundColor: '#14243A',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: '#29476B',
    overflow: 'hidden',
  },

  header_container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },

  header_accent: {
    width: 4,
    height: 23,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },

  title_text: {
    fontSize: RFValue(18),
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  teams_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },

  team_container: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderRadius: 14,
    paddingVertical: 15,
    paddingHorizontal: 5,
    borderWidth: 1,
    borderColor: 'rgba(148,163,184,0.10)',
  },

  image_container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    gap: 10,
  },

  logo_background: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(56,189,248,0.09)',
    borderWidth: 1,
    borderColor: 'rgba(56,189,248,0.22)',
  },

  team_logo: {
    width: 43,
    height: 43,
  },

  team_name_text: {
    fontSize: RFValue(13),
    fontWeight: 'bold',
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
    minHeight: 36,
    paddingHorizontal: 3,
  },

  results_section: {
    width: '100%',
    alignItems: 'center',
    marginTop: 14,
  },

  results_label: {
    fontSize: 9,
    color: '#8195AD',
    fontWeight: 'bold',
    letterSpacing: 1,
    marginBottom: 9,
  },

  last_results_container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 5,
  },

  result_badge: {
    width: 25,
    height: 25,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },

  text_recent: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: RFValue(11),
  },

  center_separator: {
    width: 25,
    alignItems: 'center',
    justifyContent: 'center',
  },

  separator_text: {
    color: '#647D99',
    fontSize: 11,
    fontWeight: '900',
  },

  legend_container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 18,
    marginTop: 20,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: 'rgba(148,163,184,0.12)',
  },

  legend_item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },

  legend_dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },

  legend_text: {
    fontSize: 10,
    color: '#9AADC2',
    fontWeight: '600',
  },
});

export default MatchResults;
