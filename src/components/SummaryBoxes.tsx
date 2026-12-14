import type { BattleZoneData, TabId } from '../types';
import { formatINR } from '../data/seed';

interface SummaryBoxesProps {
  data: BattleZoneData;
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
}

export function SummaryBoxes({ data, activeTab, onNavigate }: SummaryBoxesProps) {
  const upcomingCount = data.matches.filter((m) => !m.done).length;
  const completedCount = data.matches.length - upcomingCount;
  const activePlayersCount = data.players.filter((p) => !p.banned).length;
  const bannedPlayersCount = data.players.length - activePlayersCount;
  const pendingWithdrawals = data.pay.filter((p) => p.st === 'Pending');
  const paidCount = data.pay.filter((p) => p.st === 'Paid').length;
  const pendingTotalAmount = pendingWithdrawals.reduce((sum, x) => sum + x.amt, 0);

  const boxes: {
    id: string;
    label: string;
    value: string;
    sub: string;
    accent: string;
    targetTab: TabId;
  }[] = [
    {
      id: 'matches',
      label: 'Aane wale matches',
      value: String(upcomingCount),
      sub: `${completedCount} completed`,
      accent: 'text-[#FFC53D]',
      targetTab: 'Matches',
    },
    {
      id: 'players',
      label: 'Players',
      value: String(data.players.length),
      sub: `${activePlayersCount} active · ${bannedPlayersCount} banned`,
      accent: 'text-white',
      targetTab: 'Players',
    },
    {
      id: 'pending-withdrawals',
      label: 'Pending withdrawal',
      value: String(pendingWithdrawals.length),
      sub: `${paidCount} paid so far`,
      accent: pendingWithdrawals.length > 0 ? 'text-[#FF3B5C]' : 'text-[#34D399]',
      targetTab: 'Withdrawals',
    },
    {
      id: 'payout-amount',
      label: 'Dene wali rakam',
      value: formatINR(pendingTotalAmount),
      sub: 'Pending UPI payouts',
      accent: 'text-[#FFC53D]',
      targetTab: 'Withdrawals',
    },
  ];

  return (
    <section
      aria-label="Key metrics"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6"
    >
      {boxes.map((box) => {
        const isCurrent = activeTab === box.targetTab;
        return (
          <button
            key={box.id}
            type="button"
            onClick={() => onNavigate(box.targetTab)}
            className={`text-left bg-[#131926] border rounded-xl p-5 flex flex-col justify-between gap-3 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] ${
              isCurrent
                ? 'border-[#FF3B5C]/60'
                : 'border-[#222B3F] hover:border-[#34405B]'
            }`}
          >
            <span className="text-xs font-medium text-[#8B95AD]">{box.label}</span>
            <div className={`font-mono font-bold text-3xl tabular-nums ${box.accent}`}>
              {box.value}
            </div>
            <span className="text-xs text-[#8B95AD] tabular-nums">{box.sub}</span>
          </button>
        );
      })}
    </section>
  );
}
