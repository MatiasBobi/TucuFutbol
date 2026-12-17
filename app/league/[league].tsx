import LeagueBrackets from '@/components/league_table_info/league_brackets/league_brackets';
import LeagueCalculator from '@/components/league_table_info/league_calculator/league_calculator';
import LeagueChampions from '@/components/league_table_info/league_champions/league_champions';
import LeagueFixture from '@/components/league_table_info/league_fixture/league_fixture';
import LeaguePlayerStats from '@/components/league_table_info/league_playerstats/league_playerStats';
import LeagueTableData from '@/components/league_table_info/league_table/league_table';
import { LeagueTeams } from '@/components/league_table_info/league_teams/league_teams';
import { Colors } from '@/constants/colors/colors';
import useLeagueFullInfo from '@/hooks/league_full_info/league_full';
import { LeagueTable, TableGroup } from '@/types/league_full_info';
import { Stack, useLocalSearchParams } from 'expo-router';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  InteractionManager,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const { width, height } = Dimensions.get('window');

type SectionType =
  | 'tabla'
  | 'equipos'
  | 'estadisticas'
  | 'fixture'
  | 'brackets'
  | 'champions'
  | 'calculator';

type SectionItem = {
  type: 'header' | 'section_content';
  sectionType?: SectionType;
};

type SectionTask = ReturnType<typeof InteractionManager.runAfterInteractions>;

// SKELETON DE CARGA INICIAL
const SkeletonView = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 700,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.skeletonWrapper}>
      <Animated.View style={[styles.skeletonTabs, { opacity }]}>
        {Array.from({ length: 5 }).map((_, index) => (
          <View key={index} style={styles.skeletonTab} />
        ))}
      </Animated.View>

      <Animated.View style={[styles.skeletonContent, { opacity }]}>
        <View style={styles.skeletonContentHeader} />
        <View style={styles.skeletonContentLine} />
        <View style={styles.skeletonContentLineShort} />

        <View style={styles.skeletonTable}>
          {Array.from({ length: 5 }).map((_, index) => (
            <View key={index} style={styles.skeletonTableRow} />
          ))}
        </View>
      </Animated.View>
    </View>
  );
};

// SKELETON PARA EL CAMBIO ENTRE SECCIONES
const SectionLoadingSkeleton = () => {
  const opacity = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.85,
          duration: 650,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
          duration: 650,
          useNativeDriver: true,
        }),
      ]),
    );

    animation.start();

    return () => animation.stop();
  }, [opacity]);

  return (
    <View style={styles.sectionLoadingContainer}>
      <Animated.View style={{ opacity }}>
        <View style={styles.sectionSkeletonTitle} />

        <View style={styles.sectionSkeletonCard}>
          <View style={styles.sectionSkeletonHeader}>
            <View style={styles.sectionSkeletonHeaderLine} />
            <View style={styles.sectionSkeletonHeaderLineShort} />
          </View>

          {Array.from({ length: 7 }).map((_, index) => (
            <View
              key={index}
              style={[
                styles.sectionSkeletonRow,
                index % 2 === 0 && styles.sectionSkeletonRowAlternate,
              ]}
            >
              <View style={styles.sectionSkeletonCircle} />
              <View style={styles.sectionSkeletonText} />
              <View style={styles.sectionSkeletonValue} />
            </View>
          ))}
        </View>

        <View style={styles.sectionSkeletonCardSmall}>
          <View style={styles.sectionSkeletonTitleSmall} />
          <View style={styles.sectionSkeletonLineSmall} />
          <View style={styles.sectionSkeletonLineSmall} />
        </View>
      </Animated.View>
    </View>
  );
};

