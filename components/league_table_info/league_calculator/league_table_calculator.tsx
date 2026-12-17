import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import useLeagueFixture from '@/hooks/league_fixture/league_fixture';
import {
  Game,
  GameFilter,
  LeagueTable,
  TableRow,
} from '@/types/league_full_info';
import { Picker } from '@react-native-picker/picker';
import { Image } from 'expo-image';
import { Link } from 'expo-router';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Dimensions,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const { width } = Dimensions.get('window');

type SimulatedResult = {
  homeScore: string;
  awayScore: string;
  homeTeamId: string;
  awayTeamId: string;
};

type ScoreSide = 'homeScore' | 'awayScore';

/* SKELETON */
const SkeletonView = () => {
  const opacity = useState(new Animated.Value(0.35))[0];

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 700,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.35,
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
      <View style={styles.skeleton_header}>
        <View style={styles.skeleton_status} />
        <View style={styles.skeleton_line_small} />
      </View>

      <View style={styles.skeleton_content}>
        <View style={styles.skeleton_team}>
          <View style={styles.skeleton_image} />
          <View style={styles.skeleton_name} />
        </View>

        <View style={styles.skeleton_score} />

        <View style={styles.skeleton_team}>
          <View style={styles.skeleton_image} />
          <View style={styles.skeleton_name} />
        </View>
      </View>
    </Animated.View>
  );
};

/* FUNCIONES AUXILIARES */
const isRegularRound = (fixture: GameFilter) =>
  /^Fecha\s+\d+$/i.test(String(fixture?.name ?? '').trim());

// PRODUCCIÓN: SOLAMENTE SE PUEDEN SIMULAR PARTIDOS PENDIENTES.
const isEditableGame = (game: Game) =>
  game?.status?.enum === 1 && game?.winner === -1;

const parseScore = (score: string) => {
  if (score.trim() === '') return null;

  const parsed = Number(score);

  if (!Number.isInteger(parsed) || parsed < 0) return null;

  return parsed;
};

const getNumericValue = (row: TableRow, key: string) => {
  const value = row.values?.find((item) => item.key === key)?.value;
  const parsed = Number(value ?? 0);

  return Number.isFinite(parsed) ? parsed : 0;
};

