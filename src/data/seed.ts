import type { BattleZoneData } from '../types';

export const STORAGE_KEY = 'bz-admin-v1';

export const MATCH_MODES = ['Solo', 'Duo', 'Squad', 'Clash Squad'] as const;
export const MATCH_MAPS = ['Bermuda', 'Purgatory', 'Kalahari', 'Alpine', 'Nexterra'] as const;

export function normalizeMatchCode(raw: string): string {
  const digits = raw.trim().replace(/^#/, '').replace(/\s+/g, '');
  if (!digits) return '';
  return `#${digits}`;
}

export function isValidMatchCode(code: string): boolean {
  return /^#\d{3}$/.test(code);
}

export function generateMatchCode(existingCodes: Iterable<string> = []): string {
  const used = new Set(Array.from(existingCodes, (c) => c.trim()));
  for (let attempt = 0; attempt < 500; attempt++) {
    const num = Math.floor(100 + Math.random() * 900);
    const candidate = `#${num}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  for (let n = 100; n <= 999; n++) {
    const candidate = `#${n}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }
  return '#200';
}

export function toLocalDateTimeInput(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function createSeedData(): BattleZoneData {
  const now = Date.now();
  return {
    matches: [
      {
        id: 1,
        code: '#200',
        title: 'Friday Night Squad',
        mode: 'Squad',
        map: 'Bermuda',
        prize: 2000,
        fee: 50,
        time: toLocalDateTimeInput(now + 2 * 60 * 60 * 1000),
        slots: 48,
        joined: 36,
        room: '',
        pass: '',
        winner: '',
        done: false,
      },
      {
        id: 2,
        code: '#749',
        title: 'Solo Rush',
        mode: 'Solo',
        map: 'Purgatory',
        prize: 800,
        fee: 20,
        time: toLocalDateTimeInput(now + 24 * 60 * 60 * 1000),
        slots: 48,
        joined: 21,
        room: '',
        pass: '',
        winner: '',
        done: false,
      },
    ],
    players: [
      { id: 1, ign: 'VIPER•OP', uid: '2847561930', wins: 540, banned: false },
      { id: 2, ign: 'ShadowYT', uid: '1938475621', wins: 320, banned: false },
      { id: 3, ign: 'NoScope07', uid: '3029184756', wins: 90, banned: false },
    ],
    pay: [
      { id: 1, pid: 1, amt: 200, upi: 'viper@bank', st: 'Pending', ref: '' },
      { id: 2, pid: 2, amt: 100, upi: 'shadow@bank', st: 'Pending', ref: '' },
    ],
    wa: '910000000000',
    rules:
      '1. Hack ya mod use karne par permanent ban.\n2. Teaming mana hai.\n3. Room ID kisi ko share na karein.',
  };
}

export function loadBattleZoneData(): BattleZoneData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedData();
    const parsed = JSON.parse(raw) as Partial<BattleZoneData>;
    const fallback = createSeedData();
    const rawMatches = Array.isArray(parsed.matches) ? parsed.matches : fallback.matches;
    const usedCodes: string[] = [];
    const hydratedMatches = rawMatches.map((m) => {
      const existing = typeof m.code === 'string' ? normalizeMatchCode(m.code) : '';
      const code =
        isValidMatchCode(existing) && !usedCodes.includes(existing)
          ? existing
          : generateMatchCode(usedCodes);
      usedCodes.push(code);
      return { ...m, code };
    });

    return {
      matches: hydratedMatches,
      players: Array.isArray(parsed.players) ? parsed.players : fallback.players,
      pay: Array.isArray(parsed.pay) ? parsed.pay : fallback.pay,
      wa: typeof parsed.wa === 'string' ? parsed.wa : fallback.wa,
      rules: typeof parsed.rules === 'string' ? parsed.rules : fallback.rules,
    };
  } catch {
    return createSeedData();
  }
}

export function saveBattleZoneData(data: BattleZoneData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function formatMatchTime(isoTime: string): string {
  if (!isoTime) return 'Time not set';
  const parsed = new Date(isoTime);
  if (Number.isNaN(parsed.getTime())) {
    return isoTime.replace('T', ' ');
  }
  return parsed.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function formatLiveClock(ms: number): string {
  return new Date(ms).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

export function formatDurationShort(diffMs: number): string {
  const totalSec = Math.max(0, Math.floor(diffMs / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;

  if (days > 0) return `${days}d ${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h ${mins}m ${secs}s`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function getRelativeMatchTiming(
  isoTime: string,
  nowMs: number
): { label: string; isLive: boolean } {
  const targetMs = new Date(isoTime).getTime();
  if (!isoTime || Number.isNaN(targetMs)) {
    return { label: 'Time set nahi hai', isLive: false };
  }

  const diff = targetMs - nowMs;
  if (diff > 0) {
    return {
      label: `Shuru hone me: ${formatDurationShort(diff)}`,
      isLive: false,
    };
  }

  const elapsedSec = Math.floor(Math.abs(diff) / 1000);
  if (elapsedSec < 60) {
    return { label: 'Live · Abhi shuru hua', isLive: true };
  }
  if (elapsedSec < 3600) {
    return { label: `Live · ${Math.floor(elapsedSec / 60)}m pehle shuru`, isLive: true };
  }
  if (elapsedSec < 86400) {
    return { label: `Time ho gaya · ${Math.floor(elapsedSec / 3600)}h pehle`, isLive: true };
  }
  return { label: `Time ho gaya · ${Math.floor(elapsedSec / 86400)}d pehle`, isLive: true };
}

export const ROOM_REVEAL_LEAD_MS = 10 * 60 * 1000;

export function getRoomRevealStatus(
  isoTime: string,
  hasRoom: boolean,
  nowMs: number
): {
  isRevealWindow: boolean;
  revealTimeLabel: string;
  statusText: string;
  tone: 'emerald' | 'gold' | 'red' | 'muted';
} {
  const targetMs = new Date(isoTime).getTime();
  if (!isoTime || Number.isNaN(targetMs)) {
    return {
      isRevealWindow: false,
      revealTimeLabel: '',
      statusText: 'Match time set nahi hai',
      tone: 'muted',
    };
  }

  const revealAtMs = targetMs - ROOM_REVEAL_LEAD_MS;
  const revealTimeLabel = new Date(revealAtMs).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const isRevealWindow = nowMs >= revealAtMs;

  if (hasRoom) {
    if (isRevealWindow) {
      return {
        isRevealWindow: true,
        revealTimeLabel,
        statusText: 'User panel me Revealed (10 min window live)',
        tone: 'emerald',
      };
    }
    return {
      isRevealWindow: false,
      revealTimeLabel,
      statusText: `Saved · User panel me ${revealTimeLabel} (${formatDurationShort(
        revealAtMs - nowMs
      )} baad) reveal hoga`,
      tone: 'gold',
    };
  }

  if (isRevealWindow) {
    return {
      isRevealWindow: true,
      revealTimeLabel,
      statusText: 'Reveal time ho gaya — turant Room ID & Pass daalein',
      tone: 'red',
    };
  }

  return {
    isRevealWindow: false,
    revealTimeLabel,
    statusText: `User panel reveal: ${revealTimeLabel} (${formatDurationShort(
      revealAtMs - nowMs
    )} baad)`,
    tone: 'muted',
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}
