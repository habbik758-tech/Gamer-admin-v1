import React, { useEffect, useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';

interface SettingsViewProps {
  whatsapp: string;
  rules: string;
  confirmKey: string;
  onArmConfirm: (key: string) => void;
  onSaveSettings: (wa: string, rules: string) => boolean;
  onResetDemo: () => void;
}

export function SettingsView({
  whatsapp,
  rules,
  confirmKey,
  onArmConfirm,
  onSaveSettings,
  onResetDemo,
}: SettingsViewProps) {
  const [waInput, setWaInput] = useState(whatsapp);
  const [rulesInput, setRulesInput] = useState(rules);

  useEffect(() => {
    setWaInput(whatsapp);
    setRulesInput(rules);
  }, [whatsapp, rules]);

  const resetKey = 'reset-demo';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings(waInput.trim(), rulesInput);
  };

  return (
    <div className="max-w-2xl space-y-6">
      <form
        onSubmit={handleSubmit}
        className="bg-[#131926] border border-[#222B3F] rounded-xl p-6 space-y-5"
      >
        <div>
          <h2 className="text-base font-semibold text-white">Support &amp; Rules</h2>
          <p className="text-xs text-[#8B95AD] mt-0.5">
            Ye settings browser ke localStorage me save hoti hain (bina Firebase ke).
          </p>
        </div>

        <label className="block">
          <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
            WhatsApp support number (91 ke saath 12 digit)
          </span>
          <input
            type="text"
            inputMode="numeric"
            maxLength={12}
            value={waInput}
            onChange={(e) => setWaInput(e.target.value)}
            placeholder="919876543210"
            className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2.5 text-sm font-mono text-white placeholder:text-[#55607A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C]"
          />
        </label>

        <label className="block">
          <span className="block text-xs font-medium text-[#8B95AD] mb-1.5">
            Tournament Rules
          </span>
          <textarea
            rows={7}
            value={rulesInput}
            onChange={(e) => setRulesInput(e.target.value)}
            className="w-full bg-[#0A0E17] border border-[#222B3F] rounded-lg px-3.5 py-2.5 text-sm text-white leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF3B5C] resize-y"
          />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#222B3F]">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-[#FF3B5C] hover:bg-[#E63250] text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>Save karein</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (confirmKey !== resetKey) {
                onArmConfirm(resetKey);
              } else {
                onResetDemo();
              }
            }}
            className={`inline-flex items-center gap-2 text-xs font-semibold px-3.5 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              confirmKey === resetKey
                ? 'bg-[#FF3B5C] border-[#FF3B5C] text-white'
                : 'border-[#222B3F] text-[#8B95AD] hover:text-white hover:border-[#3A4663]'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {confirmKey === resetKey ? 'Pakka? Dobara dabayein' : 'Demo data reset'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
