import { getFixtureLeague } from '@/services/league_fixture/league_fixture';
import { GameData } from '@/types/league_full_info';
import { useQuery } from '@tanstack/react-query';

const useLeagueFixture = (
  fecha_id: string,
  league_id: string,
  autoRefresh: boolean = true,
) => {
  const { data, isLoading, error, isFetching } = useQuery<GameData>({
    queryKey: ['league_fixture_id', fecha_id, league_id],
    queryFn: () => getFixtureLeague(fecha_id, league_id),
    enabled: fecha_id.trim() !== '' && league_id.trim() !== '',

    refetchInterval: autoRefresh ? 15000 : false,
    refetchIntervalInBackground: autoRefresh,
    refetchOnWindowFocus: autoRefresh,
    refetchOnMount: autoRefresh,

    staleTime: autoRefresh ? 0 : 5 * 60 * 1000,
    gcTime: 5 * 60 * 1000,
  });

  return { data, isLoading, error, isFetching };
};

export default useLeagueFixture;
