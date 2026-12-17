import { Colors } from '@/constants/colors/colors';
import { GameInfoItem } from '@/types/game_info';
import { StyleSheet, Text, View } from 'react-native';

const MatchGameInfo = ({ game_info }: { game_info: GameInfoItem[] }) => {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header_container}>
          <View style={styles.header_accent} />
          <Text style={styles.info_header_text}>Información del partido</Text>
        </View>

        <View style={styles.info_list}>
          {game_info.map((info, index) => (
            <View
              key={index}
              style={[
                styles.info_container,
                index === game_info.length - 1 && styles.last_info_container,
              ]}
            >
              <Text style={styles.info_name_text}>{info.name}</Text>

              <Text style={styles.info_value_text}>{info.value}</Text>
            </View>
          ))}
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
    marginTop: 15,
    marginBottom: 20,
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
    marginBottom: 15,
  },

  header_accent: {
    width: 4,
    height: 23,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },

  info_header_text: {
    fontSize: 19,
    color: Colors.WHITE_GRAY,
    fontWeight: 'bold',
    letterSpacing: 0.3,
  },

  info_list: {
    gap: 0,
  },

  info_container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(148, 163, 184, 0.13)',
  },

  last_info_container: {
    borderBottomWidth: 0,
    paddingBottom: 2,
  },

  info_name_text: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: '#A9BAD0',
    fontWeight: '600',
  },

  info_value_text: {
    flex: 1,
    minWidth: 0,
    fontSize: 14,
    color: Colors.YELLOW_LIGHT,
    fontWeight: 'bold',
    textAlign: 'right',
  },
});

export default MatchGameInfo;