export default function LeagueTableCalculator({
  table,
  table_name,
  fixtureCompletoKeys,
}: {
  table: LeagueTable;
  table_name?: string;
  fixtureCompletoKeys: GameFilter[];
}) {
  // SOLAMENTE FECHAS REGULARES
  const regularFixtures = useMemo(
    () => fixtureCompletoKeys.filter(isRegularRound),
    [fixtureCompletoKeys],
  );

  // FECHA SELECCIONADA
  const fixtureIdNow =
    regularFixtures.find((fixture) => fixture.selected === true) ??
    regularFixtures[0];

  const [fixturekey, setFixtureKey] = useState(fixtureIdNow?.key ?? '');

  // RESULTADOS SIMULADOS
  const [simulatedResults, setSimulatedResults] = useState<
    Record<string, SimulatedResult>
  >({});

  // DESACTIVAMOS EL REFRESH AUTOMÁTICO SOLAMENTE EN ESTE COMPONENTE
  const { data, isLoading, error, refetch } = useLeagueFixture(
    fixturekey,
    'hc',
    false,
  );

  // ACTUALIZAR UN MARCADOR SIMULADO
  const updateSimulatedScore = useCallback(
    (game: Game, side: ScoreSide, value: string) => {
      const cleanValue = value.replace(/[^0-9]/g, '');

      setSimulatedResults((previous) => {
        const current = previous[game.id];

        return {
          ...previous,
          [game.id]: {
            homeScore: current?.homeScore ?? '',
            awayScore: current?.awayScore ?? '',
            homeTeamId: String(game.teams?.[0]?.id ?? ''),
            awayTeamId: String(game.teams?.[1]?.id ?? ''),
            ...current,
            [side]: cleanValue,
          },
        };
      });
    },
    [],
  );

  // CALCULAR LA TABLA SIN MODIFICAR LOS DATOS ORIGINALES
  const calculatedRows = useMemo(() => {
    const rows =
      table?.rows?.map((row) => ({
        ...row,
        values: row.values?.map((value) => ({
          ...value,
          value: Array.isArray(value.value) ? [...value.value] : value.value,
        })),
      })) ?? [];

    const completedResults = Object.values(simulatedResults).filter(
      (result) =>
        parseScore(result.homeScore) !== null &&
        parseScore(result.awayScore) !== null,
    );

    completedResults.forEach((result) => {
      const homeScore = parseScore(result.homeScore);
      const awayScore = parseScore(result.awayScore);

      if (homeScore === null || awayScore === null) return;

      const homeRow = rows.find(
        (row) => String(row.entity?.object?.id) === result.homeTeamId,
      );

      const awayRow = rows.find(
        (row) => String(row.entity?.object?.id) === result.awayTeamId,
      );

      if (!homeRow || !awayRow) return;

      // ACTUALIZAR SOLAMENTE LOS PUNTOS DE LA TEMPORADA ACTUAL.
      // GamesWon = puntos de hace dos años (NO SE MODIFICA).
      // GamesEven = puntos del año pasado (NO SE MODIFICA).
      // GamesLost = puntos del año actual (SÍ SE MODIFICA).
      // GamePlayed = partidos computados para el promedio.
      const updateTeamStats = (row: TableRow, points: number) => {
        const gamesWon = getNumericValue(row, 'GamesWon');
        const gamesEven = getNumericValue(row, 'GamesEven');

        // ÚNICAMENTE SUMAMOS LOS PUNTOS A LA TEMPORADA ACTUAL.
        const gamesLost = getNumericValue(row, 'GamesLost') + points;

        // SUMAMOS EL PARTIDO SIMULADO.
        const gamePlayed = getNumericValue(row, 'GamePlayed') + 1;

        // PROMEDIO DE LAS TRES TEMPORADAS.
        const totalPoints = gamesWon + gamesEven + gamesLost;

        const average =
          gamePlayed > 0 ? (totalPoints / gamePlayed).toFixed(3) : '0.000';

        row.values = row.values?.map((item) => {
          switch (item.key) {
            case 'GamePlayed':
              return { ...item, value: String(gamePlayed) };

            case 'GamesLost':
              return { ...item, value: String(gamesLost) };

            case 'Pct':
              return { ...item, value: average };

            default:
              // NO MODIFICAMOS LOS DOS AÑOS ANTERIORES.
              return item;
          }
        });
      };

      if (homeScore > awayScore) {
        updateTeamStats(homeRow, 3);
        updateTeamStats(awayRow, 0);
      } else if (homeScore < awayScore) {
        updateTeamStats(homeRow, 0);
        updateTeamStats(awayRow, 3);
      } else {
        updateTeamStats(homeRow, 1);
        updateTeamStats(awayRow, 1);
      }
    });

    return rows;
  }, [table?.rows, simulatedResults]);

  // CONTADORES DE SIMULACIONES
  const simulatedMatchesCount = useMemo(
    () =>
      Object.values(simulatedResults).filter(
        (result) =>
          parseScore(result.homeScore) !== null &&
          parseScore(result.awayScore) !== null,
      ).length,
    [simulatedResults],
  );

  /* RENDER DE CADA PARTIDO */
  const renderItem = ({ item }: { item: Game }) => {
    const matchid = item.id;
    const simulated = simulatedResults[item.id];

    const hasSimulatedResult =
      simulated &&
      parseScore(simulated.homeScore) !== null &&
      parseScore(simulated.awayScore) !== null;

    const displayedHomeScore = hasSimulatedResult
      ? simulated.homeScore
      : item?.scores?.[0];

    const displayedAwayScore = hasSimulatedResult
      ? simulated.awayScore
      : item?.scores?.[1];

    const editable = isEditableGame(item);

    return (
      <View style={styles.match_wrapper}>
        {/* TARJETA ORIGINAL DEL PARTIDO */}
        <View style={styles.match_card}>
          <Link
            href={{
              pathname: '/match_info/[match]',
              params: { match: matchid },
            }}
            asChild
          >
            <Pressable
              style={({ pressed }) => [
                styles.match_pressable,
                pressed && styles.item_pressed,
              ]}
            >
              <View style={styles.card_top_accent} />

              {/* ESTADO */}
              <View style={styles.result_container}>
                <View style={styles.status_badge}>
                  <View
                    style={[
                      styles.status_indicator,
                      hasSimulatedResult && styles.simulated_indicator,
                    ]}
                  />

                  <Text
                    style={styles.time_match_text}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {hasSimulatedResult
                      ? 'RESULTADO SIMULADO'
                      : item?.status?.enum === 3
                        ? item?.status?.short_name === 'Final'
                          ? 'Final'
                          : item?.status?.symbol_name + ' (Final)'
                        : item?.status?.short_name === 'ET'
                          ? 'ET'
                          : item?.status?.enum === 1
                            ? `${item?.start_time?.split(' ')[0]?.split('-')[0]}/${
                                item?.start_time?.split(' ')[0]?.split('-')[1]
                              } ${item?.start_time?.split(' ')[1]}`
                            : item?.game_time_status_to_display === '-1'
                              ? 'ERROR'
                              : item?.game_time_status_to_display}
                  </Text>
                </View>
              </View>

              {/* EQUIPOS Y MARCADOR */}
              <View style={styles.infoGame_container}>
                {/* LOCAL */}
                <View style={styles.team_container}>
                  <View style={styles.team_image_container}>
                    <Image
                      source={`https://api.promiedos.com.ar/images/team/${item?.teams?.[0]?.id}/4`}
                      style={styles.teamImage}
                      contentFit="contain"
                      transition={200}
                    />
                  </View>

                  <Text style={styles.teamText} numberOfLines={2}>
                    {item?.teams?.[0]?.short_name}
                  </Text>
                </View>

                {/* MARCADOR */}
                <View style={styles.center_match_container}>
                  <Text style={styles.score_label}>
                    {hasSimulatedResult ? 'SIMULACIÓN' : 'MARCADOR'}
                  </Text>

                  <View
                    style={[
                      styles.score_background,
                      hasSimulatedResult && styles.simulated_score_background,
                    ]}
                  >
                    {item?.penalties && !hasSimulatedResult ? (
                      <Text
                        style={styles.scoreText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        ({item?.penalties?.[0]}) {displayedHomeScore} -{' '}
                        {displayedAwayScore} ({item?.penalties?.[1]})
                      </Text>
                    ) : (
                      <Text
                        style={styles.scoreText}
                        numberOfLines={1}
                        adjustsFontSizeToFit
                      >
                        {displayedHomeScore} - {displayedAwayScore}
                      </Text>
                    )}
                  </View>

                  <Text style={styles.score_caption}>
                    {hasSimulatedResult ? 'SIMULADO' : 'VS'}
                  </Text>
                </View>

                {/* VISITANTE */}
                <View style={styles.team_container}>
                  <View style={styles.team_image_container}>
                    <Image
                      source={`https://api.promiedos.com.ar/images/team/${item?.teams?.[1]?.id}/4`}
                      style={styles.teamImage}
                      contentFit="contain"
                      transition={200}
                    />
                  </View>

                  <Text style={styles.teamText} numberOfLines={2}>
                    {item?.teams?.[1]?.short_name}
                  </Text>
                </View>
              </View>
            </Pressable>
          </Link>
        </View>

        {/* EDITOR */}
        {editable && (
          <View style={styles.simulator_card}>
            <View style={styles.simulator_header}>
              <View style={styles.simulator_header_icon}>
                <Text style={styles.simulator_header_icon_text}>✎</Text>
              </View>

              <View style={styles.simulator_header_text_container}>
                <Text style={styles.simulator_title}>Simular resultado</Text>
                <Text style={styles.simulator_subtitle}>
                  Ingresá los goles de ambos equipos
                </Text>
              </View>

              {hasSimulatedResult && (
                <View style={styles.simulated_badge}>
                  <Text style={styles.simulated_badge_text}>SIMULADO</Text>
                </View>
              )}
            </View>

            <View style={styles.simulator_inputs_row}>
              <View style={styles.simulator_team_input}>
                <Text style={styles.simulator_team_name} numberOfLines={1}>
                  {item?.teams?.[0]?.short_name}
                </Text>

                <TextInput
                  style={styles.score_input}
                  value={simulated?.homeScore ?? ''}
                  onChangeText={(value) =>
                    updateSimulatedScore(item, 'homeScore', value)
                  }
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="0"
                  placeholderTextColor="#7489A8"
                  selectTextOnFocus
                  returnKeyType="done"
                />
              </View>

              <Text style={styles.simulator_separator}>-</Text>

              <View style={styles.simulator_team_input}>
                <Text style={styles.simulator_team_name} numberOfLines={1}>
                  {item?.teams?.[1]?.short_name}
                </Text>

                <TextInput
                  style={styles.score_input}
                  value={simulated?.awayScore ?? ''}
                  onChangeText={(value) =>
                    updateSimulatedScore(item, 'awayScore', value)
                  }
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="0"
                  placeholderTextColor="#7489A8"
                  selectTextOnFocus
                  returnKeyType="done"
                />
              </View>
            </View>

            <View style={styles.simulator_footer}>
              <Text style={styles.simulator_footer_text}>
                {hasSimulatedResult
                  ? 'Este resultado ya modifica la tabla de promedios.'
                  : 'El resultado se aplica cuando completás ambos marcadores.'}
              </Text>

              {simulated && (
                <Pressable
                  onPress={() => {
                    Keyboard.dismiss();
                    setSimulatedResults((previous) => {
                      const updated = { ...previous };
                      delete updated[item.id];
                      return updated;
                    });
                  }}
                  style={({ pressed }) => [
                    styles.clear_simulation_button,
                    pressed && styles.button_pressed,
                  ]}
                >
                  <Text style={styles.clear_simulation_text}>Borrar</Text>
                </Pressable>
              )}
            </View>
          </View>
        )}

        {!editable && (
          <View style={styles.locked_match_label}>
            <Text style={styles.locked_match_text}>
              {item?.status?.enum === 3
                ? 'Partido finalizado · No editable'
                : 'Partido no disponible para simular'}
            </Text>
          </View>
        )}
      </View>
    );
  };

  ///////////////////////// RENDER INDIVIDUAL X CADA EQUIPO /////////////////////////////

  const RenderItemTable = React.memo(function RenderItemTable({
    item,
    columns,
  }: {
    item: TableRow;
    columns: typeof table.columns;
  }) {
    const [expand, setExpand] = useState(false);

    const expandHandler = useCallback(() => setExpand(!expand), [expand]);

    const visibleRows = item?.values?.slice(0, 4);
    const hiddenRows = item?.values?.slice(4);

    return (
      <Pressable onPress={expandHandler}>
        <View
          style={[
            styles.table_item_container,
            item.num % 2 === 0 ? styles.table_item_even : styles.table_item_odd,
          ]}
        >
          <View style={styles.table_item_left_container}>
            <View
              style={[
                styles.position_row_team_container,
                item.destination_color
                  ? { backgroundColor: item?.destination_color }
                  : null,
              ]}
            >
              <Text style={styles.position_text}>{item.num}</Text>
            </View>

            <View style={styles.image_container}>
              <Image
                source={`https://api.promiedos.com.ar/images/team/${item?.entity?.object?.id}/4`}
                contentFit="contain"
                style={styles.team_image}
                transition={1000}
              />

              <View style={styles.name_team_container_row}>
                <Text
                  numberOfLines={1}
                  ellipsizeMode="tail"
                  style={styles.name_team_text}
                >
                  {item.entity.object.short_name}
                </Text>
              </View>
            </View>
          </View>

          {/* ESTADÍSTICAS PRINCIPALES */}
          <View style={styles.table_item_right_container}>
            {columns?.slice(0, 4).map((column) => {
              const team = visibleRows.find(
                (value) => value.key === column.key,
              );

              const value = team?.value ?? '-';

              if (column?.key === 'GamesWon' && column?.title !== 'G')
                return null;

              return (
                <View
                  key={column?.key}
                  style={[
                    styles.right_item,
                    column?.key === 'Pct' ? styles.percentage_item : null,
                  ]}
                >
                  {column?.key === 'Goals' && value !== '-' ? (
                    <View style={styles.goalsContainer}>
                      <Text
                        style={[
                          styles.right_text_stats,
                          styles.goalsText,
                          styles.goalsFor,
                        ]}
                      >
                        {typeof value === 'string' ? value.split(':')[0] : '-'}
                      </Text>

                      <Text
                        style={[
                          styles.right_text_stats,
                          styles.goalsText,
                          styles.goalsAgainst,
                        ]}
                      >
                        {typeof value === 'string' ? value.split(':')[1] : '-'}
                      </Text>
                    </View>
                  ) : (
                    <Text style={styles.right_text_stats}>{value}</Text>
                  )}
                </View>
              );
            })}
          </View>
        </View>

        {/* ESTADÍSTICAS EXPANDIBLES */}
        {expand && (
          <View style={styles.hidden_container}>
            <View style={styles.hidden_columns_container}>
              {columns.slice(4, columns.length).map((column, index) => {
                if (column.key === '{trend}') {
                  return (
                    <View
                      key={`${column.key}_${index}`}
                      style={styles.hidden_info_text_trend_container}
                    >
                      <Text style={styles.hidden_column_title}>
                        {column.title}
                      </Text>
                    </View>
                  );
                }

                return (
                  <View
                    key={`${column.key}_${index}`}
                    style={styles.hidden_info_text_container}
                  >
                    <Text style={styles.hidden_column_title}>
                      {column.title}
                    </Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.hidden_rows_container}>
              {hiddenRows.map((itemRow, index) => {
                if (
                  itemRow?.key === '{trend}' &&
                  Array.isArray(itemRow.value)
                ) {
                  const gameValues = itemRow?.value?.map((value) => {
                    return value === 0
                      ? 'P;#831616'
                      : value === 1
                        ? 'V;#16831b'
                        : 'E;#373847';
                  });

                  return (
                    <View
                      key={`${itemRow.key}_${index}`}
                      style={styles.hidden_trend_container}
                    >
                      {gameValues.slice(0, 5).map((gameValue, trendIndex) => (
                        <View
                          key={`${itemRow.key}_${trendIndex}`}
                          style={[
                            styles.lastGameInfo_container,
                            {
                              backgroundColor: gameValue.split(';')[1],
                            },
                          ]}
                        >
                          <Text style={styles.itemValueText}>
                            {gameValue.split(';')[0]}
                          </Text>
                        </View>
                      ))}
                    </View>
                  );
                }

                return (
                  <View
                    key={`${itemRow.key}_${index}`}
                    style={styles.hidden_info_text_container}
                  >
                    <Text style={styles.itemValueText}>{itemRow?.value}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}
      </Pressable>
    );
  });

  ///////////////////////// FIN RENDER ITEM DE LA TABLA /////////////////////////////

  return (
    <>
      <ScreenContainer style={styles.container}>
        {/* AVISO IMPORTANTE: ETAPA EXPERIMENTAL */}
        <View style={styles.experimental_notice}>
          <View style={styles.experimental_notice_accent} />

          <View style={styles.experimental_notice_content}>
            <Text style={styles.experimental_notice_title}>
              AVISO IMPORTANTE — ETAPA EXPERIMENTAL
            </Text>

            <Text style={styles.experimental_notice_description}>
              Esta funcionalidad se encuentra en etapa experimental. Puede
              presentar errores o inconsistencias. Su funcionamiento, cálculos y
              características están sujetos a modificaciones.
            </Text>
          </View>
        </View>

        {/* TÍTULO DE LA TABLA */}
        <View style={styles.title_table_container}>
          <View style={styles.title_accent} />

          <Text style={styles.title_table_text}>{table_name}</Text>

          <View style={styles.title_accent} />
        </View>

        {/* ENCABEZADO DE COLUMNAS */}
        <View style={styles.header_container}>
          <View style={styles.table_info_pos_container}>
            <View style={styles.position_team_container}>
              <Text style={styles.text_pos}>#</Text>
            </View>

            <View style={styles.name_team_container}>
              <Text style={styles.text_pos}>CLUB</Text>
            </View>
          </View>

          <View style={styles.table_info_stats_container}>
            {table?.columns?.slice(0, 4)?.map((column, index) => {
              if (column?.key === 'GamesWon' && column?.title !== 'G')
                return null;

              return (
                <Text
                  key={`${column.key}_${index}`}
                  style={styles.text_header_stats}
                >
                  {column?.title}
                </Text>
              );
            })}
          </View>
        </View>

        {/* FILAS DE EQUIPOS: TABLA CON SIMULACIONES */}
        <View style={styles.rows_container}>
          {calculatedRows.map((item, index) => (
            <View key={`${item.entity.object.id}_${index}`}>
              <RenderItemTable item={item} columns={table.columns} />
            </View>
          ))}
        </View>

        {/* REFERENCIAS DE CLASIFICACIÓN */}
        <View style={styles.destinations_wrapper}>
          {table?.destinations?.map((destination, index) => (
            <View
              key={`${destination?.name}_${destination?.color}_${index}`}
              style={styles.destination_container}
            >
              <View
                style={[
                  styles.destination_circle,
                  { backgroundColor: destination?.color },
                ]}
              />

              <Text style={styles.destination_text}>{destination?.name}</Text>
            </View>
          ))}
        </View>

        {/* RESUMEN DE SIMULACIONES */}
        {simulatedMatchesCount > 0 && (
          <View style={styles.simulation_summary}>
            <View style={styles.simulation_summary_indicator} />

            <Text style={styles.simulation_summary_text}>
              {simulatedMatchesCount}{' '}
              {simulatedMatchesCount === 1
                ? 'partido simulado'
                : 'partidos simulados'}
            </Text>

            <Pressable
              onPress={() => {
                Keyboard.dismiss();
                setSimulatedResults({});
              }}
              style={({ pressed }) => [
                styles.reset_simulations_button,
                pressed && styles.button_pressed,
              ]}
            >
              <Text style={styles.reset_simulations_text}>Reiniciar</Text>
            </Pressable>
          </View>
        )}
      </ScreenContainer>

      {/* CALENDARIO Y PARTIDOS */}
      <ScreenContainer style={styles.container}>
        <View style={styles.container}>
          {/* SELECTOR DE FECHAS */}
          <View style={styles.picker_section}>
            <View style={styles.section_heading}>
              <View style={styles.heading_accent} />
              <Text style={styles.section_title}>CALENDARIO</Text>
              <View style={styles.heading_accent} />
            </View>

            <View style={styles.picker_container}>
              <Picker
                selectedValue={fixturekey}
                onValueChange={(itemValue) => setFixtureKey(itemValue)}
                dropdownIconColor={Colors.YELLOW_LIGHT}
                dropdownIconRippleColor={Colors.DARK_BLUE}
                mode="dialog"
                style={styles.picker}
              >
                {regularFixtures.map((fixture) => (
                  <Picker.Item
                    key={fixture.key}
                    label={fixture.name}
                    value={fixture.key}
                    style={styles.picker_item}
                  />
                ))}
              </Picker>
            </View>
          </View>

          {/* PARTIDOS */}
          <View style={styles.table_container}>
            {error ? (
              <View style={styles.message_container}>
                <Text style={styles.message_icon}>⚠️</Text>

                <Text style={styles.message_title}>
                  No se pudo cargar la fecha
                </Text>

                <Text style={styles.message_description}>
                  Verificá tu conexión o intentá nuevamente.
                </Text>

                <Pressable
                  style={({ pressed }) => [
                    styles.retry_button,
                    pressed && styles.button_pressed,
                  ]}
                  onPress={() => refetch()}
                >
                  <Text style={styles.retry_text}>Reintentar</Text>
                </Pressable>
              </View>
            ) : isLoading ? (
              <View style={styles.mapteam_container}>
                {Array.from({ length: 6 }).map((_, index) => (
                  <SkeletonView key={index} />
                ))}
              </View>
            ) : !data?.games?.length ? (
              <View style={styles.message_container}>
                <Text style={styles.message_icon}>📅</Text>

                <Text style={styles.message_title}>
                  No hay partidos disponibles
                </Text>

                <Text style={styles.message_description}>
                  Probá seleccionando otra fecha del calendario.
                </Text>
              </View>
            ) : (
              <View style={styles.mapteam_container}>
                {data.games.map((game: Game) => (
                  <View key={game.id}>{renderItem({ item: game })}</View>
                ))}
              </View>
            )}
          </View>
        </View>
      </ScreenContainer>
    </>
  );
}

const styles = StyleSheet.create({
  // CONTENEDOR PRINCIPAL
  container: {
    width: '100%',
    alignSelf: 'center',
    padding: 10,
    backgroundColor: '#10243B',
    borderWidth: 1,
    borderColor: 'rgba(255, 211, 91, 0.24)',
    borderRadius: 18,
    marginBottom: 22,
    overflow: 'hidden',
  },

  // AVISO EXPERIMENTAL
  experimental_notice: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: '#3A2B19',
    borderWidth: 1.5,
    borderColor: '#F0B84B',
    borderRadius: 13,
    overflow: 'hidden',
    marginBottom: 13,
  },

  experimental_notice_accent: {
    width: 6,
    backgroundColor: '#F0B84B',
  },

  experimental_notice_content: {
    flex: 1,
    minWidth: 0,
    paddingHorizontal: 13,
    paddingVertical: 13,
    gap: 7,
  },

  experimental_notice_title: {
    color: '#FFD36A',
    fontSize: RFValue(12),
    fontWeight: '900',
    letterSpacing: 0.5,
    lineHeight: 18,
  },

  experimental_notice_description: {
    color: '#F5E5C7',
    fontSize: RFValue(11),
    fontWeight: '600',
    lineHeight: 18,
  },

  // TÍTULO
  title_table_container: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
    gap: 12,
  },

  title_accent: {
    width: 22,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
    opacity: 0.65,
  },

  title_table_text: {
    flexShrink: 1,
    textAlign: 'center',
    fontSize: RFValue(19),
    color: Colors.YELLOW_LIGHT,
    fontWeight: '900',
    letterSpacing: 0.5,
  },

  // ENCABEZADO DE COLUMNAS
  header_container: {
    flexDirection: 'row',
    minHeight: 43,
    alignItems: 'center',
    backgroundColor: '#0B1B2D',
    borderRadius: 10,
    paddingHorizontal: 3,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: 'rgba(143, 174, 210, 0.10)',
  },

  table_info_pos_container: {
    flexDirection: 'row',
    width: '55%',
    alignItems: 'center',
  },

  position_team_container: {
    width: '14%',
    alignItems: 'center',
    justifyContent: 'center',
  },

  name_team_container: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
    paddingLeft: 5,
  },

  table_info_stats_container: {
    flexDirection: 'row',
    width: '45%',
    alignItems: 'center',
    justifyContent: 'space-around',
  },

  text_pos: {
    fontSize: RFValue(11),
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  text_header_stats: {
    flex: 1,
    fontSize: RFValue(12),
    textAlign: 'center',
    color: Colors.YELLOW_LIGHT,
    fontWeight: '900',
  },

  // FILAS DE EQUIPOS
  rows_container: {
    width: '100%',
    overflow: 'hidden',
    borderRadius: 9,
  },

  table_item_container: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 59,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.045)',
  },

  table_item_even: {
    backgroundColor: Colors.LIGHT_BLUE_DARK,
  },

  table_item_odd: {
    backgroundColor: Colors.DARK_BLUE_PLAYOFFS,
  },

  table_item_left_container: {
    flexDirection: 'row',
    width: '55%',
    alignItems: 'center',
    minWidth: 0,
  },

  position_row_team_container: {
    width: '14%',
    minHeight: 59,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 0,
  },

  position_text: {
    fontSize: RFValue(14),
    fontWeight: '900',
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
  },

  image_container: {
    flex: 1,
    minWidth: 0,
    minHeight: 59,
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    paddingLeft: 7,
    paddingRight: 4,
    gap: 7,
  },

  team_image: {
    width: 23,
    height: 23,
    flexShrink: 0,
  },

  name_team_container_row: {
    flex: 1,
    minWidth: 0,
    justifyContent: 'center',
  },

  name_team_text: {
    fontSize: RFValue(12),
    textAlign: 'left',
    color: Colors.WHITE_GRAY,
    fontWeight: '700',
  },

  // ESTADÍSTICAS PRINCIPALES
  table_item_right_container: {
    flexDirection: 'row',
    width: '45%',
    alignItems: 'center',
    minHeight: 59,
  },

  right_item: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  percentage_item: {
    flex: 1.25,
  },

  right_text_stats: {
    fontSize: RFValue(13),
    textAlign: 'center',
    color: Colors.YELLOW_LIGHT,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },

  goalsContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 5,
  },

  goalsText: {
    fontSize: RFValue(12),
    lineHeight: 18,
    fontWeight: '800',
  },

  goalsFor: {
    color: '#35D477',
  },

  goalsAgainst: {
    color: '#FF6666',
  },

  // ESTADÍSTICAS EXPANDIBLES
  hidden_container: {
    flexDirection: 'column',
    backgroundColor: '#0B1D31',
    paddingHorizontal: 5,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.06)',
  },

  hidden_columns_container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 34,
    flex: 1,
  },

  hidden_rows_container: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 38,
  },

  hidden_info_text_container: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hidden_info_text_trend_container: {
    flex: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },

  hidden_trend_container: {
    flexDirection: 'row',
    flex: 1.5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  hidden_column_title: {
    textAlign: 'center',
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(11),
    fontWeight: '800',
  },

  lastGameInfo_container: {
    width: width * 0.05,
    minWidth: 19,
    maxWidth: 25,
    height: 23,
    borderRadius: 6,
    justifyContent: 'center',
    marginHorizontal: 1,
    alignItems: 'center',
  },

  itemValueText: {
    textAlign: 'center',
    color: '#FFFFFF',
    fontSize: RFValue(11),
    fontWeight: '700',
  },

  // REFERENCIAS DE CLASIFICACIÓN
  destinations_wrapper: {
    paddingTop: 9,
    paddingHorizontal: 5,
  },

  destination_container: {
    flexDirection: 'row',
    gap: 9,
    paddingVertical: 7,
    alignItems: 'center',
  },

  destination_circle: {
    width: 11,
    height: 11,
    borderRadius: 6,
    flexShrink: 0,
  },

  destination_text: {
    flex: 1,
    fontSize: RFValue(12),
    color: Colors.WHITE_GRAY,
    fontWeight: '600',
    flexWrap: 'wrap',
    lineHeight: 18,
  },

  // CALENDARIO
  picker_section: {
    width: '100%',
    paddingHorizontal: 15,
    paddingTop: 20,
  },

  section_heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 15,
  },

  heading_accent: {
    width: 27,
    height: 3,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  section_title: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(13),
    fontWeight: '900',
    letterSpacing: 1.6,
  },

  picker_container: {
    width: '100%',
    minHeight: 58,
    justifyContent: 'center',
    backgroundColor: '#192E50',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#344D75',
    paddingHorizontal: 5,
    overflow: 'hidden',
  },

  picker: {
    width: '100%',
    color: Colors.YELLOW_LIGHT,
  },

  picker_item: {
    color: Colors.YELLOW_LIGHT,
    backgroundColor: '#192E50',
  },

  // LISTA DE PARTIDOS
  table_container: {
    width: '100%',
    paddingHorizontal: 15,
    marginTop: 25,
    marginBottom: 50,
  },

  mapteam_container: {
    width: '100%',
    gap: 17,
  },

  match_wrapper: {
    width: '100%',
    gap: 9,
  },

  // TARJETA DEL PARTIDO
  match_card: {
    width: '100%',
    backgroundColor: '#1C355D',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3B5681',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 5,
    },
    shadowOpacity: 0.32,
    shadowRadius: 9,
    elevation: 7,
  },

  match_pressable: {
    width: '100%',
    minHeight: 170,
    paddingHorizontal: 13,
    paddingTop: 17,
    paddingBottom: 17,
    borderRadius: 20,
    overflow: 'hidden',
    justifyContent: 'center',
  },

  item_pressed: {
    opacity: 0.78,
    backgroundColor: '#29466F',
  },

  card_top_accent: {
    position: 'absolute',
    top: 0,
    alignSelf: 'center',
    width: 58,
    height: 3,
    backgroundColor: Colors.YELLOW_LIGHT,
    borderBottomLeftRadius: 5,
    borderBottomRightRadius: 5,
  },

  result_container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 17,
  },

  status_badge: {
    minHeight: 27,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 15,
    paddingVertical: 6,
    backgroundColor: '#102440',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#3C5780',
  },

  status_indicator: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: Colors.YELLOW_LIGHT,
  },

  simulated_indicator: {
    backgroundColor: '#37D99A',
  },

  time_match_text: {
    color: Colors.YELLOW_LIGHT,
    fontSize: RFValue(11),
    fontWeight: '900',
    textAlign: 'center',
    letterSpacing: 0.5,
  },

  infoGame_container: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 95,
  },

  team_container: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },

  team_image_container: {
    width: 56,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 9,
  },

  teamImage: {
    width: 45,
    height: 45,
  },

  teamText: {
    width: '100%',
    fontSize: RFValue(12),
    color: '#F5F7FC',
    textAlign: 'center',
    fontWeight: '800',
    lineHeight: 17,
    paddingHorizontal: 2,
  },

  center_match_container: {
    width: 108,
    flexShrink: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },

  score_label: {
    color: '#AABBD5',
    fontSize: RFValue(8),
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 8,
  },

  score_background: {
    width: '100%',
    minHeight: 48,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#101E38',
    borderWidth: 1,
    borderColor: '#526B92',
    borderRadius: 13,
    paddingHorizontal: 5,
    paddingVertical: 8,
  },

  simulated_score_background: {
    borderColor: '#37D99A',
    backgroundColor: '#102E38',
  },

  scoreText: {
    fontWeight: '900',
    fontSize: RFValue(17),
    textAlign: 'center',
    color: Colors.YELLOW_LIGHT,
    fontVariant: ['tabular-nums'],
  },

  score_caption: {
    color: '#9AACC9',
    fontSize: RFValue(8),
    fontWeight: '900',
    letterSpacing: 1.7,
    marginTop: 7,
  },

  // SIMULADOR
  simulator_card: {
    width: '100%',
    padding: 14,
    borderRadius: 17,
    backgroundColor: '#142C47',
    borderWidth: 1,
    borderColor: 'rgba(55, 217, 154, 0.35)',
  },

  simulator_header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },

  simulator_header_icon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(55, 217, 154, 0.13)',
    alignItems: 'center',
    justifyContent: 'center',
  },

  simulator_header_icon_text: {
    fontSize: RFValue(19),
    color: '#37D99A',
    fontWeight: '900',
  },

  simulator_header_text_container: {
    flex: 1,
    minWidth: 0,
  },

  simulator_title: {
    fontSize: RFValue(13),
    color: '#F4F7FC',
    fontWeight: '900',
  },

  simulator_subtitle: {
    fontSize: RFValue(10),
    color: '#9FB2CC',
    marginTop: 3,
  },

  simulated_badge: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: 'rgba(55, 217, 154, 0.14)',
  },

  simulated_badge_text: {
    color: '#37D99A',
    fontSize: RFValue(8),
    fontWeight: '900',
  },

  simulator_inputs_row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  simulator_team_input: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    gap: 9,
  },

  simulator_team_name: {
    width: '100%',
    color: '#DCE6F5',
    fontSize: RFValue(11),
    fontWeight: '800',
    textAlign: 'center',
  },

  score_input: {
    width: 62,
    height: 53,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#49678D',
    backgroundColor: '#0B1D31',
    color: '#37D99A',
    fontSize: RFValue(23),
    fontWeight: '900',
    textAlign: 'center',
    padding: 0,
  },

  simulator_separator: {
    color: '#AABBD5',
    fontSize: RFValue(22),
    fontWeight: '900',
    marginTop: 22,
  },

  simulator_footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 13,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.07)',
  },

  simulator_footer_text: {
    flex: 1,
    color: '#9FB2CC',
    fontSize: RFValue(9),
    lineHeight: 14,
  },

  clear_simulation_button: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 102, 102, 0.12)',
  },

  clear_simulation_text: {
    color: '#FF8585',
    fontSize: RFValue(10),
    fontWeight: '900',
  },

  locked_match_label: {
    alignItems: 'center',
    paddingVertical: 5,
  },

  locked_match_text: {
    color: '#879AB5',
    fontSize: RFValue(9),
    fontWeight: '700',
  },

  simulation_summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 13,
    padding: 11,
    borderRadius: 11,
    backgroundColor: 'rgba(55, 217, 154, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(55, 217, 154, 0.2)',
  },

  simulation_summary_indicator: {
    width: 8,
    height: 8,
    borderRadius: 5,
    backgroundColor: '#37D99A',
  },

  simulation_summary_text: {
    flex: 1,
    color: '#B9EBD8',
    fontSize: RFValue(11),
    fontWeight: '800',
  },

  reset_simulations_button: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 102, 102, 0.12)',
  },

  reset_simulations_text: {
    color: '#FF8585',
    fontSize: RFValue(10),
    fontWeight: '900',
  },

  // SKELETON
  skeleton_container: {
    width: '100%',
    minHeight: 170,
    borderRadius: 20,
    backgroundColor: '#1C355D',
    padding: 15,
    borderWidth: 1,
    borderColor: '#3B5681',
  },

  skeleton_header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    marginBottom: 20,
  },

  skeleton_line_small: {
    width: 70,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_status: {
    width: 7,
    height: 7,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flex: 1,
  },

  skeleton_team: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
  },

  skeleton_image: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#49648D',
  },

  skeleton_name: {
    width: '65%',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#49648D',
  },

  skeleton_score: {
    width: 70,
    height: 30,
    borderRadius: 8,
    backgroundColor: '#49648D',
    marginHorizontal: 9,
  },

  // MENSAJES
  message_container: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 30,
    borderRadius: 19,
    backgroundColor: '#1C355D',
    borderWidth: 1,
    borderColor: '#3B5681',
    marginTop: 5,
  },

  message_icon: {
    fontSize: 30,
    marginBottom: 12,
  },

  message_title: {
    fontSize: RFValue(16),
    fontWeight: '900',
    color: Colors.YELLOW_LIGHT,
    textAlign: 'center',
    marginBottom: 7,
  },

  message_description: {
    fontSize: RFValue(12),
    color: Colors.WHITE_GRAY,
    textAlign: 'center',
    lineHeight: 19,
    marginBottom: 15,
  },

  retry_button: {
    backgroundColor: Colors.YELLOW_LIGHT,
    paddingVertical: 11,
    paddingHorizontal: 25,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },

  button_pressed: {
    opacity: 0.75,
    transform: [{ scale: 0.97 }],
  },

  retry_text: {
    color: Colors.DARK_BLUE,
    fontSize: RFValue(13),
    fontWeight: '900',
  },
});
