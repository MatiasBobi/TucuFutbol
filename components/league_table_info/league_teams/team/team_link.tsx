import { Colors } from '@/constants/colors/colors';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';

export const TeamLink = ({
  id,
  team_name,
}: {
  id: string;
  team_name: string;
}) => {
  const { width } = useWindowDimensions();

  const imageSize = width < 360 ? 48 : width < 400 ? 54 : 60;

  return (
    <Link
      href={{
        pathname: '/team/[team]',
        params: { team: id },
      }}
      style={styles.teamLink_container}
    >
      <View style={styles.teamView_link_container}>
        <View style={styles.image_background}>
          <Image
            source={`https://api.promiedos.com.ar/images/team/${id}/4`}
            style={{
              width: imageSize,
              height: imageSize,
            }}
            contentFit="contain"
            transition={200}
          />
        </View>

        <View style={styles.teamName_container}>
          <Text style={styles.teamLink} numberOfLines={2} ellipsizeMode="tail">
            {team_name}
          </Text>
        </View>

        <View style={styles.bottom_accent} />
      </View>
    </Link>
  );
};

const styles = StyleSheet.create({
  teamLink_container: {
    width: '100%',
  },

  teamView_link_container: {
    width: '100%',
    aspectRatio: 0.78,
    minHeight: 135,
    maxHeight: 180,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#192E49',
    borderRadius: 17,
    paddingHorizontal: 5,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 91, 0.13)',

    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.2,
    shadowRadius: 7,
    elevation: 4,
  },

  image_background: {
    width: '76%',
    aspectRatio: 1,
    maxWidth: 78,
    maxHeight: 78,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.055)',
    borderRadius: 100,
    marginBottom: 10,
  },

  teamName_container: {
    width: '100%',
    minHeight: 34,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },

  teamLink: {
    color: Colors.WHITE_GRAY,
    fontSize: 13,
    fontWeight: '800',
    textAlign: 'center',
    lineHeight: 17,
  },

  bottom_accent: {
    width: 23,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
    opacity: 0.75,
    marginTop: 9,
  },
});
