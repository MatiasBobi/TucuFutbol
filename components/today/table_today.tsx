import { League } from '@/types/todayMatches';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MatchTodayInfo } from './match_today_info';

export const LeagueTableToday = React.memo(function LeagueTableToday(props: {
  league: League;
}) {
  const { league } = props;

  return (
    <View style={styles.container_today}>
      {/* Encabezado de la liga */}
      <Link
        href={{ pathname: '/league/[league]', params: { league: league.id } }}
        asChild
      >
        <Pressable style={styles.title}>
          <View style={styles.leagueIconContainer}>
            <Image
              source={{
                uri: `https://api.promiedos.com.ar/images/league/${league.id}/2`,
              }}
              style={styles.leagueImage}
              resizeMode="contain"
            />
          </View>

          <Text style={styles.titleText} numberOfLines={1}>
            {league.name}
          </Text>

          <MaterialCommunityIcons
            name="chevron-right"
            size={23}
            color="#A9C9F5"
          />
        </Pressable>
      </Link>

      {/* Partidos de la liga */}
      <View style={styles.matches_container}>
        {league.games.map((match) => {
          return <MatchTodayInfo teams={match} key={match.id} />;
        })}
      </View>

      {/* Botón para ver la liga completa */}
      <Link
        href={{ pathname: '/league/[league]', params: { league: league.id } }}
        asChild
      >
        <Pressable style={styles.view_more_info}>
          <MaterialCommunityIcons
            name="format-list-bulleted"
            size={21}
            color="#C5DEFF"
          />

          <Text style={styles.view_more_info_text}>Ver liga completa</Text>

          <MaterialCommunityIcons
            name="chevron-right"
            size={21}
            color="#A9C9F5"
          />
        </Pressable>
      </Link>
    </View>
  );
});

const styles = StyleSheet.create({
  container_today: {
    width: '100%',
    backgroundColor: '#0B1423',
    paddingBottom: 24,
  },

  // Encabezado de liga
  title: {
    minHeight: 86,
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: '#172B45',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 13,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#29466B',
  },

  leagueIconContainer: {
    width: 49,
    height: 49,
    padding: 5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#223D60',
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#426A9B',
    shadowColor: '#4A9EFF',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },

  leagueImage: {
    width: '100%',
    height: '100%',
  },

  titleText: {
    flex: 1,
    fontSize: 21,
    fontWeight: '800',
    color: '#F1F6FF',
    textAlign: 'left',
    letterSpacing: 0.3,
  },

  // Contenedor de partidos
  matches_container: {
    width: '100%',
    paddingHorizontal: 13,
    paddingTop: 14,
    paddingBottom: 4,
    alignItems: 'center',
  },

  // Botón ver liga completa
  view_more_info: {
    minHeight: 50,
    marginHorizontal: 13,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    backgroundColor: '#192F4B',
    borderWidth: 1,
    borderColor: '#34577F',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },

  view_more_info_text: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: '#E5EEFC',
    textAlign: 'center',
  },
});
