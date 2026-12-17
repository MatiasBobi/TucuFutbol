import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import * as Application from 'expo-application';
import { Stack } from 'expo-router';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';

type ChangeItemProps = {
  text: string;
};

type VersionSectionProps = {
  version: string;
  date?: string;
  changes: string[];
  isLatest?: boolean;
};

const ChangeItem = ({ text }: ChangeItemProps) => (
  <View style={styles.changeItem}>
    <View style={styles.checkContainer}>
      <Text style={styles.checkText}>✓</Text>
    </View>

    <Text style={styles.changeText}>{text}</Text>
  </View>
);

const VersionSection = ({
  version,
  date,
  changes,
  isLatest = false,
}: VersionSectionProps) => (
  <View style={[styles.versionCard, isLatest && styles.latestVersionCard]}>
    <View style={styles.versionHeader}>
      <View style={styles.versionTitleContainer}>
        <Text style={styles.versionTitle}>Versión {version}</Text>

        {date ? <Text style={styles.versionDate}>{date}</Text> : null}
      </View>

      {isLatest && (
        <View style={styles.latestBadge}>
          <Text style={styles.latestBadgeText}>MÁS RECIENTE</Text>
        </View>
      )}
    </View>

    <View style={styles.versionDivider} />

    <View style={styles.changesList}>
      {changes.map((change, index) => (
        <ChangeItem key={`${version}-${index}`} text={change} />
      ))}
    </View>
  </View>
);

