import { useEffect, useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import type { BattleZoneData, TabId } from '../types';
import {
  formatINR,
  formatMatchTime,
  getRelativeMatchTiming,
  getRoomRevealStatus,
} from '../data/seed';

interface DashboardViewProps {
  data: BattleZoneData;
  onNavigate: (tab: TabId) => void;
}

export function DashboardView({ data, onNavigate }: DashboardViewProps) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const upcomingMatches = data.matches.filter((m) => !m.done);
  const pendingWithdrawals = data.pay.filter((p) => p.st === 'Pending');

  const needsRoomMatches = upcomingMatches.filter((m) => !m.room || !m.pass);

  const playerNameById = (pid: number) =>
    data.players.find((p) => p.id === pid)?.ign ?? `Player #${pid}`;

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <div className="bg-[#131926] border border-[#222B3F] rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#222B3F]">
            <div>
              <h2 className="text-base font-semibold text-white">Room Details Pending</h2>
              <p className="text-xs text-[#8B95AD] mt-0.5">
                Upcoming matches jisme Room ID aur Password set karna baaki hai
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('Matches')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B5C] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Matches kholein</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-[#222B3F]/70 mt-2">
            {needsRoomMatches.length === 0 ? (
              <div className="py-8 flex items-center gap-2.5 text-sm text-[#34D399]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Sabhi active matches ke Room ID &amp; Password set hain.</span>
              </div>
            ) : (
              needsRoomMatches.map((m) => {
                const timing = getRelativeMatchTiming(m.time, now);
                const reveal = getRoomRevealStatus(m.time, false, now);
                return (
                  <div
                    key={m.id}
                    className="py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-mono text-xs font-semibold text-[#FFC53D] shrink-0">
                          {m.code}
                        </span>
                        <span className="text-sm font-semibold text-white truncate">
                          {m.title}
                        </span>
                      </div>
                      <div className="text-xs text-[#8B95AD] mt-0.5 tabular-nums">
                        {m.mode} · {m.map} · {formatMatchTime(m.time)}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mt-1 font-mono tabular-nums">
                        <span
                          className={`inline-flex items-center gap-1 ${
                            timing.isLive ? 'text-[#FF3B5C]' : 'text-[#34D399]'
                          }`}
                        >
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{timing.label}</span>
                        </span>
                        <span className="text-[#55607A]" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className={
                            reveal.isRevealWindow ? 'text-[#FF3B5C] font-semibold' : 'text-[#FFC53D]'
                          }
                        >
                          {reveal.isRevealWindow
                            ? 'Reveal time ho gaya'
                            : `Reveal ${reveal.revealTimeLabel}`}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-mono text-sm font-semibold text-[#FFC53D] tabular-nums">
                        {formatINR(m.prize)}
                      </div>
                      <div className="text-xs text-[#8B95AD] tabular-nums">
                        {m.joined}/{m.slots} joined
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="bg-[#131926] border border-[#222B3F] rounded-xl p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#222B3F]">
            <div>
              <h2 className="text-base font-semibold text-white">Pending UPI Withdrawals</h2>
              <p className="text-xs text-[#8B95AD] mt-0.5">
                UTR number verify karke payout approve karein
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('Withdrawals')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B5C] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Payouts dekhein</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 divide-y divide-[#222B3F]/70 mt-2">
            {pendingWithdrawals.length === 0 ? (
              <div className="py-8 flex items-center gap-2.5 text-sm text-[#34D399]">
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Koi pending withdrawal request nahi hai.</span>
              </div>
            ) : (
              pendingWithdrawals.map((w) => (
                <div
                  key={w.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-white truncate">
                      {playerNameById(w.pid)}
                    </div>
                    <div className="text-xs font-mono text-[#8B95AD] mt-0.5 truncate">
                      {w.upi}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-sm font-bold text-[#FFC53D] tabular-nums">
                      {formatINR(w.amt)}
                    </div>
                    <div className="inline-flex items-center gap-1 text-xs text-[#F59E0B]">
                      <AlertCircle className="w-3 h-3" aria-hidden="true" />
                      <span>Pending</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
