import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { useGetTeams } from '@/hooks/getImagesTeam/useGetTeams';
import { BracketStage, TableGroup } from '@/types/league_full_info';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { TeamLink } from './team/team_link';

export const LeagueTeams = ({
  teams,
  typeInfo,
}: {
  teams: TableGroup[] | BracketStage[];
  typeInfo: 'table' | 'brackets';
}) => {
  /* Interfaz para los equipos */
  interface teams_types {
    id: string;
    name: string;
    short_name: string;
    url_name: string | undefined;
  }

  /* Extraer los equipos */
  let allTeams: teams_types[] = useGetTeams(
    teams as TableGroup[],
    teams as BracketStage[],
    typeInfo,
  );

  /* Render de los equipos */
  const renderItem = ({ item }: { item: teams_types }) => (
    <Pressable
      style={({ pressed }) => [styles.team_info, pressed && styles.pressed]}
    >
      <TeamLink id={item.id} team_name={item.short_name} />
    </Pressable>
  );

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <FlatList
          contentContainerStyle={styles.teamsContainer}
          columnWrapperStyle={styles.teamRow}
          data={allTeams}
          keyExtractor={(item) => item.id}
          numColumns={3}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    paddingHorizontal: 5,
    paddingTop: 12,
  },

  teamsContainer: {
    paddingBottom: 20,
  },

  teamRow: {
    justifyContent: 'space-between',
    alignItems: 'stretch',
    marginBottom: 13,
  },

  team_info: {
    width: '31.5%',
    minWidth: 0,
    borderRadius: 17,
    overflow: 'hidden',
  },

  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.97 }],
  },
});

export default LeagueTeams;