export default function League() {
  const { league } = useLocalSearchParams();
  const league_id = league as string;

  const { data, isLoading, error } = useLeagueFullInfo(league_id);

  const leagueExists = useMemo(() => {
    if (isLoading) return undefined;
    if (!data) return false;

    const keys = Object.keys(data);
    return keys.length > 1 || (keys.length === 1 && keys[0] !== 'TTL');
  }, [data, isLoading]);

  const [activeSection, setActiveSection] = useState<SectionType>('tabla');

  // Sección cuyo contenido está efectivamente montado.
  const [displayedSection, setDisplayedSection] = useState<SectionType | null>(
    null,
  );

  const [isSectionLoading, setIsSectionLoading] = useState(false);

  const sectionTransitionTask = useRef<SectionTask | null>(null);

  // CANCELAR TAREAS PENDIENTES AL DESMONTAR LA PANTALLA
  useEffect(() => {
    return () => {
      sectionTransitionTask.current?.cancel();
      sectionTransitionTask.current = null;
    };
  }, []);

  // EXTRAIGO LA TABLA DE PROMEDIOS

  const promediosTabla: LeagueTable | null =
    data?.league?.id === 'hc'
      ? (data.tables_groups
          ?.flatMap((grupo) => grupo.tables)
          .find((tabla) => tabla.name === 'Promedios - Relegation')?.table ??
        null)
      : null;

  // SELECCIÓN INICIAL DE LA SECCIÓN
  useEffect(() => {
    if (!isLoading && data) {
      const initialSection: SectionType =
        !data?.tables_groups && data?.brackets?.stages ? 'brackets' : 'tabla';

      sectionTransitionTask.current?.cancel();
      sectionTransitionTask.current = null;

      setActiveSection(initialSection);
      setDisplayedSection(initialSection);
      setIsSectionLoading(false);
    }
  }, [data, isLoading]);

  // CAMBIO DE SECCIÓN SIN BLOQUEAR LA RESPUESTA DEL BOTÓN
  const handleSectionChange = useCallback((section: SectionType) => {
    // Evitar trabajo pendiente de una selección anterior.
    sectionTransitionTask.current?.cancel();

    // La pestaña cambia inmediatamente.
    setActiveSection(section);

    // Ocultar el contenido anterior y mostrar el Skeleton.
    setDisplayedSection(null);
    setIsSectionLoading(true);

    // Montar el contenido después de las interacciones pendientes.
    sectionTransitionTask.current = InteractionManager.runAfterInteractions(
      () => {
        setDisplayedSection(section);
        setIsSectionLoading(false);
        sectionTransitionTask.current = null;
      },
    );
  }, []);

  // DATOS PARA EL FLATLIST PRINCIPAL
  const flatListData = useMemo((): SectionItem[] => {
    return [
      { type: 'header' },
      {
        type: 'section_content',
        sectionType: displayedSection ?? activeSection,
      },
    ];
  }, [activeSection, displayedSection]);

  // RENDER DE LOS ELEMENTOS
  const renderFlatListItem = useCallback(
    ({ item }: { item: SectionItem }) => {
      switch (item.type) {
        case 'header':
          return (
            <HeaderButtons
              activeSection={activeSection}
              setActiveSection={handleSectionChange}
              data={data}
              isLoading={isLoading}
            />
          );

        case 'section_content':
          if (isSectionLoading || !displayedSection) {
            return <SectionLoadingSkeleton />;
          }

          return (
            <SectionContent
              sectionType={displayedSection}
              data={data}
              league_id={league_id}
              promedioTabla={promediosTabla}
            />
          );

        default:
          return null;
      }
    },
    [
      activeSection,
      data,
      displayedSection,
      handleSectionChange,
      isLoading,
      isSectionLoading,
      league_id,
    ],
  );

  const keyExtractor = useCallback((item: SectionItem, index: number) => {
    return `${item.type}_${item.sectionType || ''}_${index}`;
  }, []);

  return (
    <View style={styles.container}>
      <Stack.Screen
        options={{
          headerShown: true,
          headerTitle: data?.league?.name || ' ',
          headerStyle: {
            backgroundColor: Colors.DARK_BLUE,
          },
          headerTintColor: Colors.WHITE_GRAY,
          headerTitleStyle: {
            fontWeight: '800',
            fontSize: 17,
          },
        }}
      />

      {isLoading ? (
        <View style={styles.loading_container}>
          <SkeletonView />
        </View>
      ) : leagueExists === false ? (
        <View style={styles.league_notfound}>
          <View style={styles.notFoundIcon}>
            <Text style={styles.notFoundIconText}>!</Text>
          </View>

          <Text style={styles.league_notfound_text}>
            La liga solicitada no existe o no está disponible
          </Text>
        </View>
      ) : (
        <FlatList
          data={flatListData}
          renderItem={renderFlatListItem}
          keyExtractor={keyExtractor}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.flatListContent}
          extraData={{
            activeSection,
            displayedSection,
            isSectionLoading,
          }}
        />
      )}
    </View>
  );
}

