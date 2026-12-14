import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Copy, KeyRound, Lock, Pencil, Plus, Search, Trash2, Trophy, X } from 'lucide-react';
import type { MatchMap, MatchMode, PlayerRecord, TournamentMatch } from '../types';
import {
  MATCH_MAPS,
  MATCH_MODES,
  formatINR,
  formatLiveClock,
  formatMatchTime,
  generateMatchCode,
  getRelativeMatchTiming,
  getRoomRevealStatus,
  toLocalDateTimeInput,
} from '../data/seed';

interface MatchesViewProps {
  matches: TournamentMatch[];
  players: PlayerRecord[];
  editingId: number | null;
  confirmKey: string;
  onArmConfirm: (key: string) => void;
  onSaveMatch: (
    payload: {
      code: string;
      title: string;
      mode: MatchMode;
      map: MatchMap;
      time: string;
      prize: number;
      fee: number;
      slots: number;
    },
    editId: number | null
  ) => boolean;
  onStartEdit: (id: number) => void;
  onCancelEdit: () => void;
  onDeleteMatch: (id: number) => void;
  onSaveRoom: (id: number, room: string, pass: string) => boolean;
  onDeclareResult: (id: number, winnerPlayerId: number) => boolean;
  onNotify: (msg: string) => void;
}

type MatchFilter = 'all' | 'upcoming' | 'done';

