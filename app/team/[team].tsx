import FixtureTeam from '@/components/team/fixture/fixture';
import SquadTeam from '@/components/team/squad/squad';
import FavoriteModal from '@/components/team/squad/squad_FavoriteModal/squad_FavoriteModal';
import { Colors } from '@/constants/colors/colors';
import useTeamInfo from '@/hooks/team_info/team_info';
import { useFavoritesStore } from '@/store/favorites';
import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

const Team = () => {
  const { team } = useLocalSearchParams();

  const teamId = Array.isArray(team) ? team[0] : team;

  const { width } = useWindowDimensions();

  const { data, isLoading, error } = useTeamInfo(teamId);

  const [ActiveSection, setActiveSection] = useState<
    'plantel' | 'partidos' | 'info'
  >('plantel');

  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'add' | 'remove'>('add');

  const { addFavorite, removeFavorite, isFavorite, getAllTeams } =
    useFavoritesStore();

  const IsFavoriteTeam = isFavorite(teamId);

  const handleTeamFavorites = (): void => {
    if (IsFavoriteTeam) {
      removeFavorite(teamId);
      setModalType('remove');
    } else if (data?.competitor) {
      addFavorite(data?.competitor);
      setModalType('add');
    }

    setModalVisible(true);
    setTimeout(() => setModalVisible(false), 2100);
  };

  const renderSection = () => {
    switch (ActiveSection) {
      case 'plantel':
        if (!data?.squad && !isLoading) {
          return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>👥</Text>
              <Text style={styles.emptyTitle}>Plantel no disponible</Text>
              <Text style={styles.emptyDescription}>
                No hay datos de plantel disponibles para este equipo.
              </Text>
            </View>
          );
        }

        return <SquadTeam squad={data?.squad} loading={isLoading} />;

      case 'partidos':
        if (!data?.games && !isLoading) {
          return (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>⚽</Text>
              <Text style={styles.emptyTitle}>Partidos no disponibles</Text>
              <Text style={styles.emptyDescription}>
                No hay datos de partidos disponibles para este equipo.
              </Text>
            </View>
          );
        }

        return <FixtureTeam fixture={data?.games} loading={isLoading} />;

      case 'info':
        return <></>;

      default:
        return <></>;
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: data?.competitor?.name || ' ',
          headerStyle: {
            backgroundColor: Colors.DARK_BLUE,
          },
          headerTintColor: Colors.WHITE_GRAY,
          headerTitleStyle: {
            fontWeight: '800',
          },
        }}
      />

      <ScrollView
        style={styles.mainScroll}
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: width < 360 ? 11 : 15,
          },
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {/* Encabezado del equipo */}
        <View style={styles.teamHeaderCard}>
          <View style={styles.headerGlowOne} />
          <View style={styles.headerGlowTwo} />

          <View style={styles.teamLogoContainer}>
            <View style={styles.teamLogoInner}>
              <Image
                source={`https://api.promiedos.com.ar/images/team/${team}/4`}
                style={styles.teamImage}
                contentFit="contain"
                transition={200}
              />
            </View>
          </View>

          <Text
            style={styles.text_name_team}
            numberOfLines={2}
            adjustsFontSizeToFit
          >
            {data?.competitor?.name || 'Cargando equipo...'}
          </Text>
        </View>

        {/* Navegación */}
        <View style={styles.navigationCard}>
          <Text style={styles.navigationTitle}>Explorar equipo</Text>

          <View style={styles.container_buttons}>
            <Pressable
              style={({ pressed }) => [
                styles.button_pressable,
                ActiveSection === 'plantel' && styles.buttonActive,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setActiveSection('plantel')}
            >
              <View
                style={[
                  styles.buttonIconContainer,
                  ActiveSection === 'plantel' && styles.buttonIconActive,
                ]}
              >
                <Text style={styles.buttonIcon}>👥</Text>
              </View>

              <Text
                style={[
                  styles.text_buttons,
                  ActiveSection === 'plantel' && styles.textButtonActive,
                ]}
              >
                Plantel
              </Text>

              {ActiveSection === 'plantel' && (
                <View style={styles.activeIndicator} />
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button_pressable,
                ActiveSection === 'partidos' && styles.buttonActive,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => setActiveSection('partidos')}
            >
              <View
                style={[
                  styles.buttonIconContainer,
                  ActiveSection === 'partidos' && styles.buttonIconActive,
                ]}
              >
                <Text style={styles.buttonIcon}>⚽</Text>
              </View>

              <Text
                style={[
                  styles.text_buttons,
                  ActiveSection === 'partidos' && styles.textButtonActive,
                ]}
              >
                Partidos
              </Text>

              {ActiveSection === 'partidos' && (
                <View style={styles.activeIndicator} />
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.button_pressable,
                styles.favoriteButton,
                pressed && styles.buttonPressed,
              ]}
              onPress={() => handleTeamFavorites()}
            >
              <View
                style={[
                  styles.buttonIconContainer,
                  IsFavoriteTeam && styles.favoriteIconActive,
                ]}
              >
                <Text style={styles.buttonIcon}>
                  {IsFavoriteTeam ? '★' : '☆'}
                </Text>
              </View>

              <Text
                style={[
                  styles.text_buttons,
                  styles.favoriteButtonText,
                  IsFavoriteTeam && styles.favoriteTextActive,
                ]}
                numberOfLines={2}
                adjustsFontSizeToFit
              >
                {IsFavoriteTeam ? 'Quitar favorito' : 'Agregar favorito'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Contenido */}
        <View style={styles.contentContainer}>
          {error ? (
            <View style={styles.errorContainer}>
              <View style={styles.errorIconContainer}>
                <Text style={styles.errorIcon}>!</Text>
              </View>

              <Text style={styles.errorTitle}>No se pudo cargar el equipo</Text>

              <Text style={styles.errorDescription}>
                Ocurrió un problema al obtener la información del equipo.
              </Text>
            </View>
          ) : (
            renderSection()
          )}
        </View>
      </ScrollView>

      <FavoriteModal
        visible={modalVisible}
        type={modalType}
        teamName={data?.competitor?.name ?? ''}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
  },

  mainScroll: {
    flex: 1,
  },

  scrollContent: {
    paddingTop: 15,
    paddingBottom: 30,
    alignItems: 'center',
    flexGrow: 1,
  },

  teamHeaderCard: {
    width: '100%',
    maxWidth: 560,
    minHeight: 190,
    backgroundColor: '#142D4C',
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 21,
    paddingHorizontal: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(91, 169, 255, 0.25)',
    elevation: 5,
    shadowColor: '#168BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },

  headerGlowOne: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 100,
    backgroundColor: 'rgba(48, 135, 255, 0.10)',
    top: -125,
    left: -65,
  },

  headerGlowTwo: {
    position: 'absolute',
    width: 170,
    height: 170,
    borderRadius: 100,
    backgroundColor: 'rgba(139, 92, 246, 0.09)',
    bottom: -125,
    right: -60,
  },

  teamLogoContainer: {
    width: 91,
    height: 91,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  teamLogoInner: {
    width: 73,
    height: 73,
    borderRadius: 23,
    backgroundColor: 'rgba(255,255,255,0.94)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
  },

  teamImage: {
    width: '100%',
    height: '100%',
  },

  text_name_team: {
    fontSize: 23,
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
    maxWidth: '95%',
    letterSpacing: 0.2,
  },

  teamHeaderAccent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 13,
  },

  accentLineBlue: {
    width: 25,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#48A8FF',
  },

  accentLinePurple: {
    width: 25,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#9B83FF',
  },

  accentLineTurquoise: {
    width: 25,
    height: 3,
    borderRadius: 3,
    backgroundColor: '#42D9CE',
  },

  navigationCard: {
    width: '100%',
    maxWidth: 560,
    backgroundColor: '#142943',
    borderRadius: 19,
    padding: 13,
    marginTop: 15,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  navigationTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#AFC5DF',
    marginBottom: 12,
    paddingHorizontal: 3,
  },

  container_buttons: {
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'space-between',
    gap: 8,
  },

  button_pressable: {
    flex: 1,
    minWidth: 0,
    minHeight: 91,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingHorizontal: 4,
    paddingVertical: 10,
    backgroundColor: 'rgba(255,255,255,0.035)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    position: 'relative',
    overflow: 'hidden',
  },

  buttonActive: {
    backgroundColor: 'rgba(56, 139, 220, 0.17)',
    borderColor: 'rgba(93, 177, 255, 0.48)',
  },

  favoriteButton: {
    backgroundColor: 'rgba(255, 211, 106, 0.055)',
    borderColor: 'rgba(255, 211, 106, 0.17)',
  },

  buttonPressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },

  buttonIconContainer: {
    width: 37,
    height: 37,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.07)',
    marginBottom: 7,
  },

  buttonIconActive: {
    backgroundColor: 'rgba(72, 168, 255, 0.18)',
  },

  favoriteIconActive: {
    backgroundColor: 'rgba(255, 211, 106, 0.17)',
  },

  buttonIcon: {
    fontSize: 19,
    color: Colors.YELLOW_LIGHT,
  },

  text_buttons: {
    fontSize: 12,
    fontWeight: '800',
    color: '#AFC5DF',
    textAlign: 'center',
  },

  textButtonActive: {
    color: '#80C4FF',
  },

  favoriteButtonText: {
    color: '#E4C77D',
  },

  favoriteTextActive: {
    color: '#FFD36A',
  },

  activeIndicator: {
    position: 'absolute',
    bottom: 0,
    width: '45%',
    height: 3,
    borderTopLeftRadius: 5,
    borderTopRightRadius: 5,
    backgroundColor: '#55B5FF',
  },

  contentContainer: {
    width: '100%',
    maxWidth: 560,
    marginTop: 17,
  },

  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    backgroundColor: '#142943',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },

  loadingIconContainer: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: 'rgba(75, 159, 255, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  loadingTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: 16,
    fontWeight: '900',
  },

  loadingDescription: {
    color: '#91AAC5',
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },

  errorContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
    backgroundColor: '#402B38',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 133, 133, 0.2)',
  },

  errorIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 133, 133, 0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },

  errorIcon: {
    fontSize: 25,
    color: '#FF8585',
    fontWeight: '900',
  },

  errorTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: '#FFB0B0',
    textAlign: 'center',
  },

  errorDescription: {
    color: '#D9B9C0',
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 7,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 35,
    paddingHorizontal: 20,
    backgroundColor: '#142943',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  emptyIcon: {
    fontSize: 30,
    marginBottom: 12,
  },

  emptyTitle: {
    fontSize: 15,
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
  },

  emptyDescription: {
    fontSize: 12,
    color: '#91AAC5',
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 7,
  },
});

export default Team;
