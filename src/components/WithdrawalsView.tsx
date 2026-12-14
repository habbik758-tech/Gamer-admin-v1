import { useState } from 'react';
import { CheckCircle2, Clock, Copy, XCircle } from 'lucide-react';
import type { PlayerRecord, WithdrawalRecord, WithdrawalStatus } from '../types';
import { formatINR } from '../data/seed';

interface WithdrawalsViewProps {
  withdrawals: WithdrawalRecord[];
  players: PlayerRecord[];
  confirmKey: string;
  onArmConfirm: (key: string) => void;
  onMarkPaid: (id: number, utr: string) => boolean;
  onReject: (id: number) => void;
  onNotify: (msg: string) => void;
}

type WithdrawalFilter = 'All' | WithdrawalStatus;

export function WithdrawalsView({
  withdrawals,
  players,
  confirmKey,
  onArmConfirm,
  onMarkPaid,
  onReject,
  onNotify,
}: WithdrawalsViewProps) {
  const [filter, setFilter] = useState<WithdrawalFilter>('All');
  const [utrInputs, setUtrInputs] = useState<Record<number, string>>({});

  const getPlayer = (pid: number) => players.find((p) => p.id === pid);

  const filtered = withdrawals.filter((w) =>
    filter === 'All' ? true : w.st === filter
  );

  const handleCopyUpi = async (upi: string) => {
    try {
      await navigator.clipboard.writeText(upi);
      onNotify(`UPI ID ${upi} copy ho gaya.`);
    } catch {
      onNotify('Copy karne me error aaya.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 bg-[#131926] border border-[#222B3F] rounded-lg">
          {(
            [
              ['All', `All (${withdrawals.length})`],
              ['Pending', `Pending (${withdrawals.filter((w) => w.st === 'Pending').length})`],
              ['Paid', `Paid (${withdrawals.filter((w) => w.st === 'Paid').length})`],
              ['Rejected', `Rejected (${withdrawals.filter((w) => w.st === 'Rejected').length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === key
                  ? 'bg-[#FF3B5C] text-white'
                  : 'text-[#8B95AD] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="text-xs text-[#8B95AD] tabular-nums">
          Pending Total:{' '}
          <span className="font-mono font-bold text-[#FFC53D]">
            {formatINR(
              withdrawals
                .filter((w) => w.st === 'Pending')
                .reduce((sum, w) => sum + w.amt, 0)
            )}
          </span>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#131926] border border-[#222B3F] rounded-xl p-10 text-center text-sm text-[#8B95AD]">
          Is category me koi withdrawal request nahi hai.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((w) => {
            const p = getPlayer(w.pid);
            const paidKey = `paid-${w.id}`;
            const rejectKey = `reject-${w.id}`;
            const utrValue = utrInputs[w.id] ?? '';

            return (
              <article
                key={w.id}
                className="bg-[#131926] border border-[#222B3F] rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="font-mono text-xl font-bold text-[#FFC53D] tabular-nums">
                        {formatINR(w.amt)}
                      </span>
                      <span className="text-sm font-semibold text-white">
                        {p?.ign ?? `Player #${w.pid}`}
                      </span>
                      {p ? (
                        <span className="text-xs font-mono text-[#8B95AD]">
                          UID {p.uid}
                        </span>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2 text-xs text-[#8B95AD]">
                      <span>UPI:</span>
                      <span className="font-mono text-[#EEF2FF]">{w.upi}</span>
                      <button
                        type="button"
                        onClick={() => handleCopyUpi(w.upi)}
                        title="UPI ID copy karein"
                        aria-label={`${w.upi} copy karein`}
                        className="text-[#8B95AD] hover:text-white transition-colors cursor-pointer p-1 rounded"
                      >
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="shrink-0">
                    {w.st === 'Paid' ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                        <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                        <span>Paid</span>
                        {w.ref ? (
                          <span className="font-mono text-[#8B95AD]">· UTR {w.ref}</span>
                        ) : null}
                      </div>
                    ) : w.st === 'Rejected' ? (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B5C]">
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Rejected (Refunded)</span>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F59E0B]">
                        <Clock className="w-4 h-4" aria-hidden="true" />
                        <span>Pending</span>
                      </div>
                    )}
                  </div>
                </div>

                {w.st === 'Pending' ? (
                  <div className="pt-4 border-t border-[#222B3F] space-y-3">
                    <label className="block">
                      <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                        Pehle apne UPI app se paise bhejein, phir 12-digit UTR number likhein
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        value={utrValue}
                        onChange={(e) =>
                          setUtrInputs((prev) => ({ ...prev, [w.id]: e.target.value }))
                        }
                        placeholder="12 digit UTR number (e.g. 432198765432)"
                        className="w-full sm:max-w-md bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC53D]"
                      />
                    </label>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          if (confirmKey !== paidKey) {
                            onArmConfirm(paidKey);
                          } else {
                            onMarkPaid(w.id, utrValue.trim());
                          }
                        }}
                        className="bg-[#FFC53D] hover:bg-[#F5B828] text-[#1A1300] text-sm font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {confirmKey === paidKey
                          ? 'Pakka? Dobara dabayein'
                          : 'Paid mark karein'}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirmKey !== rejectKey) {
                            onArmConfirm(rejectKey);
                          } else {
                            onReject(w.id);
                          }
                        }}
                        className={`text-sm font-semibold px-4 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          confirmKey === rejectKey
                            ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                            : 'border-[#222B3F] text-[#EEF2FF] hover:border-[#FF3B5C]/60 hover:text-[#FF3B5C]'
                        }`}
                      >
                        {confirmKey === rejectKey ? 'Pakka? Dobara dabayein' : 'Reject'}
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