export function MatchesView({
  matches,
  players,
  editingId,
  confirmKey,
  onArmConfirm,
  onSaveMatch,
  onStartEdit,
  onCancelEdit,
  onDeleteMatch,
  onSaveRoom,
  onDeclareResult,
  onNotify,
}: MatchesViewProps) {
  const [filter, setFilter] = useState<MatchFilter>('all');
  const [search, setSearch] = useState('');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Match create / edit form state
  const [code, setCode] = useState(() =>
    generateMatchCode(matches.map((m) => m.code))
  );
  const [title, setTitle] = useState('');
  const [mode, setMode] = useState<MatchMode>('Squad');
  const [map, setMap] = useState<MatchMap>('Bermuda');
  const [time, setTime] = useState(() => toLocalDateTimeInput(Date.now() + 60 * 60 * 1000));
  const [prize, setPrize] = useState('');
  const [fee, setFee] = useState('0');
  const [slots, setSlots] = useState('48');

  // Local controlled inputs per match card for room/pass and winner
  const [roomInputs, setRoomInputs] = useState<Record<number, { room: string; pass: string }>>({});
  const [winnerInputs, setWinnerInputs] = useState<Record<number, string>>({});

  useEffect(() => {
    if (editingId !== null) {
      const m = matches.find((item) => item.id === editingId);
      if (m) {
        setCode(m.code);
        setTitle(m.title);
        setMode(m.mode);
        setMap(m.map);
        setTime(m.time);
        setPrize(String(m.prize));
        setFee(String(m.fee));
        setSlots(String(m.slots));
      }
    } else {
      setCode(generateMatchCode(matches.map((m) => m.code)));
      setTitle('');
      setMode('Squad');
      setMap('Bermuda');
      setTime(toLocalDateTimeInput(Date.now() + 60 * 60 * 1000));
      setPrize('');
      setFee('0');
      setSlots('48');
    }
  }, [editingId, matches]);

  const getRoomValues = (m: TournamentMatch) =>
    roomInputs[m.id] ?? { room: m.room, pass: m.pass };

  const setRoomField = (m: TournamentMatch, field: 'room' | 'pass', value: string) => {
    const current = getRoomValues(m);
    setRoomInputs((prev) => ({
      ...prev,
      [m.id]: { ...current, [field]: value },
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = onSaveMatch(
      {
        code: code.trim(),
        title: title.trim(),
        mode,
        map,
        time: time.trim(),
        prize: Number(prize),
        fee: Number(fee),
        slots: Number(slots),
      },
      editingId
    );
    if (ok && editingId === null) {
      setCode(generateMatchCode([...matches.map((m) => m.code), code.trim()]));
      setTitle('');
      setTime(toLocalDateTimeInput(Date.now() + 60 * 60 * 1000));
      setPrize('');
      setFee('0');
      setSlots('48');
    }
  };

  const handleCopyCode = async (matchCode: string) => {
    try {
      await navigator.clipboard.writeText(matchCode);
      onNotify(`Match code ${matchCode} copy ho gaya.`);
    } catch {
      onNotify('Copy karne me error aaya.');
    }
  };

  const activePlayers = players.filter((p) => !p.banned);

  const filteredMatches = matches.filter((m) => {
    if (filter === 'upcoming' && m.done) return false;
    if (filter === 'done' && !m.done) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        m.code.toLowerCase().includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.mode.toLowerCase().includes(q) ||
        m.map.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <section className="bg-[#131926] border border-[#222B3F] rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-semibold text-white">
              {editingId !== null ? 'Match badlein' : 'Naya match banayein'}
            </h2>
            <p className="text-xs text-[#8B95AD] mt-0.5">
              Tournament details bharein — Entry fee free rakhne ke liye 0 likhein
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#8B95AD] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#FFC53D]" aria-hidden="true" />
              <span>Abhi: {formatLiveClock(now)}</span>
            </span>
            {editingId !== null ? (
              <button
                type="button"
                onClick={onCancelEdit}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B95AD] hover:text-white border border-[#222B3F] rounded-lg px-3 py-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cancel</span>
              </button>
            ) : null}
          </div>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                Match Code (3 digit · Auto)
              </span>
              <div className="relative">
                <input
                  type="text"
                  readOnly
                  aria-readonly="true"
                  value={code}
                  className="w-full bg-[#0D1320] border border-[#222B3F] rounded-lg pl-3.5 pr-9 py-2 text-sm font-mono font-semibold text-[#FFC53D] cursor-not-allowed focus:outline-none"
                />
                <Lock
                  className="w-3.5 h-3.5 text-[#8B95AD] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                Match ka naam
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Sunday Mega Squad"
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">Mode</span>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as MatchMode)}
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              >
                {MATCH_MODES.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">Map</span>
              <select
                value={map}
                onChange={(e) => setMap(e.target.value as MatchMap)}
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              >
                {MATCH_MAPS.map((mp) => (
                  <option key={mp} value={mp}>
                    {mp}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                Date aur time (Real Time)
              </span>
              <input
                type="datetime-local"
                min={editingId === null ? toLocalDateTimeInput(now) : undefined}
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                Prize (₹)
              </span>
              <input
                type="number"
                min={0}
                value={prize}
                onChange={(e) => setPrize(e.target.value)}
                placeholder="2000"
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono tabular-nums text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
                Entry fee (₹, free ke liye 0)
              </span>
              <input
                type="number"
                min={0}
                value={fee}
                onChange={(e) => setFee(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono tabular-nums text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">Slots</span>
              <input
                type="number"
                min={1}
                value={slots}
                onChange={(e) => setSlots(e.target.value)}
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2 text-sm font-mono tabular-nums text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C]"
              />
            </label>
          </div>

          <div className="flex items-center gap-3 pt-1">
            <button
              type="submit"
              className="inline-flex items-center gap-2 bg-[#FF3B5C] hover:bg-[#E63250] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>{editingId !== null ? 'Save karein' : 'Match banayein'}</span>
            </button>
            {editingId !== null ? (
              <button
                type="button"
                onClick={onCancelEdit}
                className="text-sm font-medium text-[#8B95AD] hover:text-white border border-[#222B3F] px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Cancel
              </button>
            ) : null}
          </div>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex items-center gap-1 p-1 bg-[#131926] border border-[#222B3F] rounded-lg self-start">
            {(
              [
                ['all', `All (${matches.length})`],
                ['upcoming', `Upcoming (${matches.filter((m) => !m.done).length})`],
                ['done', `Completed (${matches.filter((m) => m.done).length})`],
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

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-[#8B95AD] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Code (#200), naam ya map search karein..."
              className="w-full bg-[#131926] border border-[#222B3F] rounded-lg pl-9 pr-3.5 py-2 text-xs text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
            />
          </div>
        </div>

        {filteredMatches.length === 0 ? (
          <div className="bg-[#131926] border border-[#222B3F] rounded-xl p-10 text-center">
            <p className="text-sm text-[#8B95AD]">Koi match nahi mila.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredMatches.map((m) => {
              const roomVal = getRoomValues(m);
              const delKey = `del-${m.id}`;
              const resKey = `result-${m.id}`;
              const hasRoom = Boolean(m.room && m.pass);
              const timing = getRelativeMatchTiming(m.time, now);
              const reveal = getRoomRevealStatus(m.time, hasRoom, now);

              return (
                <article
                  key={m.id}
                  className="bg-[#131926] border border-[#222B3F] rounded-xl p-5 space-y-4"
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-3 flex-wrap">
                        <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-[#FFC53D]">
                          <span>{m.code}</span>
                          <button
                            type="button"
                            onClick={() => handleCopyCode(m.code)}
                            title="Match code copy karein"
                            aria-label={`${m.code} copy karein`}
                            className="text-[#8B95AD] hover:text-white transition-colors cursor-pointer p-0.5 rounded"
                          >
                            <Copy className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </span>
                        <h3 className="text-base font-bold text-white">{m.title}</h3>
                        {m.done ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#34D399]">
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Completed</span>
                          </span>
                        ) : hasRoom ? (
                          <span
                            className={`inline-flex items-center gap-1 text-xs font-semibold ${
                              reveal.isRevealWindow ? 'text-[#34D399]' : 'text-[#FFC53D]'
                            }`}
                          >
                            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {reveal.isRevealWindow ? 'Room Revealed' : 'Room Scheduled'}
                            </span>
                          </span>
                        ) : (
                          <span
                            className={`text-xs font-semibold ${
                              reveal.isRevealWindow ? 'text-[#FF3B5C]' : 'text-[#F59E0B]'
                            }`}
                          >
                            {reveal.isRevealWindow ? 'Room Urgent' : 'Room Pending'}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#8B95AD] tabular-nums">
                        <span>
                          {m.mode} · {m.map} · {formatMatchTime(m.time)}
                        </span>
                        {!m.done ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span
                              className={`inline-flex items-center gap-1 font-mono font-semibold ${
                                timing.isLive ? 'text-[#FF3B5C]' : 'text-[#34D399]'
                              }`}
                            >
                              <Clock className="w-3 h-3" aria-hidden="true" />
                              <span>{timing.label}</span>
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex items-center gap-6 shrink-0 tabular-nums">
                      <div>
                        <div className="text-[11px] text-[#8B95AD]">Prize</div>
                        <div className="font-mono text-sm font-bold text-[#FFC53D]">
                          {formatINR(m.prize)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8B95AD]">Entry</div>
                        <div className="font-mono text-sm font-semibold text-white">
                          {m.fee === 0 ? 'Free' : formatINR(m.fee)}
                        </div>
                      </div>
                      <div>
                        <div className="text-[11px] text-[#8B95AD]">Slots</div>
                        <div className="font-mono text-sm font-semibold text-white">
                          {m.joined}/{m.slots}
                        </div>
                      </div>
                    </div>
                  </div>

                  {m.done ? (
                    <div className="pt-3 border-t border-[#222B3F] flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#34D399]">
                        <Trophy className="w-4 h-4 text-[#FFC53D]" aria-hidden="true" />
                        <span>Result: {m.winner} jeeta</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          if (confirmKey !== delKey) {
                            onArmConfirm(delKey);
                          } else {
                            onDeleteMatch(m.id);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                          confirmKey === delKey
                            ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                            : 'border-[#222B3F] text-[#8B95AD] hover:text-white hover:border-[#3A4663]'
                        }`}
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          {confirmKey === delKey ? 'Pakka? Dobara dabayein' : 'Match hatayein'}
                        </span>
                      </button>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-[#222B3F] space-y-4">
                      <div
                        className={`text-xs font-mono tabular-nums ${
                          reveal.tone === 'emerald'
                            ? 'text-[#34D399]'
                            : reveal.tone === 'gold'
                              ? 'text-[#FFC53D]'
                              : reveal.tone === 'red'
                                ? 'text-[#FF3B5C] font-semibold'
                                : 'text-[#8B95AD]'
                        }`}
                      >
                        {reveal.statusText}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-3 items-end">
                        <label className="block">
                          <span className="block text-xs font-medium text-[#8B95AD] mb-1">
                            Room ID
                          </span>
                          <input
                            type="text"
                            value={roomVal.room}
                            onChange={(e) => setRoomField(m, 'room', e.target.value)}
                            placeholder="Room ID likhein"
                            className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3 py-2 text-sm font-mono text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC53D]"
                          />
                        </label>

                        <label className="block">
                          <span className="block text-xs font-medium text-[#8B95AD] mb-1">
                            Password
                          </span>
                          <input
                            type="text"
                            value={roomVal.pass}
                            onChange={(e) => setRoomField(m, 'pass', e.target.value)}
                            placeholder="Password likhein"
                            className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3 py-2 text-sm font-mono text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC53D]"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => onSaveRoom(m.id, roomVal.room.trim(), roomVal.pass.trim())}
                          className="bg-[#FFC53D] hover:bg-[#F5B828] text-[#1A1300] text-sm font-bold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Room bhejein
                        </button>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={`Winner for ${m.title}`}
                            value={winnerInputs[m.id] ?? ''}
                            onChange={(e) =>
                              setWinnerInputs((prev) => ({ ...prev, [m.id]: e.target.value }))
                            }
                            className="bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
                          >
                            <option value="">Winner chunein</option>
                            {activePlayers.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.ign} (UID {p.uid})
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            onClick={() => {
                              const selectedPid = Number(winnerInputs[m.id]);
                              if (!selectedPid) {
                                onDeclareResult(m.id, 0);
                                return;
                              }
                              if (confirmKey !== resKey) {
                                onArmConfirm(resKey);
                              } else {
                                onDeclareResult(m.id, selectedPid);
                              }
                            }}
                            className="bg-[#FF3B5C] hover:bg-[#E63250] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {confirmKey === resKey ? 'Pakka? Dobara dabayein' : 'Result dein'}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onStartEdit(m.id);
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-[#222B3F] text-[#EEF2FF] hover:bg-[#1B2336] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              if (confirmKey !== delKey) {
                                onArmConfirm(delKey);
                              } else {
                                onDeleteMatch(m.id);
                              }
                            }}
                            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                              confirmKey === delKey
                                ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                                : 'border-[#222B3F] text-[#8B95AD] hover:text-white hover:border-[#3A4663]'
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {confirmKey === delKey ? 'Pakka? Dobara dabayein' : 'Match hatayein'}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
