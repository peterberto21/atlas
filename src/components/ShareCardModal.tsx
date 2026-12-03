'use client';

import React, { useState } from 'react';
import { playClick } from '@/lib/audio';
import { PixelIcon } from './PixelIcon';

interface StageSummary {
  score: number;
  maxScore: number;
  won: boolean;
}

interface ShareCardModalProps {
  dateKey: string;
  challengeNumber: number;
  totalScore: number;
  totalTimeMs: number;
  dailyRank: number | null;
  streak: number;
  stages: {
    borderlink: StageSummary | null;
    detective: StageSummary | null;
    lab: StageSummary | null;
  };
  onClose: () => void;
}

export function ShareCardModal({
  dateKey,
  challengeNumber,
  totalScore,
  totalTimeMs,
  dailyRank,
  streak,
  stages,
  onClose,
}: ShareCardModalProps) {
  const [copied, setCopied] = useState(false);

  const emojiFor = (s: StageSummary | null) => {
    if (!s || !s.won) return '🟥🟥🟥';
    if (s.score >= 850) return '🟩🟩🟩';
    if (s.score >= 550) return '🟨🟩🟩';
    return '🟨🟨🟥';
  };

  const sec = Math.round(totalTimeMs / 1000);
  const shareText = [
    `🌍 ATLAS Daily #${challengeNumber} (${dateKey})`,
    `🏆 ${totalScore}/3000 pts · ⏱ ${sec}s · 🔥 Streak ${streak}${dailyRank ? ` · #${dailyRank}` : ''}`,
    `🔗 Borderlink: ${emojiFor(stages.borderlink)} (${stages.borderlink?.score ?? 0})`,
    `🔎 Detective:  ${emojiFor(stages.detective)} (${stages.detective?.score ?? 0})`,
    `🧪 Geo Lab:    ${emojiFor(stages.lab)} (${stages.lab?.score ?? 0})`,
  ].join('\n');

  const copyText = async () => {
    playClick();
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadPng = () => {
    playClick();
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0e1116';
    ctx.fillRect(0, 0, 640, 360);
    ctx.strokeStyle = '#e6c47a';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 616, 336);

    ctx.fillStyle = '#111c2e';
    ctx.fillRect(24, 24, 592, 312);

    ctx.fillStyle = '#e6c47a';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`ATLAS DAILY #${challengeNumber}`, 44, 72);

    ctx.fillStyle = '#62b9e8';
    ctx.font = '16px monospace';
    ctx.fillText(`${dateKey}   |   STREAK: ${streak}d   |   TIME: ${sec}s`, 44, 104);

    ctx.fillStyle = '#9bd65c';
    ctx.font = 'bold 42px monospace';
    ctx.fillText(`${totalScore} / 3000 PTS`, 44, 168);

    const rows = [
      { label: 'BORDERLINK', s: stages.borderlink },
      { label: 'COUNTRY DETECTIVE', s: stages.detective },
      { label: 'THE GEOGRAPHY LAB', s: stages.lab },
    ];
    rows.forEach((r, idx) => {
      const y = 216 + idx * 36;
      ctx.fillStyle = '#d9dfe6';
      ctx.font = 'bold 16px monospace';
      ctx.fillText(r.label, 44, y);
      const val = r.s?.score ?? 0;
      ctx.fillStyle = '#0a1019';
      ctx.fillRect(280, y - 16, 220, 20);
      ctx.fillStyle = r.s?.won ? '#9bd65c' : '#ef6f61';
      ctx.fillRect(280, y - 16, Math.round((val / 1000) * 220), 20);
      ctx.fillStyle = '#e6c47a';
      ctx.fillText(`${val}`, 516, y);
    });

    const a = document.createElement('a');
    a.download = `atlas-daily-${dateKey}.png`;
    a.href = canvas.toDataURL('image/png');
    a.click();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="px-panel hot max-w-md w-full p-5 anim-pop">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <PixelIcon name="share" size={22} />
            <h3 className="h-title text-lg text-[var(--sand)]">SCHEDA RISULTATO DAILY</h3>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick();
              onClose();
            }}
            className="p-1.5 border border-[var(--line)] cursor-pointer"
          >
            <PixelIcon name="close" size={16} />
          </button>
        </div>

        <pre className="px-inset p-3 text-xs font-mono whitespace-pre-wrap text-[var(--ink)] border border-[var(--line)] mb-4">
          {shareText}
        </pre>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={copyText} className="px-btn primary flex-1">
            {copied ? 'COPIATO!' : 'COPIA TESTO'}
          </button>
          <button type="button" onClick={downloadPng} className="px-btn sky flex-1">
            SCARICA PNG
          </button>
        </div>
      </div>
    </div>
  );
}
