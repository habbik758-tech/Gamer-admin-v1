import React, { useState } from 'react';
import { Lock, ArrowRight } from 'lucide-react';

interface PinGateProps {
  onUnlock: (pin: string) => boolean;
}

export function PinGate({ onUnlock }: PinGateProps) {
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pin.trim();
    if (!trimmed) {
      setError('Admin PIN darj karein.');
      return;
    }
    const ok = onUnlock(trimmed);
    if (!ok) {
      setError('PIN galat hai. Demo PIN 1234 try karein.');
      setPin('');
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0E17] text-[#EEF2FF] flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-[#131926] border border-[#222B3F] rounded-xl p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="font-display italic font-extrabold text-3xl tracking-wide text-white">
            BATTLE<span className="text-[#FF3B5C]">ZONE</span>
          </h1>
          <span className="text-xs font-medium text-[#8B95AD]">Admin Access</span>
        </div>

        <p className="text-sm text-[#8B95AD] mb-6 leading-relaxed">
          Tournament matches, Room ID, player bans aur UPI payouts manage karne ke liye Admin PIN enter karein.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-pin"
              className="block text-xs font-medium text-[#8B95AD] mb-2"
            >
              Admin PIN (demo: 1234)
            </label>
            <div className="relative">
              <Lock
                className="w-4 h-4 text-[#8B95AD] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="admin-pin"
                type="password"
                inputMode="numeric"
                autoFocus
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••"
                className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg pl-10 pr-4 py-2.5 text-sm font-mono tracking-widest text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus:border-[#FF3B5C] transition-colors"
              />
            </div>
            {error ? (
              <p className="mt-2 text-xs text-[#FF3B5C]" role="alert">
                {error}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-[#FF3B5C] hover:bg-[#E63250] text-white font-semibold text-sm py-2.5 px-4 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#131926] whitespace-nowrap"
          >
            <span>Login</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#222B3F] flex items-center justify-between text-xs text-[#8B95AD]">
          <span>LocalStorage Demo Mode</span>
          <span className="font-mono text-[#FFC53D]">PIN: 1234</span>
        </div>
      </div>
    </div>
  );
}
