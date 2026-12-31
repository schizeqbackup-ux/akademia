import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, RotateCcw, Upload, X } from 'lucide-react';
import { PlayerProfile } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from './GameButton';

interface Props {
  profile: PlayerProfile;
  onUpdateProfile: (next: PlayerProfile) => void;
  onReset: () => void;
  onClose: () => void;
}

export const ParentModal: React.FC<Props> = ({
  profile,
  onUpdateProfile,
  onReset,
  onClose,
}) => {
  const t = UI_TEXT[profile.locale];
  const [unlocked, setUnlocked] = useState(false);
  const [answer, setAnswer] = useState('');
  const [notice, setNotice] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (answer.trim() === '13') {
      setUnlocked(true);
    } else {
      setAnswer('');
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kocia-akademia-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setNotice(t.backupSaved);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlayerProfile;
        if (parsed && typeof parsed.version === 'number') {
          onUpdateProfile(parsed);
          setNotice(t.backupLoaded);
        }
      } catch {
        // Invalid JSON
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-sm bg-plum-900 border-2 border-purple-500/40 rounded-3xl p-5 shadow-2xl"
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">{t.parentTitle}</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl bg-plum-800 text-purple-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!unlocked ? (
          <form onSubmit={handleGateSubmit} className="space-y-3">
            <p className="text-sm text-purple-200">{t.parentGate}</p>
            <div className="text-2xl font-bold text-center text-candy-pink py-2 bg-plum-950 rounded-2xl">
              6 + 7 = ?
            </div>
            <input
              type="number"
              inputMode="numeric"
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              placeholder="..."
              className="w-full px-4 py-3 rounded-2xl bg-plum-950 border border-white/15 text-center text-xl font-bold text-white outline-none focus:border-candy-pink"
            />
            <GameButton type="submit" variant="purple" className="w-full py-3">
              OK
            </GameButton>
          </form>
        ) : (
          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 bg-plum-950 p-3.5 rounded-2xl cursor-pointer">
              <span className="text-sm text-purple-100">{t.diacriticsLabel}</span>
              <input
                type="checkbox"
                checked={profile.ignoreDiacritics}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    ignoreDiacritics: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-candy-pink"
              />
            </label>

            <GameButton variant="purple" onClick={handleExport} className="w-full py-2.5 text-sm">
              <Download className="w-4 h-4" />
              {t.exportBackup}
            </GameButton>

            <GameButton
              variant="dark"
              onClick={() => fileRef.current?.click()}
              className="w-full py-2.5 text-sm"
            >
              <Upload className="w-4 h-4" />
              {t.importBackup}
            </GameButton>
            <input
              ref={fileRef}
              type="file"
              accept="application/json"
              onChange={handleImport}
              className="hidden"
            />

            <GameButton
              variant="dark"
              onClick={() => {
                onReset();
                onClose();
              }}
              className="w-full py-2.5 text-sm text-rose-300"
            >
              <RotateCcw className="w-4 h-4" />
              {t.resetProgress}
            </GameButton>

            {notice && (
              <p className="text-center text-xs font-bold text-candy-mint">{notice}</p>
            )}
          </div>
        )}
      </motion.div>
    </div>
  );
};
