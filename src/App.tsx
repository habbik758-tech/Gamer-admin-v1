import { useCallback, useEffect, useRef, useState } from 'react';
import {
  LayoutDashboard,
  Lock,
  Settings,
  Swords,
  Users,
  Wallet,
} from 'lucide-react';
import type {
  BattleZoneData,
  MatchMap,
  MatchMode,
  TabId,
} from './types';
import {
  createSeedData,
  generateMatchCode,
  getRoomRevealStatus,
  isValidMatchCode,
  loadBattleZoneData,
  normalizeMatchCode,
  saveBattleZoneData,
} from './data/seed';
import { PinGate } from './components/PinGate';
import { DashboardView } from './components/DashboardView';
import { MatchesView } from './components/MatchesView';
import { PlayersView } from './components/PlayersView';
import { WithdrawalsView } from './components/WithdrawalsView';
import { SettingsView } from './components/SettingsView';
import { SummaryBoxes } from './components/SummaryBoxes';

const NAV_ITEMS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'Dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'Matches', label: 'Matches', icon: Swords },
  { id: 'Players', label: 'Players', icon: Users },
  { id: 'Withdrawals', label: 'Withdrawals', icon: Wallet },
  { id: 'Settings', label: 'Settings', icon: Settings },
];

export default function App() {
  const [data, setData] = useState<BattleZoneData>(() => loadBattleZoneData());
  const [loggedIn, setLoggedIn] = useState(false);
  const [tab, setTab] = useState<TabId>('Dashboard');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [confirmKey, setConfirmKey] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const confirmTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastMsg(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMsg(null);
    }, 3000);
  }, []);

  const armConfirm = useCallback((key: string) => {
    setConfirmKey(key);
    if (confirmTimerRef.current !== null) {
      window.clearTimeout(confirmTimerRef.current);
    }
    confirmTimerRef.current = window.setTimeout(() => {
      setConfirmKey('');
    }, 4500);
  }, []);

  const commitData = useCallback((updater: (prev: BattleZoneData) => BattleZoneData) => {
    setData((prev) => {
      const next = updater(prev);
      saveBattleZoneData(next);
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (confirmTimerRef.current !== null) window.clearTimeout(confirmTimerRef.current);
    };
  }, []);

  const handleNavigate = (nextTab: TabId) => {
    setTab(nextTab);
    setConfirmKey('');
    if (nextTab !== 'Matches') {
      setEditingId(null);
    }
  };

  const handleUnlock = (pin: string): boolean => {
    if (pin !== '1234') return false;
    setLoggedIn(true);
    return true;
  };

  const handleSaveMatch = (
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
  ): boolean => {
    if (
      !payload.title ||
      !payload.time ||
      Number.isNaN(new Date(payload.time).getTime()) ||
      Number.isNaN(payload.prize) ||
      payload.prize < 0 ||
      Number.isNaN(payload.fee) ||
      payload.fee < 0 ||
      Number.isNaN(payload.slots) ||
      payload.slots <= 0
    ) {
      showToast('Naam, time, prize aur slots sahi bharein.');
      return false;
    }

    if (editId === null && new Date(payload.time).getTime() < Date.now() - 60_000) {
      showToast('Past date/time nahi rakh sakte. Aane wala real time chunein.');
      return false;
    }

    if (editId !== null) {
      const existing = data.matches.find((m) => m.id === editId);
      if (existing && payload.slots < existing.joined) {
        showToast('Slots joined players se kam nahi ho sakte.');
        return false;
      }
      const lockedCode = existing?.code ?? generateMatchCode(data.matches.map((m) => m.code));
      commitData((prev) => ({
        ...prev,
        matches: prev.matches.map((m) =>
          m.id === editId ? { ...m, ...payload, code: lockedCode } : m
        ),
      }));
      setEditingId(null);
      showToast(`Match (${lockedCode}) save ho gaya.`);
      return true;
    }

    const usedCodes = data.matches.map((m) => m.code);
    const candidate = normalizeMatchCode(payload.code);
    const finalCode =
      isValidMatchCode(candidate) && !usedCodes.includes(candidate)
        ? candidate
        : generateMatchCode(usedCodes);

    commitData((prev) => ({
      ...prev,
      matches: [
        {
          id: Date.now(),
          ...payload,
          code: finalCode,
          joined: 0,
          room: '',
          pass: '',
          winner: '',
          done: false,
        },
        ...prev.matches,
      ],
    }));
    showToast(`Naya match (${finalCode}) ban gaya.`);
    return true;
  };

  const handleDeleteMatch = (id: number) => {
    setConfirmKey('');
    commitData((prev) => ({
      ...prev,
      matches: prev.matches.filter((m) => m.id !== id),
    }));
    if (editingId === id) {
      setEditingId(null);
    }
    showToast('Match hata diya.');
  };

  const handleSaveRoom = (id: number, room: string, pass: string): boolean => {
    if (!room || !pass) {
      showToast('Room ID aur Password dono likhein.');
      return false;
    }
    const target = data.matches.find((m) => m.id === id);
    commitData((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => (m.id === id ? { ...m, room, pass } : m)),
    }));
    const reveal = target
      ? getRoomRevealStatus(target.time, true, Date.now())
      : null;
    if (reveal?.isRevealWindow) {
      showToast('Room details save ho gaye — User panel me abhi reveal ho gaye.');
    } else {
      showToast(
        `Room details save ho gaye — User panel me match se 10 min pehle (${
          reveal?.revealTimeLabel ?? ''
        }) reveal honge.`
      );
    }
    return true;
  };

  const handleDeclareResult = (id: number, winnerPlayerId: number): boolean => {
    const winner = data.players.find((p) => p.id === winnerPlayerId);
    const match = data.matches.find((m) => m.id === id);
    if (!winner || !match) {
      showToast('Pehle winner chunein.');
      return false;
    }
    setConfirmKey('');
    commitData((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === winner.id ? { ...p, wins: p.wins + match.prize } : p
      ),
      matches: prev.matches.map((m) =>
        m.id === id ? { ...m, winner: winner.ign, done: true } : m
      ),
    }));
    showToast(`₹${match.prize} ${winner.ign} ke winnings me jud gaye.`);
    return true;
  };

  const handleToggleBan = (id: number) => {
    setConfirmKey('');
    const target = data.players.find((p) => p.id === id);
    commitData((prev) => ({
      ...prev,
      players: prev.players.map((p) =>
        p.id === id ? { ...p, banned: !p.banned } : p
      ),
    }));
    if (target) {
      showToast(
        target.banned
          ? `${target.ign} ko unban kar diya.`
          : `${target.ign} ko ban kar diya.`
      );
    }
  };

  const handleAddPlayer = (ign: string, uid: string): boolean => {
    if (!ign || !/^\d{6,14}$/.test(uid)) {
      showToast('Sahi IGN aur 6-14 digit ka Free Fire UID likhein.');
      return false;
    }
    if (data.players.some((p) => p.uid === uid)) {
      showToast('Ye UID pehle se registered hai.');
      return false;
    }
    commitData((prev) => ({
      ...prev,
      players: [
        { id: Date.now(), ign, uid, wins: 0, banned: false },
        ...prev.players,
      ],
    }));
    showToast(`${ign} roster me jud gaya.`);
    return true;
  };

  const handleMarkPaid = (id: number, utr: string): boolean => {
    if (!/^\d{12}$/.test(utr)) {
      showToast('12 digit ka UTR number likhein.');
      return false;
    }
    setConfirmKey('');
    commitData((prev) => ({
      ...prev,
      pay: prev.pay.map((x) => (x.id === id ? { ...x, st: 'Paid', ref: utr } : x)),
    }));
    showToast('Withdrawal Paid mark ho gaya.');
    return true;
  };

  const handleRejectWithdrawal = (id: number) => {
    setConfirmKey('');
    const record = data.pay.find((x) => x.id === id);
    if (!record) return;
    commitData((prev) => ({
      ...prev,
      pay: prev.pay.map((x) => (x.id === id ? { ...x, st: 'Rejected' } : x)),
      players: prev.players.map((p) =>
        p.id === record.pid ? { ...p, wins: p.wins + record.amt } : p
      ),
    }));
    showToast('Rakam player ko wapas jud gayi.');
  };

  const handleSaveSettings = (wa: string, rules: string): boolean => {
    if (!/^91\d{10}$/.test(wa)) {
      showToast('Number 91 ke saath 12 digit ka likhein.');
      return false;
    }
    commitData((prev) => ({ ...prev, wa, rules }));
    showToast('Settings save ho gayi.');
    return true;
  };

  const handleResetDemo = () => {
    setConfirmKey('');
    setEditingId(null);
    const fresh = createSeedData();
    saveBattleZoneData(fresh);
    setData(fresh);
    showToast('Demo data reset ho gaya.');
  };

  if (!loggedIn) {
    return <PinGate onUnlock={handleUnlock} />;
  }

  const pendingCount = data.pay.filter((p) => p.st === 'Pending').length;

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#EEF2FF] flex flex-col lg:flex-row">
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 border-r border-[#222B3F] bg-[#0D121D]">
        <div className="h-16 px-6 flex items-center border-b border-[#222B3F]">
          <span className="font-display italic font-extrabold text-2xl tracking-wide text-white whitespace-nowrap">
            BATTLE<span className="text-[#FF3B5C]">ZONE</span>
          </span>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 p-4 space-y-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#FF3B5C] text-white'
                    : 'text-[#8B95AD] hover:text-white hover:bg-[#131926]'
                }`}
              >
                <span className="inline-flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{label}</span>
                </span>
                {id === 'Withdrawals' && pendingCount > 0 ? (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      active ? 'text-white/90' : 'text-[#FFC53D]'
                    }`}
                  >
                    {pendingCount}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#222B3F] text-xs text-[#8B95AD] leading-relaxed">
          Demo data hai. LocalStorage me save hota hai — user app se abhi juda nahi hai.
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="border-b border-[#222B3F] bg-[#0A0E17]">
          <div className="h-14 lg:h-16 px-4 sm:px-8 flex items-center justify-between gap-8">
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="lg:hidden font-display italic font-extrabold text-xl tracking-wide text-white whitespace-nowrap shrink-0">
                BATTLE<span className="text-[#FF3B5C]">ZONE</span>
              </span>
              <span className="lg:hidden text-[#55607A]" aria-hidden="true">
                /
              </span>
              <span className="hidden lg:inline text-[#8B95AD] whitespace-nowrap">
                BattleZone
              </span>
              <span className="hidden lg:inline text-[#55607A]" aria-hidden="true">
                /
              </span>
              <h1 className="font-semibold text-white truncate">{tab}</h1>
            </div>

            <button
              type="button"
              onClick={() => setLoggedIn(false)}
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#EEF2FF] hover:text-white border border-[#222B3F] hover:border-[#3A4663] bg-[#131926] px-3.5 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Lock className="w-3.5 h-3.5 text-[#8B95AD]" aria-hidden="true" />
              <span>Lock Admin</span>
            </button>
          </div>

          <nav
            aria-label="Mobile navigation"
            className="lg:hidden flex items-center gap-1 px-4 pb-2.5 overflow-x-auto"
          >
            {NAV_ITEMS.map(({ id, label }) => {
              const active = tab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleNavigate(id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#FF3B5C] text-white'
                      : 'text-[#8B95AD] hover:text-white'
                  }`}
                >
                  {label}
                  {id === 'Withdrawals' && pendingCount > 0
                    ? ` (${pendingCount})`
                    : ''}
                </button>
              );
            })}
          </nav>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <SummaryBoxes data={data} activeTab={tab} onNavigate={handleNavigate} />

          {tab === 'Dashboard' ? (
            <DashboardView data={data} onNavigate={handleNavigate} />
          ) : null}

          {tab === 'Matches' ? (
            <MatchesView
              matches={data.matches}
              players={data.players}
              editingId={editingId}
              confirmKey={confirmKey}
              onArmConfirm={armConfirm}
              onSaveMatch={handleSaveMatch}
              onStartEdit={(id) => setEditingId(id)}
              onCancelEdit={() => setEditingId(null)}
              onDeleteMatch={handleDeleteMatch}
              onSaveRoom={handleSaveRoom}
              onDeclareResult={handleDeclareResult}
              onNotify={showToast}
            />
          ) : null}

          {tab === 'Players' ? (
            <PlayersView
              players={data.players}
              confirmKey={confirmKey}
              onArmConfirm={armConfirm}
              onToggleBan={handleToggleBan}
              onAddPlayer={handleAddPlayer}
              onNotify={showToast}
            />
          ) : null}

          {tab === 'Withdrawals' ? (
            <WithdrawalsView
              withdrawals={data.pay}
              players={data.players}
              confirmKey={confirmKey}
              onArmConfirm={armConfirm}
              onMarkPaid={handleMarkPaid}
              onReject={handleRejectWithdrawal}
              onNotify={showToast}
            />
          ) : null}

          {tab === 'Settings' ? (
            <SettingsView
              whatsapp={data.wa}
              rules={data.rules}
              confirmKey={confirmKey}
              onArmConfirm={armConfirm}
              onSaveSettings={handleSaveSettings}
              onResetDemo={handleResetDemo}
            />
          ) : null}
        </main>
      </div>

      {toastMsg ? (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 left-5 sm:left-auto sm:max-w-sm bg-[#1A2234] border border-[#34405B] text-[#EEF2FF] text-sm font-medium px-4 py-3 rounded-xl shadow-lg z-50"
        >
          {toastMsg}
        </div>
      ) : null}
    </div>
  );
}
