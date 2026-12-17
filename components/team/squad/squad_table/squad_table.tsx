import { Colors } from '@/constants/colors/colors';
import { SquadGroup } from '@/types/team_info';
import { StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const SquadTable = ({ squad }: { squad: SquadGroup }) => {
  return (
    <View style={styles.container}>
      <View style={styles.section_header}>
        <View style={styles.sectionDot} />
        <Text style={styles.section_header_text}>{squad.name}</Text>
        <View style={styles.sectionLine} />
        <Text style={styles.sectionCount}>{squad.rows?.length ?? 0}</Text>
      </View>

      {squad.rows.map((player, index) => (
        <View
          key={`${player.entity.object.name}_${player.entity.object.birthdate}`}
          style={[
            styles.player_row,
            {
              backgroundColor: index % 2 === 0 ? '#172F4A' : '#142A43',
            },
          ]}
        >
          <View style={styles.num_container}>
            <Text style={styles.num_text}>
              {player?.entity?.object?.num ?? '-'}
            </Text>
          </View>

          <View style={styles.name_container}>
            <Text
              style={styles.name_text}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {player?.entity?.object?.name}
            </Text>
          </View>

          <View style={styles.stat_container}>
            <Text style={styles.stat_text}>
              {player?.entity?.object?.age ?? '-'}
            </Text>
          </View>

          <View style={styles.stat_container}>
            <Text style={styles.stat_text}>
              {player?.entity?.object?.height ?? '-'}
            </Text>
          </View>
        </View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },

  section_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingVertical: 12,
    paddingHorizontal: 13,
    backgroundColor: '#152D48',
    marginTop: 3,
  },

  sectionDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  section_header_text: {
    fontSize: RFValue(12),
    fontWeight: '900',
    color: Colors.YELLOW_LIGHT,
    letterSpacing: 0.6,
  },

  sectionLine: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },

  sectionCount: {
    color: '#819BB7',
    fontSize: RFValue(11),
    fontWeight: '800',
  },

  player_row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 53,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255,255,255,0.07)',
  },

  num_container: {
    width: 38,
    alignItems: 'center',
  },

  num_text: {
    fontSize: RFValue(12),
    color: '#83A6C9',
    fontWeight: '900',
  },

  name_container: {
    flex: 1,
    paddingLeft: 8,
    paddingRight: 5,
  },

  name_text: {
    fontSize: RFValue(13),
    fontWeight: '700',
    color: Colors.WHITE_GRAY,
  },

  stat_container: {
    width: 49,
    alignItems: 'center',
  },

  stat_text: {
    fontSize: RFValue(12),
    fontWeight: '800',
    color: '#C5D8EB',
  },
});

export default SquadTable;
