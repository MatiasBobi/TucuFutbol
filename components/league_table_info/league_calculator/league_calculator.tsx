import { ScreenContainer } from '@/components/ui/ScreenContainer';
import { GameFilter, LeagueTable } from '@/types/league_full_info';
import LeagueTableCalculator from './league_table_calculator';

const LeagueCalculator = ({
  promediosTabla,
  fixtureCompletoKeys,
}: {
  promediosTabla: LeagueTable | null;
  fixtureCompletoKeys: GameFilter[];
}) => {
  return (
    <ScreenContainer>
      <LeagueTableCalculator
        table={promediosTabla}
        table_name="Calculadora de promedios"
        fixtureCompletoKeys={fixtureCompletoKeys}
      />
    </ScreenContainer>
  );
};

export default LeagueCalculator;
