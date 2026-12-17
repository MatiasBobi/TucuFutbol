import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import useLeagueChampions from '@/hooks/league_champions/LeagueChampions';
import { HistoryRow, RankingRow } from '@/types/champions_table';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useRef } from 'react';
import {
  Animated,
  Pressable,
  SectionList,
  SectionListData,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

interface Section {
  title: string;
  type: 'champions' | 'rankings';
  data: HistoryRow[] | RankingRow[];
}

/* SKELETON */
const SkeletonView = () => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.75,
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
    <Animated.View style={[styles.skeleton_container, { opacity }]}>
      <View style={styles.skeleton_team}>
        <View style={styles.skeleton_image} />

        <View style={styles.skeleton_text_container}>
          <View style={styles.skeleton_name} />
          <View style={styles.skeleton_subtitle} />
        </View>
      </View>

      <View style={styles.skeleton_value} />
    </Animated.View>
  );
};

/* RENDER DE CAMPEONES */
const RenderChampions = React.memo(
  ({
    item,
    index,
    league_id_search,
    OnPressFn,
  }: {
    item: HistoryRow;
    index: number;
    league_id_search: string;
    OnPressFn: (trigger: number, id: string, league_id: string) => void;
  }) => {
    const valueSplit = React.useMemo(
      () => item.values?.[0].value.split(' ')[0] || item.values?.[0].value,
      [item.values],
    );

    const idTrigger =
      item.trigger_type === 1
        ? item?.game?.id
        : item?.trigger_type === 2
          ? item?.season_id
          : '';

    return (
      <View style={styles.champions_container}>
        {/* AÑO */}
        <View style={[styles.year_container, { flex: 0.23 }]}>
          <Text style={styles.year_text} numberOfLines={1}>
            {valueSplit}
          </Text>
        </View>

        {/* EQUIPO */}
        <View style={[styles.team_container, { flex: 0.57 }]}>
          <View style={styles.team_image_container}>
            <Image
              source={{
                uri: `https://api.promiedos.com.ar/images/team/${item.entity?.object.id}/4`,
              }}
              contentFit="contain"
              style={styles.champion_image}
            />
          </View>

          <Text style={styles.team_name} numberOfLines={2} adjustsFontSizeToFit>
            {item.entity?.object.name}
          </Text>
        </View>

        {/* ACCIÓN */}
        <View style={[styles.action_container, { flex: 0.2 }]}>
          <Pressable
            disabled={!item?.trigger_type}
            onPress={() =>
              OnPressFn(
                item.trigger_type || 0,
                idTrigger || '',
                league_id_search,
              )
            }
            style={({ pressed }) => [
              item?.trigger_type
                ? styles.action_button
                : styles.action_button_disabled,
              pressed && styles.action_button_pressed,
            ]}
          >
            <Text
              style={[
                styles.action_text,
                !item?.trigger_type && styles.action_text_disabled,
              ]}
            >
              {item.trigger_type === 2
                ? 'Ver'
                : item.trigger_type === 1
                  ? 'Final'
                  : '—'}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  },
);

RenderChampions.displayName = 'RenderChampions';

/* RENDER DEL RANKING */
const RenderRankings = React.memo(
  ({ item, index }: { item: RankingRow; index: number }) => {
    return (
      <View style={styles.ranking_container}>
        {/* EQUIPO */}
        <View style={styles.ranking_team_container}>
          <View style={styles.ranking_image_container}>
            <Image
              source={{
                uri: `https://api.promiedos.com.ar/images/team/${item.entity?.object.id}/4`,
              }}
              contentFit="contain"
              style={styles.ranking_image}
            />
          </View>

          <Text style={styles.team_name} numberOfLines={2} adjustsFontSizeToFit>
            {item.entity?.object.name}
          </Text>
        </View>

        {/* CANTIDAD DE TÍTULOS */}
        <View style={styles.ranking_value_container}>
          <View style={styles.ranking_value_badge}>
            <Text style={styles.ranking_value_text}>
              {item.values?.[0].value}
            </Text>
          </View>
        </View>
      </View>
    );
  },
);

RenderRankings.displayName = 'RenderRankings';

/* COMPONENTE PRINCIPAL */
const LeagueChampions = ({ league_id }: { league_id: string }) => {
  const { data, isLoading, error, isFetching } = useLeagueChampions(league_id);

  const router = useRouter();

  /* NAVEGACIÓN */
  const handleTriggerSeason = useCallback(
    (trigger: number, id: string, league_id: string) => {
      if (trigger === 1) {
        router.push({
          pathname: '/match_info/[match]',
          params: {
            match: id,
          },
        });
      } else if (trigger === 2) {
        router.push({
          pathname: '/modal_table/[season_id]',
          params: {
            league_id: league_id,
            season_id: id,
          },
        });
      }
    },
    [],
  );

  /* DATOS DE LAS SECCIONES */
  const sectionData: Section[] = React.useMemo(
    () => [
      {
        type: 'champions',
        title: '🏆 Campeones',
        data: data?.history?.rows || [],
      },
      {
        type: 'rankings',
        title: '📊 Ranking',
        data: data?.ranking_tables?.[0]?.rows || [],
      },
    ],
    [data?.history?.rows, data?.ranking_tables],
  );

  /* RENDER DE CADA FILA */
  const RenderItem = React.useCallback(
    ({
      item,
      index,
      section,
    }: {
      item: HistoryRow | RankingRow;
      index: number;
      section: Section;
    }) => {
      if (section.type === 'champions') {
        return (
          <RenderChampions
            item={item as HistoryRow}
            index={index}
            league_id_search={league_id}
            OnPressFn={handleTriggerSeason}
          />
        );
      } else {
        return <RenderRankings item={item as RankingRow} index={index} />;
      }
    },
    [],
  );

  /* HEADER DE CADA SECCIÓN */
  const RenderHeader = React.useCallback(
    ({ section }: { section: SectionListData<HistoryRow, Section> }) => {
      if (section.type === 'champions') {
        return (
          <View style={styles.section_header}>
            <View style={styles.section_title_container}>
              <View style={styles.section_title_accent} />

              <Text style={styles.section_title}>{section.title}</Text>

              <View style={styles.section_title_accent} />
            </View>

            <View style={styles.column_header}>
              <View style={[styles.header_cell, { flex: 0.23 }]}>
                <Text style={styles.header_text}>AÑO</Text>
              </View>

              <View style={[styles.header_cell, { flex: 0.57 }]}>
                <Text style={styles.header_text}>EQUIPO</Text>
              </View>

              <View style={[styles.header_cell, { flex: 0.2 }]}>
                <Text style={styles.header_text}>VER</Text>
              </View>
            </View>
          </View>
        );
      }

      return (
        <View style={styles.section_header}>
          <View style={styles.section_title_container}>
            <View style={styles.section_title_accent} />

            <Text style={styles.section_title}>{section.title}</Text>

            <View style={styles.section_title_accent} />
          </View>

          <View style={styles.column_header}>
            <View style={[styles.header_cell, { flex: 0.8 }]}>
              <Text style={styles.header_text}>EQUIPO</Text>
            </View>

            <View style={[styles.header_cell, { flex: 0.2 }]}>
              <Text style={styles.header_text}>TÍTULOS</Text>
            </View>
          </View>
        </View>
      );
    },
    [],
  );

  /* KEY */
  const keyExtractor = React.useCallback(
    (item: HistoryRow, index: number) => `${item.entity?.object?.id}_${index}`,
    [],
  );

  /* CARGA */
  if (isLoading || isFetching) {
    return (
      <ScreenContainer>
        <View style={styles.loading_container}>
          <View style={styles.loading_heading}>
            <View style={styles.loading_heading_line} />
            <View style={styles.loading_heading_line} />
          </View>

          {Array.from({ length: 8 }).map((_, index) => (
            <SkeletonView key={index} />
          ))}
        </View>
      </ScreenContainer>
    );
  }

  /* ERROR */
  if (error) {
    return (
      <ScreenContainer>
        <View style={styles.empty_container}>
          <Text style={styles.empty_icon}>⚠️</Text>

          <Text style={styles.empty_title}>
            No se pudieron cargar los campeones
          </Text>

          <Text style={styles.empty_description}>
            Verificá tu conexión e intentá nuevamente.
          </Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <SectionList
          sections={sectionData}
          keyExtractor={keyExtractor}
          renderItem={RenderItem}
          renderSectionHeader={RenderHeader}
          style={styles.sectionList}
          contentContainerStyle={styles.list_content}
          removeClippedSubviews={true}
          maxToRenderPerBatch={10}
          windowSize={5}
          updateCellsBatchingPeriod={50}
          stickySectionHeadersEnabled={false}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  /* GENERAL */
  container: {
    width: '100%',
    flex: 1,
    backgroundColor: '#0B1428',
  },

  sectionList: {
    width: '100%',
  },

  list_content: {
    paddingHorizontal: 13,
    paddingTop: 8,
    paddingBottom: 35,
  },

  /* ENCABEZADO DE SECCIÓN */
  section_header: {
    width: '100%',
    marginBottom: 13,
  },

  section_title_container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    paddingVertical: 17,
  },

  section_title_accent: {
    width: 23,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
    opacity: 0.85,
  },

  section_title: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(16),
    fontWeight: '900',
    letterSpacing: 0.6,
  },

  /* CABECERA DE COLUMNAS */
  column_header: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#192D4D',
    borderWidth: 1,
    borderColor: '#304768',
    borderRadius: 12,
    paddingVertical: 4,
    marginBottom: 2,
  },

  header_cell: {
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 9,
    paddingHorizontal: 2,
  },

  header_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(10),
    fontWeight: '900',
    letterSpacing: 0.7,
    textAlign: 'center',
  },

  /* FILAS DE CAMPEONES */
  champions_container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#192D4D',
    borderWidth: 1,
    borderColor: '#2D4568',
    borderRadius: 14,
    minHeight: 75,
    paddingVertical: 10,
    paddingHorizontal: 5,
    marginBottom: 9,
  },

  year_container: {
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },

  year_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(13),
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  team_container: {
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingHorizontal: 5,
    gap: 9,
  },

  team_image_container: {
    width: 36,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },

  champion_image: {
    width: 34,
    height: 34,
  },

  team_name: {
    flex: 1,
    minWidth: 0,
    color: '#F1F5FC',
    fontSize: RFValue(11),
    fontWeight: '800',
    textAlign: 'left',
    lineHeight: 16,
  },

  /* BOTÓN VER / FINAL */
  action_container: {
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },

  action_button: {
    minWidth: 42,
    minHeight: 32,
    paddingHorizontal: 7,
    paddingVertical: 7,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.YELLOW_LIGHT,
    borderRadius: 9,
  },

  action_button_disabled: {
    minWidth: 35,
    minHeight: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },

  action_button_pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.95 }],
  },

  action_text: {
    color: '#15243C',
    fontSize: RFValue(10),
    fontWeight: '900',
    textAlign: 'center',
  },

  action_text_disabled: {
    color: '#788BA8',
  },

  /* RANKING */
  ranking_container: {
    width: '100%',
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#192D4D',
    borderWidth: 1,
    borderColor: '#2D4568',
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginBottom: 9,
  },

  ranking_team_container: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingRight: 8,
  },

  ranking_image_container: {
    width: 43,
    height: 46,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ranking_image: {
    width: 40,
    height: 40,
  },

  ranking_value_container: {
    width: '20%',
    minWidth: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },

  ranking_value_badge: {
    minWidth: 39,
    minHeight: 39,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#10213C',
    borderWidth: 1,
    borderColor: 'rgba(255,211,91,0.4)',
    borderRadius: 12,
  },

  ranking_value_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(16),
    fontWeight: '900',
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },

  /* SKELETON */
  loading_container: {
    flex: 1,
    width: '100%',
    backgroundColor: '#0B1428',
    paddingHorizontal: 13,
    paddingTop: 20,
  },

  loading_heading: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 24,
  },

  loading_heading_line: {
    width: 55,
    height: 4,
    borderRadius: 5,
    backgroundColor: '#344C70',
  },

  skeleton_container: {
    width: '100%',
    minHeight: 75,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#192D4D',
    borderWidth: 1,
    borderColor: '#2D4568',
    borderRadius: 14,
    paddingHorizontal: 13,
    paddingVertical: 12,
    marginBottom: 9,
  },

  skeleton_team: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  skeleton_image: {
    width: 39,
    height: 39,
    borderRadius: 20,
    backgroundColor: '#40577A',
  },

  skeleton_text_container: {
    flex: 1,
    gap: 7,
  },

  skeleton_name: {
    width: '75%',
    height: 11,
    borderRadius: 5,
    backgroundColor: '#40577A',
  },

  skeleton_subtitle: {
    width: '45%',
    height: 8,
    borderRadius: 5,
    backgroundColor: '#344C70',
  },

  skeleton_value: {
    width: 38,
    height: 35,
    borderRadius: 10,
    backgroundColor: '#40577A',
  },

  /* ERROR */
  empty_container: {
    flex: 1,
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 25,
    paddingVertical: 35,
    backgroundColor: '#0B1428',
  },

  empty_icon: {
    fontSize: 35,
    marginBottom: 15,
  },

  empty_title: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(16),
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 9,
  },

  empty_description: {
    color: Colors.WHITE_GRAY,
    fontSize: RFValue(12),
    textAlign: 'center',
    lineHeight: 19,
  },
});

export default LeagueChampions;
