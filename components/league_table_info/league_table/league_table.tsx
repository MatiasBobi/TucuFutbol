import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { Colors } from '@/constants/colors/colors';
import { LeagueTable, TableRow } from '@/types/league_full_info';
import { Image } from 'expo-image';
import React, { useCallback, useState } from 'react';
import { Dimensions, Pressable, StyleSheet, Text, View } from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';

const { width, height } = Dimensions.get('window');

export default function LeagueTableData({
  table,
  table_name,
}: {
  table: LeagueTable;
  table_name?: string;
}) {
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
                      <View
                        style={[
                          styles.lastGameInfo_container,
                          {
                            backgroundColor: `${
                              gameValues?.[0]?.split(';')?.[1]
                            }`,
                          },
                        ]}
                      >
                        <Text style={styles.itemValueText}>
                          {gameValues?.[0]?.split(';')?.[0]}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.lastGameInfo_container,
                          {
                            backgroundColor: `${
                              gameValues?.[1]?.split(';')?.[1]
                            }`,
                          },
                        ]}
                      >
                        <Text style={styles.itemValueText}>
                          {gameValues?.[1]?.split(';')?.[0]}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.lastGameInfo_container,
                          {
                            backgroundColor: `${
                              gameValues?.[2]?.split(';')?.[1]
                            }`,
                          },
                        ]}
                      >
                        <Text style={styles.itemValueText}>
                          {gameValues?.[2]?.split(';')?.[0]}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.lastGameInfo_container,
                          {
                            backgroundColor: `${
                              gameValues?.[3]?.split(';')?.[1]
                            }`,
                          },
                        ]}
                      >
                        <Text style={styles.itemValueText}>
                          {gameValues?.[3]?.split(';')?.[0]}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.lastGameInfo_container,
                          {
                            backgroundColor: `${
                              gameValues?.[4]?.split(';')?.[1]
                            }`,
                          },
                        ]}
                      >
                        <Text style={styles.itemValueText}>
                          {gameValues?.[4]?.split(';')?.[0]}
                        </Text>
                      </View>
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

  // Render del componente principal
  return (
    <ScreenContainer style={styles.container}>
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

      {/* FILAS DE EQUIPOS */}
      <View style={styles.rows_container}>
        {table?.rows?.map((item, index) => (
          <View key={`${item.entity.object.id}_${index}`}>
            <RenderItemTable item={item} columns={table.columns} />
          </View>
        ))}
      </View>

      {/* REFERENCIAS DE CLASIFICACIÓN */}
      <View style={styles.destinations_wrapper}>
        {table?.destinations && (
          <>
            {table.destinations?.map((destination, index) => {
              return (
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

                  <Text style={styles.destination_text}>
                    {destination?.name}
                  </Text>
                </View>
              );
            })}
          </>
        )}
      </View>
    </ScreenContainer>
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
});
