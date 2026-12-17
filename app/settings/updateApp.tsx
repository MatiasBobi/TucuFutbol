import { Colors } from '@/constants/colors/colors';
import useCheckUpdates from '@/hooks/checkUpdates/useCheckUpdates';
import * as Application from 'expo-application';
import { Stack } from 'expo-router';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

type StatusCardProps = {
  title: string;
  description: string;
  icon: string;
  color: string;
  backgroundColor: string;
  children?: React.ReactNode;
};

const StatusCard = ({
  title,
  description,
  icon,
  color,
  backgroundColor,
  children,
}: StatusCardProps) => (
  <View style={[styles.statusCard, { backgroundColor }]}>
    <View style={styles.statusHeader}>
      <View
        style={[styles.statusIconContainer, { backgroundColor: `${color}20` }]}
      >
        <Text style={[styles.statusIcon, { color }]}>{icon}</Text>
      </View>

      <View style={styles.statusHeading}>
        <Text style={[styles.statusTitle, { color }]}>{title}</Text>
        <Text style={styles.statusDescription}>{description}</Text>
      </View>
    </View>

    {children}
  </View>
);

const UpdateButton = ({
  title,
  onPress,
  disabled = false,
  loading = false,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
}) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    style={({ pressed }) => [
      styles.primaryButton,
      disabled && styles.disabledButton,
      pressed && !disabled && styles.pressedButton,
    ]}
  >
    {loading ? (
      <ActivityIndicator color="#FFFFFF" size="small" />
    ) : (
      <Text style={styles.primaryButtonText}>{title}</Text>
    )}
  </Pressable>
);