const InfoApp = () => {
  const { width } = useWindowDimensions();

  const horizontalPadding = width < 360 ? 12 : width < 400 ? 16 : 20;

  const versions: VersionSectionProps[] = [
    {
      version: '1.0.7',
      isLatest: true,
      changes: [
        'Rediseño visual de la sección de ligas, con tarjetas modernas, escudos y una distribución adaptable a diferentes tamaños de pantalla.',
        'Mejoras en la navegación dentro de las competiciones, con encabezados y pestañas más cómodas de utilizar.',
        'Renovación de las tablas de posiciones: mejor alineación de escudos, equipos, estadísticas y posiciones.',
        'Mejoras visuales en la presentación de los equipos, con tarjetas simétricas, escudos adaptables y nombres mejor distribuidos.',
        'Rediseño de los fixtures: partidos en tarjetas individuales, resultados centrados y una separación más clara entre los equipos.',
        'Mejoras en la selección de fechas y en la presentación de los estados de carga, errores y resultados vacíos.',
        'Renovación de la sección de Playoffs, con una presentación más clara y ordenada.',
        'Rediseño de la sección de Campeones y rankings, con tarjetas y una mejor visualización de los escudos y años.',
        'Mejoras en las estadísticas de jugadores, con tablas más organizadas, nombres adaptables y valores destacados.',
        'Renovación de la pantalla de información del partido y sus estadísticas.',
        'Rediseño de las formaciones: cancha dividida entre local y visitante, jugadores distribuidos de forma más simétrica y mejor visualización de sus posiciones.',
        'Mejoras en la visualización de goles, tarjetas y sustituciones dentro de las formaciones.',
        'Correcciones de visualización y compatibilidad para mejorar la experiencia en distintos tamaños de pantalla.',
      ],
    },
    {
      version: '1.0.6',
      changes: [
        'Ahora en la pantalla inicial permite hacer un refresh deslizando hacia abajo la sección.',
        'Se agregó la función para poder ver los partidos de ayer, hoy y mañana.',
        'Se modificó visualmente la pantalla de inicio; ahora hay un skeleton para identificar cuándo está cargando los datos.',
        'En ligas se agregó un skeleton para identificar cuándo está cargando los datos.',
        'La vista de Fixtures cambió levemente su diseño para mejorar la experiencia del usuario.',
        'Ahora, al lado de cada partido, muestra una barra en colores para identificar el estado del partido.',
        'La vista de los Playoffs se modificó visualmente para mejorar la experiencia del usuario.',
        'La vista de Campeones se modificó visualmente para mejorar la experiencia del usuario.',
        'En la descripción de un partido en específico se modificó visualmente la vista de Información.',
      ],
    },
    {
      version: '1.0.5',
      changes: ['Lanzamiento en la Google Play Store.'],
    },
    {
      version: '1.0.4',
      changes: [
        'Se agregaron más información en las formaciones del partido.',
        'Lanzamiento en la Google Play Store.',
        'Se arreglaron los problemas con los celulares viejos.',
        'Los partidos ahora son accesibles desde los playoffs.',
      ],
    },
    {
      version: '1.0.3',
      changes: [
        'Se corrigieron todos los anchos y altos de varios contenedores.',
        'Ahora no muestra el texto de cómo agregar un equipo a favoritos una vez agregado.',
        'Agregada la funcionalidad de notificaciones.',
        'Mejoras de rendimiento.',
      ],
    },
    {
      version: '1.0.2',
      changes: [
        'Se agregaron los videos resúmenes de los partidos.',
        'Cambio y ajustes en los logos generales de la aplicación.',
        'Versión estable.',
      ],
    },
    {
      version: '1.0.1',
      changes: [
        'Se arreglaron los anchos en las estadísticas del partido.',
        'Fixeado el height de los playoffs.',
        'Se reducen los tamaños de la fuente en los botones en ligas, partidos y equipos.',
        'Ahora se puede ver el resumen del partido en las estadísticas del partido seleccionado.',
      ],
    },
    {
      version: '1.0.0',
      changes: ['Lanzamiento inicial de la aplicación.'],
    },
  ];

  return (
    <ScreenContainer style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: 'Información de la APP',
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
          { paddingHorizontal: horizontalPadding },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Tarjeta principal */}
          <View style={styles.mainCard}>
            <View style={styles.mainCardGlow} />

            <View style={styles.appIconContainer}>
              <Text style={styles.appIcon}>⚽</Text>
            </View>

            <Text style={styles.appName}>TuCulive</Text>

            <Text style={styles.appDescription}>
              Toda la información del fútbol en un solo lugar.
            </Text>

            <View style={styles.currentVersionContainer}>
              <Text style={styles.currentVersionLabel}>VERSIÓN ACTUAL</Text>

              <Text style={styles.currentVersionNumber}>
                {Application.nativeApplicationVersion ?? '1.0.7'}
              </Text>
            </View>

            <View style={styles.mainCardFooter}>
              <Text style={styles.mainCardFooterText}>
                Gracias por utilizar Tuculive
              </Text>
            </View>
          </View>

          {/* Contacto */}
          <View style={styles.contactCard}>
            <View style={styles.sectionHeading}>
              <View style={styles.sectionIcon}>
                <Text style={styles.sectionIconText}>✉</Text>
              </View>

              <View style={styles.sectionHeadingText}>
                <Text style={styles.sectionTitle}>Contacto</Text>
                <Text style={styles.sectionSubtitle}>
                  ¿Tenés alguna consulta?
                </Text>
              </View>
            </View>

            <View style={styles.contactEmailContainer}>
              <Text style={styles.contactLabel}>CORREO ELECTRÓNICO</Text>
              <Text style={styles.contactEmail}>
                tuculive.contact@gmail.com
              </Text>
            </View>

            <Text style={styles.contactDescription}>
              Este es un proyecto de estudio. Para consultas relacionadas con
              trabajo o cualquier otro asunto, podés comunicarte mediante el
              correo electrónico indicado.
            </Text>
          </View>

          {/* Historial */}
          <View style={styles.historyHeader}>
            <View style={styles.historyIconContainer}>
              <Text style={styles.historyIcon}>✦</Text>
            </View>

            <View style={styles.historyHeadingText}>
              <Text style={styles.historyTitle}>Novedades</Text>
              <Text style={styles.historySubtitle}>
                Historial de actualizaciones y mejoras
              </Text>
            </View>
          </View>

          <View style={styles.versionsContainer}>
            {versions.map((version, index) => (
              <VersionSection key={version.version} {...version} />
            ))}
          </View>

          {/* Pie */}
          <View style={styles.footer}>
            <View style={styles.footerLine} />

            <Text style={styles.footerName}>TuCulive</Text>

            <Text style={styles.footerText}>
              Hecho con pasión por el fútbol.
            </Text>

            <Text style={styles.footerVersion}>
              Versión {Application.nativeApplicationVersion ?? '1.0.7'}
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
  },

  scrollContent: {
    flexGrow: 1,
    paddingTop: 18,
    paddingBottom: 35,
  },

  content: {
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },

  // Tarjeta principal
  mainCard: {
    position: 'relative',
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: '#142D4C',
    borderRadius: 24,
    paddingTop: 26,
    paddingHorizontal: 20,
    paddingBottom: 18,
    borderWidth: 1,
    borderColor: 'rgba(91, 169, 255, 0.28)',
    elevation: 7,
    shadowColor: '#168BFF',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 14,
  },

  mainCardGlow: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: 'rgba(35, 130, 255, 0.10)',
    top: -125,
    alignSelf: 'center',
  },

  appIconContainer: {
    width: 76,
    height: 76,
    borderRadius: 24,
    backgroundColor: 'rgba(63, 150, 255, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(112, 183, 255, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 13,
  },

  appIcon: {
    fontSize: 39,
  },

  appName: {
    fontSize: 27,
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    letterSpacing: 0.6,
  },

  appDescription: {
    fontSize: 13,
    color: '#AFC5DF',
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },

  currentVersionContainer: {
    alignItems: 'center',
    marginTop: 23,
    backgroundColor: 'rgba(5, 17, 34, 0.35)',
    borderRadius: 18,
    paddingVertical: 15,
    paddingHorizontal: 27,
    minWidth: 190,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  currentVersionLabel: {
    color: '#91B4D9',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.7,
  },

  currentVersionNumber: {
    color: Colors.WHITE_GRAY,
    fontSize: 35,
    fontWeight: '900',
    marginTop: 3,
    letterSpacing: 0.5,
  },

  stableBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(55, 217, 154, 0.12)',
    borderRadius: 20,
    paddingHorizontal: 11,
    paddingVertical: 6,
    marginTop: 9,
    gap: 6,
  },

  stableDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#37D99A',
  },

  stableBadgeText: {
    fontSize: 10,
    color: '#75E7B8',
    fontWeight: '800',
  },

  mainCardFooter: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.09)',
    marginTop: 22,
    paddingTop: 14,
    alignItems: 'center',
  },

  mainCardFooterText: {
    color: '#AFC5DF',
    fontSize: 12,
    fontWeight: '600',
  },

  // Contacto
  contactCard: {
    backgroundColor: '#142943',
    borderRadius: 19,
    padding: 17,
    marginTop: 17,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: 'rgba(75, 159, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },

  sectionIconText: {
    color: '#78B9FF',
    fontSize: 20,
    fontWeight: '800',
  },

  sectionHeadingText: {
    flex: 1,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: Colors.WHITE_GRAY,
  },

  sectionSubtitle: {
    color: '#8FA9C5',
    fontSize: 11,
    marginTop: 2,
  },

  contactEmailContainer: {
    backgroundColor: 'rgba(5, 17, 34, 0.32)',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },

  contactLabel: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
    color: '#8FA9C5',
    marginBottom: 5,
  },

  contactEmail: {
    fontSize: 14,
    fontWeight: '800',
    color: '#78B9FF',
  },

  contactDescription: {
    color: '#AFC0D3',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 12,
  },

  // Historial
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 28,
    marginBottom: 15,
    paddingHorizontal: 3,
  },

  historyIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 211, 106, 0.13)',
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 106, 0.22)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },

  historyIcon: {
    color: '#FFD36A',
    fontSize: 22,
    fontWeight: '900',
  },

  historyHeadingText: {
    flex: 1,
  },

  historyTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: 20,
    fontWeight: '900',
  },

  historySubtitle: {
    color: '#8FA9C5',
    fontSize: 11,
    marginTop: 3,
  },

  versionsContainer: {
    gap: 13,
  },

  versionCard: {
    backgroundColor: '#142943',
    borderRadius: 17,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
  },

  latestVersionCard: {
    backgroundColor: '#172F4B',
    borderColor: 'rgba(55, 217, 154, 0.35)',
    borderWidth: 1.2,
    elevation: 4,
    shadowColor: '#37D99A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },

  versionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },

  versionTitleContainer: {
    flex: 1,
  },

  versionTitle: {
    color: Colors.WHITE_GRAY,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.2,
  },

  versionDate: {
    color: '#829CB8',
    fontSize: 10,
    marginTop: 3,
  },

  latestBadge: {
    backgroundColor: 'rgba(55, 217, 154, 0.15)',
    borderRadius: 20,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: 'rgba(55, 217, 154, 0.25)',
  },

  latestBadgeText: {
    color: '#6DE2B1',
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  versionDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginTop: 13,
    marginBottom: 14,
  },

  changesList: {
    gap: 11,
  },

  changeItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },

  checkContainer: {
    width: 19,
    height: 19,
    borderRadius: 7,
    backgroundColor: 'rgba(55, 217, 154, 0.13)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 9,
    marginTop: 1,
  },

  checkText: {
    color: '#55DDA6',
    fontSize: 12,
    fontWeight: '900',
  },

  changeText: {
    flex: 1,
    color: '#C2D0DF',
    fontSize: 12,
    lineHeight: 19,
  },

  // Pie
  footer: {
    alignItems: 'center',
    marginTop: 29,
    paddingBottom: 10,
  },

  footerLine: {
    width: '35%',
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.13)',
    marginBottom: 17,
  },

  footerName: {
    color: Colors.WHITE_GRAY,
    fontSize: 15,
    fontWeight: '900',
    letterSpacing: 1,
  },

  footerText: {
    color: '#8199B3',
    fontSize: 11,
    marginTop: 5,
  },

  footerVersion: {
    color: '#607D9B',
    fontSize: 10,
    marginTop: 9,
  },
});

export default InfoApp;