// HEADER Y BOTONES DE NAVEGACIÓN
const HeaderButtons = React.memo(
  ({
    activeSection,
    setActiveSection,
    data,
    isLoading,
  }: {
    activeSection: SectionType;
    setActiveSection: (section: SectionType) => void;
    data: any;
    isLoading: boolean;
  }) => {
    return (
      <View style={styles.headerContainer}>
        <View style={styles.leagueHeading}>
          <View style={styles.leagueHeadingAccent} />

          <View style={styles.leagueHeadingContent}>
            <Text style={styles.leagueEyebrow}>CENTRO DE COMPETICIÓN</Text>

            <Text style={styles.league_name}>{data?.league?.name}</Text>
          </View>

          <View style={styles.leagueHeadingDecoration}>
            <Text style={styles.leagueHeadingDecorationText}>⚽</Text>
          </View>
        </View>

        {!isLoading && (
          <View style={styles.tabsSection}>
            <View style={styles.tabsHeading}>
              <Text style={styles.tabsTitle}>EXPLORAR CAMPEONATO</Text>

              <View style={styles.swipeHint}>
                <Text style={styles.swipeHintText}>DESLIZÁ</Text>
                <Text style={styles.swipeHintArrow}>→</Text>
              </View>
            </View>

            <View style={styles.tabsScrollContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.container_buttons}
                keyboardShouldPersistTaps="handled"
              >
                {data?.tables_groups ? (
                  <Pressable
                    style={[
                      styles.button_pressable,
                      activeSection === 'tabla' && styles.button_active,
                    ]}
                    onPress={() => setActiveSection('tabla')}
                  >
                    <Text
                      style={[
                        styles.text_buttons,
                        activeSection === 'tabla' && styles.text_buttons_active,
                      ]}
                    >
                      Tabla
                    </Text>
                  </Pressable>
                ) : null}

                {data?.brackets?.stages ? (
                  <Pressable
                    style={[
                      styles.button_pressable,
                      activeSection === 'brackets' && styles.button_active,
                    ]}
                    onPress={() => setActiveSection('brackets')}
                  >
                    <Text
                      style={[
                        styles.text_buttons,
                        activeSection === 'brackets' &&
                          styles.text_buttons_active,
                      ]}
                    >
                      Playoffs
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  style={[
                    styles.button_pressable,
                    activeSection === 'equipos' && styles.button_active,
                  ]}
                  onPress={() => setActiveSection('equipos')}
                >
                  <Text
                    style={[
                      styles.text_buttons,
                      activeSection === 'equipos' && styles.text_buttons_active,
                    ]}
                  >
                    Equipos
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.button_pressable,
                    activeSection === 'fixture' && styles.button_active,
                  ]}
                  onPress={() => setActiveSection('fixture')}
                >
                  <Text
                    style={[
                      styles.text_buttons,
                      activeSection === 'fixture' && styles.text_buttons_active,
                    ]}
                  >
                    Fixture
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.button_pressable,
                    activeSection === 'estadisticas' && styles.button_active,
                  ]}
                  onPress={() => setActiveSection('estadisticas')}
                >
                  <Text
                    style={[
                      styles.text_buttons,
                      activeSection === 'estadisticas' &&
                        styles.text_buttons_active,
                    ]}
                  >
                    Estadísticas
                  </Text>
                </Pressable>

                <Pressable
                  style={[
                    styles.button_pressable,
                    activeSection === 'champions' && styles.button_active,
                  ]}
                  onPress={() => setActiveSection('champions')}
                >
                  <Text
                    style={[
                      styles.text_buttons,
                      activeSection === 'champions' &&
                        styles.text_buttons_active,
                    ]}
                  >
                    Campeones
                  </Text>
                </Pressable>
                {data?.league?.id === 'hc' ? (
                  <Pressable
                    style={[
                      styles.button_pressable,
                      activeSection === 'calculator' && styles.button_active,
                    ]}
                    onPress={() => setActiveSection('calculator')}
                  >
                    <Text
                      style={[
                        styles.text_buttons,
                        activeSection === 'calculator' &&
                          styles.text_buttons_active,
                      ]}
                    >
                      Calculadora promedios
                    </Text>
                  </Pressable>
                ) : null}
              </ScrollView>

              <View pointerEvents="none" style={styles.rightScrollIndicator}>
                <View style={styles.rightScrollArrow}>
                  <Text style={styles.rightScrollArrowText}>›</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  },
);

HeaderButtons.displayName = 'HeaderButtons';

// CONTENIDO DE CADA SECCIÓN
const SectionContent = React.memo(
  ({
    sectionType,
    data,
    league_id,
    promedioTabla,
  }: {
    sectionType?: SectionType;
    data: any;
    league_id: string;
    promedioTabla: LeagueTable | null;
  }) => {
    switch (sectionType) {
      case 'tabla':
        return <TableSection tables_groups={data?.tables_groups} />;

      case 'equipos':
        return <TeamsSection data={data} />;

      case 'estadisticas':
        return (
          <LeaguePlayerStats league_stats={data?.players_statistics?.tables} />
        );

      case 'fixture':
        return (
          <View>
            <LeagueFixture
              league_fixture={data?.games?.filters || []}
              league_id={data?.league?.id || ''}
            />
          </View>
        );

      case 'brackets':
        return <LeagueBrackets brackets={data?.brackets?.stages || []} />;

      case 'champions':
        return <LeagueChampions league_id={data?.league?.id ?? ''} />;

      case 'calculator':
        if (data?.league?.id === 'hc') {
          return (
            <LeagueCalculator
              promediosTabla={promedioTabla}
              fixtureCompletoKeys={data?.games?.filters || []}
            />
          );
        }

      default:
        return null;
    }
  },
);

SectionContent.displayName = 'SectionContent';

// TABLA DE POSICIONES
const TableSection = React.memo(
  ({ tables_groups }: { tables_groups: TableGroup[] }) => {
    if (!tables_groups?.length) return null;

    return (
      <View style={styles.sectionContainer}>
        {tables_groups.map((item, index) => (
          <View key={`${item.name}_${index}`}>
            {item?.tables?.length > 0 && (
              <>
                <Text style={styles.table_name_text}>{item.name}</Text>

                {item.tables.map((table, tableIndex) => (
                  <LeagueTableData
                    key={`${item.name}_${tableIndex}`}
                    table={table.table}
                    table_name={table.name}
                  />
                ))}
              </>
            )}
          </View>
        ))}
      </View>
    );
  },
);

TableSection.displayName = 'TableSection';

// EQUIPOS
const TeamsSection = React.memo(({ data }: { data: any }) => {
  if (data?.tables_groups) {
    return <LeagueTeams teams={data.tables_groups} typeInfo="table" />;
  }

  if (data?.brackets?.stages) {
    return <LeagueTeams teams={data.brackets.stages} typeInfo="brackets" />;
  }

  return null;
});

TeamsSection.displayName = 'TeamsSection';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.DARK_BLUE,
  },

  flatListContent: {
    paddingBottom: 24,
  },

  // ENCABEZADO
  headerContainer: {
    width: '100%',
    paddingTop: 14,
    paddingBottom: 10,
    backgroundColor: Colors.DARK_BLUE,
  },

  leagueHeading: {
    width: '100%',
    minHeight: 88,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 14,
    marginBottom: 17,
  },

  leagueHeadingAccent: {
    width: 4,
    height: 54,
    borderRadius: 4,
    backgroundColor: Colors.YELLOW_LIGHT,
    marginRight: 14,
  },

  leagueHeadingContent: {
    flex: 1,
    minWidth: 0,
  },

  leagueEyebrow: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.7,
    marginBottom: 5,
  },

  league_name: {
    fontSize: RFValue(22),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'left',
  },

  leagueHeadingDecoration: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: '#142B45',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },

  leagueHeadingDecorationText: {
    fontSize: 21,
  },

  // PESTAÑAS
  tabsSection: {
    width: '100%',
    marginTop: 2,
  },

  tabsHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    marginBottom: 12,
  },

  tabsTitle: {
    color: '#91A8C0',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  swipeHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 211, 91, 0.09)',
    borderRadius: 8,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },

  swipeHintText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  swipeHintArrow: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 15,
    fontWeight: '900',
  },

  tabsScrollContainer: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },

  container_buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 12,
    paddingBottom: 10,
    gap: 11,
  },

  button_pressable: {
    minWidth: 105,
    minHeight: 52,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(143, 174, 210, 0.18)',
    backgroundColor: '#142B45',
  },

  button_active: {
    backgroundColor: Colors.YELLOW_LIGHT,
    borderColor: Colors.YELLOW_LIGHT,
    elevation: 4,
    shadowColor: Colors.YELLOW_LIGHT,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },

  text_buttons: {
    fontSize: RFValue(15),
    fontWeight: '800',
    color: '#A9BBD0',
    textAlign: 'center',
  },

  text_buttons_active: {
    color: '#10243B',
  },

  rightScrollIndicator: {
    width: 43,
    alignSelf: 'stretch',
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 10,
    backgroundColor: Colors.DARK_BLUE,
  },

  rightScrollArrow: {
    width: 30,
    height: 38,
    borderRadius: 11,
    backgroundColor: 'rgba(255, 211, 91, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 91, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  rightScrollArrowText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 27,
    lineHeight: 30,
    fontWeight: '500',
  },

  // CONTENIDO
  sectionContainer: {
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 20,
  },

  table_name_text: {
    fontSize: RFValue(20),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'left',
    paddingVertical: 13,
    paddingHorizontal: 5,
  },

  // SKELETON DE CARGA INICIAL
  loading_container: {
    flex: 1,
    justifyContent: 'flex-start',
    alignItems: 'center',
    backgroundColor: Colors.DARK_BLUE,
    paddingTop: 24,
  },

  skeletonWrapper: {
    width: '100%',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  skeletonTabs: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 20,
  },

  skeletonTab: {
    width: Math.min(width * 0.25, 105),
    height: 42,
    borderRadius: 12,
    backgroundColor: '#1B3552',
  },

  skeletonContent: {
    width: '100%',
    minHeight: 300,
    backgroundColor: '#10243B',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(143, 174, 210, 0.12)',
    padding: 17,
  },

  skeletonContentHeader: {
    width: '55%',
    height: 22,
    borderRadius: 7,
    backgroundColor: '#29435F',
    marginBottom: 18,
  },

  skeletonContentLine: {
    width: '100%',
    height: 13,
    borderRadius: 6,
    backgroundColor: '#1B3552',
    marginBottom: 10,
  },

  skeletonContentLineShort: {
    width: '65%',
    height: 13,
    borderRadius: 6,
    backgroundColor: '#1B3552',
    marginBottom: 22,
  },

  skeletonTable: {
    width: '100%',
    gap: 10,
  },

  skeletonTableRow: {
    width: '100%',
    height: 34,
    borderRadius: 8,
    backgroundColor: '#1B3552',
  },

  // SKELETON DE CAMBIO DE SECCIÓN
  sectionLoadingContainer: {
    width: '100%',
    paddingHorizontal: 14,
    paddingTop: 18,
    paddingBottom: 30,
  },

  sectionSkeletonTitle: {
    width: '48%',
    height: 23,
    borderRadius: 7,
    backgroundColor: '#29435F',
    marginBottom: 17,
    marginLeft: 4,
  },

  sectionSkeletonCard: {
    width: '100%',
    backgroundColor: '#10243B',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(143,174,210,0.14)',
    padding: 12,
    marginBottom: 17,
  },

  sectionSkeletonHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    marginBottom: 5,
  },

  sectionSkeletonHeaderLine: {
    width: '35%',
    height: 11,
    borderRadius: 6,
    backgroundColor: '#29435F',
  },

  sectionSkeletonHeaderLineShort: {
    width: '17%',
    height: 11,
    borderRadius: 6,
    backgroundColor: '#29435F',
  },

  sectionSkeletonRow: {
    width: '100%',
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    gap: 12,
    borderRadius: 8,
  },

  sectionSkeletonRowAlternate: {
    backgroundColor: 'rgba(54,82,119,0.23)',
  },

  sectionSkeletonCircle: {
    width: 29,
    height: 29,
    borderRadius: 16,
    backgroundColor: '#40577A',
  },

  sectionSkeletonText: {
    flex: 1,
    height: 11,
    borderRadius: 6,
    backgroundColor: '#29435F',
  },

  sectionSkeletonValue: {
    width: 34,
    height: 19,
    borderRadius: 6,
    backgroundColor: '#40577A',
  },

  sectionSkeletonCardSmall: {
    width: '100%',
    backgroundColor: '#10243B',
    borderRadius: 17,
    borderWidth: 1,
    borderColor: 'rgba(143,174,210,0.14)',
    padding: 17,
    gap: 13,
  },

  sectionSkeletonTitleSmall: {
    width: '45%',
    height: 17,
    borderRadius: 6,
    backgroundColor: '#29435F',
    marginBottom: 3,
  },

  sectionSkeletonLineSmall: {
    width: '100%',
    height: 11,
    borderRadius: 6,
    backgroundColor: '#1B3552',
  },

  // LIGA NO ENCONTRADA
  league_notfound: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },

  notFoundIcon: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: '#142B45',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },

  notFoundIconText: {
    color: Colors.YELLOW_LIGHT,
    fontSize: 30,
    fontWeight: '900',
  },

  league_notfound_text: {
    fontSize: RFValue(17),
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    fontWeight: '800',
    lineHeight: 25,
  },

  // ESTILOS CONSERVADOS
  loading_text: {
    fontSize: RFValue(18),
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    fontWeight: 'bold',
  },

  error_text: {
    fontSize: RFValue(16),
    color: 'red',
    textAlign: 'center',
  },

  buttonSkeletton_container: {
    width: width * 0.28,
    height: height * 0.08,
    backgroundColor: '#1b2a5a',
    borderRadius: 10,
  },

  sectionSkeletton_container: {
    marginTop: 20,
    width: width * 0.9,
  },

  skeletonView_container: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    width: '80%',
  },

  skeletonView_container2: {
    alignItems: 'center',
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 2,
  },
});
