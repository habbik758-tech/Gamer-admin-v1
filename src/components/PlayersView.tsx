import React, { useState } from 'react';
import { Copy, Search, ShieldAlert, ShieldCheck, UserPlus } from 'lucide-react';
import type { PlayerRecord } from '../types';
import { formatINR } from '../data/seed';

interface PlayersViewProps {
  players: PlayerRecord[];
  confirmKey: string;
  onArmConfirm: (key: string) => void;
  onToggleBan: (id: number) => void;
  onAddPlayer: (ign: string, uid: string) => boolean;
  onNotify: (msg: string) => void;
}

type PlayerFilter = 'all' | 'active' | 'banned';

export function PlayersView({
  players,
  confirmKey,
  onArmConfirm,
  onToggleBan,
  onAddPlayer,
  onNotify,
}: PlayersViewProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PlayerFilter>('all');
  const [showAdd, setShowAdd] = useState(false);
  const [newIgn, setNewIgn] = useState('');
  const [newUid, setNewUid] = useState('');

  const filtered = players.filter((p) => {
    if (filter === 'active' && p.banned) return false;
    if (filter === 'banned' && !p.banned) return false;
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      return (p.ign + p.uid).toLowerCase().includes(q);
    }
    return true;
  });

  const handleCopyUid = async (uid: string) => {
    try {
      await navigator.clipboard.writeText(uid);
      onNotify(`UID ${uid} copy ho gaya.`);
    } catch {
      onNotify('Copy karne me error aaya.');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onAddPlayer(newIgn.trim(), newUid.trim());
    if (ok) {
      setNewIgn('');
      setNewUid('');
      setShowAdd(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#8B95AD] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Naam ya UID se dhoondein..."
              aria-label="Naam ya UID se dhoondein"
              className="w-full bg-[#131926] border border-[#222B3F] rounded-lg pl-9 pr-3.5 py-2 text-sm text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
            />
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-[#131926] border border-[#222B3F] rounded-lg">
            {(
              [
                ['all', `All (${players.length})`],
                ['active', `Active (${players.filter((p) => !p.banned).length})`],
                ['banned', `Banned (${players.filter((p) => p.banned).length})`],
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
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="inline-flex items-center gap-2 bg-[#131926] hover:bg-[#1B2336] border border-[#222B3F] text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4 text-[#FF3B5C]" aria-hidden="true" />
          <span>{showAdd ? 'Form band karein' : 'Naya player jodein'}</span>
        </button>
      </div>

      {showAdd ? (
        <form
          onSubmit={handleCreate}
          className="bg-[#131926] border border-[#222B3F] rounded-xl p-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-3 items-end"
        >
          <label className="block">
            <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
              In-Game Name (IGN)
            </span>
            <input
              type="text"
              value={newIgn}
              onChange={(e) => setNewIgn(e.target.value)}
              placeholder="e.g. Raistar99"
              className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
              Free Fire UID
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={newUid}
              onChange={(e) => setNewUid(e.target.value)}
              placeholder="10 digit UID"
              className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
            />
          </label>
          <button
            type="submit"
            className="bg-[#FF3B5C] hover:bg-[#E63250] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            Player jodein
          </button>
        </form>
      ) : null}

      <div className="bg-[#131926] border border-[#222B3F] rounded-xl overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#8B95AD]">
            Koi player match nahi hua.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#222B3F] text-xs font-medium text-[#8B95AD]">
                  <th className="py-3 px-5">Player IGN</th>
                  <th className="py-3 px-4">Free Fire UID</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Winnings</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#222B3F]/70 text-sm">
                {filtered.map((p) => {
                  const banKey = `ban-${p.id}`;
                  const isArmed = confirmKey === banKey;
                  return (
                    <tr
                      key={p.id}
                      className="hover:bg-[#192133]/60 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-semibold text-white whitespace-nowrap">
                        {p.ign}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#8B95AD] whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <span className="tabular-nums">{p.uid}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyUid(p.uid)}
                            title="UID copy karein"
                            aria-label={`${p.ign} UID copy karein`}
                            className="text-[#8B95AD] hover:text-white transition-colors cursor-pointer p-1 rounded"
                          >
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {p.banned ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF3B5C]">
                            <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>BANNED</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
                            <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Active</span>
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-[#FFC53D] tabular-nums whitespace-nowrap">
                        {formatINR(p.wins)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            if (!isArmed) {
                              onArmConfirm(banKey);
                            } else {
                              onToggleBan(p.id);
                            }
                          }}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                            isArmed
                              ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                              : p.banned
                                ? 'border-[#222B3F] text-[#34D399] hover:bg-[#1B2336]'
                                : 'border-[#222B3F] text-[#EEF2FF] hover:border-[#FF3B5C]/60 hover:text-[#FF3B5C]'
                          }`}
                        >
                          {isArmed
                            ? 'Pakka? Dobara dabayein'
                            : p.banned
                              ? 'Unban'
                              : 'Ban karein'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