const UpdateApp = () => {
  const { status, error, check, download, apply } = useCheckUpdates();
  const { width } = useWindowDimensions();

  const currentVersion = Application.nativeApplicationVersion ?? 'Desconocida';

  const isDownloading = status === 'downloading';

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Actualizaciones',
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
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingHorizontal: width < 360 ? 14 : width < 400 ? 18 : 22,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Encabezado */}
          <View style={styles.introContainer}>
            <Text style={styles.title}>Mantené tu app actualizada</Text>

            <Text style={styles.subtitle}>
              Comprobá si existe una nueva versión de TucuLive y disfrutá de las
              últimas mejoras.
            </Text>
          </View>

          {/* Versión instalada */}
          <View style={styles.versionCard}>
            <View style={styles.versionCardHeader}>
              <View style={styles.versionIconContainer}>
                <Text style={styles.versionIcon}>⚽</Text>
              </View>

              <View style={styles.versionInfo}>
                <Text style={styles.versionLabel}>TU VERSIÓN ACTUAL</Text>
                <Text style={styles.versionName}>TucuLive</Text>
              </View>

              <View style={styles.installedBadge}>
                <View style={styles.installedDot} />
                <Text style={styles.installedText}>Instalada</Text>
              </View>
            </View>

            <View style={styles.versionDivider} />

            <View style={styles.versionNumberContainer}>
              <Text style={styles.versionNumber}>{currentVersion}</Text>
              <Text style={styles.versionNumberCaption}>
                Versión instalada en tu dispositivo
              </Text>
            </View>
          </View>

          {/* Comprobación */}
          <View style={styles.checkCard}>
            <Text style={styles.checkCardTitle}>Buscar actualizaciones</Text>

            <Text style={styles.checkCardDescription}>
              Comprobá si hay una nueva versión disponible para descargar.
            </Text>

            <UpdateButton
              title="Comprobar actualizaciones"
              onPress={() => check()}
              disabled={isDownloading || status === 'ready'}
            />

            <View style={styles.secureInfo}>
              <Text style={styles.secureIcon}>✓</Text>
              <Text style={styles.secureText}>
                Mantené TucuLive al día para disfrutar de las mejoras.
              </Text>
            </View>
          </View>

          {/* Estados */}
          {status === 'available' && (
            <StatusCard
              icon="↓"
              title="Nueva versión disponible"
              description="Encontramos una actualización para tu aplicación."
              color="#78B9FF"
              backgroundColor="#172F4B"
            >
              <View style={styles.statusAction}>
                <Text style={styles.actionDescription}>
                  ¿Querés descargarla ahora?
                </Text>

                <UpdateButton
                  title="Descargar actualización"
                  onPress={() => download()}
                />
              </View>
            </StatusCard>
          )}

          {status === 'downloading' && (
            <StatusCard
              icon="↓"
              title="Descargando actualización"
              description="Estamos preparando la nueva versión."
              color="#78B9FF"
              backgroundColor="#172F4B"
            >
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#78B9FF" />

                <Text style={styles.loadingText}>
                  No cierres la aplicación mientras se descarga.
                </Text>
              </View>
            </StatusCard>
          )}

          {status === 'ready' && (
            <StatusCard
              icon="✓"
              title="Actualización lista"
              description="La descarga finalizó correctamente."
              color="#55DDA6"
              backgroundColor="#163B3A"
            >
              <View style={styles.statusAction}>
                <Text style={styles.actionDescription}>
                  Ya podés aplicar la actualización y disfrutar de la nueva
                  versión.
                </Text>

                <Pressable
                  onPress={() => apply()}
                  style={({ pressed }) => [
                    styles.applyButton,
                    pressed && styles.pressedButton,
                  ]}
                >
                  <Text style={styles.applyButtonText}>
                    Aplicar actualización
                  </Text>
                </Pressable>
              </View>
            </StatusCard>
          )}

          {status === 'noUpdate' && (
            <StatusCard
              icon="✓"
              title="Estás actualizado"
              description="No encontramos nuevas versiones disponibles."
              color="#55DDA6"
              backgroundColor="#163B3A"
            >
              <View style={styles.noUpdateMessage}>
                <Text style={styles.noUpdateText}>
                  ¡Perfecto! Ya estás utilizando la versión disponible de
                  TucuLive.
                </Text>
              </View>
            </StatusCard>
          )}

          {error && (
            <StatusCard
              icon="!"
              title="No se pudo comprobar"
              description="Ocurrió un problema al consultar las actualizaciones."
              color="#FF8585"
              backgroundColor="#402B38"
            >
              <View style={styles.errorMessage}>
                <Text style={styles.errorDescription}>
                  Verificá tu conexión a internet e intentá nuevamente.
                </Text>
              </View>
            </StatusCard>
          )}

          {/* Pie */}
          <View style={styles.footer}>
            <View style={styles.footerDivider} />

            <Text style={styles.footerTitle}>TucuLive</Text>

            <Text style={styles.footerDescription}>
              Siempre al día con el fútbol.
            </Text>

            <Text style={styles.footerVersion}>Versión {currentVersion}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 25,
    paddingBottom: 35,
  },

  content: {
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },

  // Encabezado
  introContainer: {
    alignItems: 'center',
    marginBottom: 25,
    paddingHorizontal: 8,
  },

  mainIconContainer: {
    width: 75,
    height: 75,
    borderRadius: 24,
    backgroundColor: 'rgba(75, 159, 255, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(112, 183, 255, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  mainIcon: {
    fontSize: 43,
    fontWeight: '800',
    color: '#78B9FF',
  },

  title: {
    color: Colors.WHITE_GRAY,
    fontSize: 22,
    fontWeight: '900',
    textAlign: 'center',
    lineHeight: 29,
  },

  subtitle: {
    color: '#9DB3CB',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 9,
    maxWidth: 330,
  },

  // Versión
  versionCard: {
    backgroundColor: '#142D4C',
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: 'rgba(91, 169, 255, 0.22)',
    elevation: 5,
    shadowColor: '#168BFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 10,
  },

  versionCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  versionIconContainer: {
    width: 47,
    height: 47,
    borderRadius: 15,
    backgroundColor: 'rgba(75, 159, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  versionIcon: {
    fontSize: 25,
  },

  versionInfo: {
    flex: 1,
  },

  versionLabel: {
    fontSize: 9,
    color: '#8FAFCF',
    fontWeight: '800',
    letterSpacing: 1.1,
  },

  versionName: {
    fontSize: 17,
    color: Colors.WHITE_GRAY,
    fontWeight: '900',
    marginTop: 3,
  },

  installedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(55, 217, 154, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },

  installedDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#55DDA6',
  },

  installedText: {
    color: '#75E7B8',
    fontSize: 10,
    fontWeight: '800',
  },

  versionDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.09)',
    marginVertical: 15,
  },

  versionNumberContainer: {
    alignItems: 'center',
  },

  versionNumber: {
    fontSize: 36,
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    letterSpacing: 0.5,
  },

  versionNumberCaption: {
    color: '#91AAC5',
    fontSize: 11,
    marginTop: 3,
  },

  // Comprobación
  checkCard: {
    backgroundColor: '#142943',
    borderRadius: 19,
    padding: 18,
    marginTop: 17,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  checkCardTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: 17,
    fontWeight: '900',
  },

  checkCardDescription: {
    color: '#9DB3CB',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 6,
    marginBottom: 17,
  },

  primaryButton: {
    minHeight: 53,
    borderRadius: 15,
    backgroundColor: '#2679CE',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(130, 194, 255, 0.3)',
    elevation: 3,
    shadowColor: '#168BFF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
  },

  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },

  disabledButton: {
    opacity: 0.45,
  },

  pressedButton: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },

  secureInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 15,
    gap: 7,
  },

  secureIcon: {
    color: '#55DDA6',
    fontSize: 13,
    fontWeight: '900',
  },

  secureText: {
    color: '#8FA9C5',
    fontSize: 10,
    flex: 1,
    lineHeight: 15,
  },

  // Estados
  statusCard: {
    borderRadius: 19,
    padding: 17,
    marginTop: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.09)',
  },

  statusHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  statusIconContainer: {
    width: 43,
    height: 43,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  statusIcon: {
    fontSize: 23,
    fontWeight: '900',
  },

  statusHeading: {
    flex: 1,
  },

  statusTitle: {
    fontSize: 15,
    fontWeight: '900',
  },

  statusDescription: {
    color: '#B3C3D3',
    fontSize: 11,
    lineHeight: 17,
    marginTop: 4,
  },

  statusAction: {
    marginTop: 17,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
    paddingTop: 14,
  },

  actionDescription: {
    color: '#C1D0DF',
    fontSize: 12,
    lineHeight: 19,
    marginBottom: 13,
  },

  applyButton: {
    minHeight: 52,
    backgroundColor: '#168D69',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: 'rgba(117, 231, 184, 0.25)',
  },

  applyButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '900',
    textAlign: 'center',
  },

  loadingContainer: {
    alignItems: 'center',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
  },

  loadingText: {
    color: '#B3C3D3',
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 12,
  },

  noUpdateMessage: {
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
  },

  noUpdateText: {
    color: '#B9D9CC',
    fontSize: 12,
    lineHeight: 19,
  },

  errorMessage: {
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
  },

  errorDescription: {
    color: '#E5B8BE',
    fontSize: 12,
    lineHeight: 19,
  },

  // Pie
  footer: {
    alignItems: 'center',
    marginTop: 30,
    paddingBottom: 10,
  },

  footerDivider: {
    width: '35%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.13)',
    marginBottom: 17,
  },

  footerTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },

  footerDescription: {
    color: '#8199B3',
    fontSize: 11,
    marginTop: 5,
  },

  footerVersion: {
    color: '#607D9B',
    fontSize: 10,
    marginTop: 8,
  },
});

export default UpdateApp;
