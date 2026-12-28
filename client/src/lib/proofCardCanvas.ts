import type { OverviewStats } from '@proof/shared';

export function renderProofCardPng(stats: OverviewStats): string {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context unavailable');
  }

  // Background
  ctx.fillStyle = '#16243A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Header
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 36px sans-serif';
  ctx.fillText('Proof — Monthly Ledger', 48, 72);

  ctx.fillStyle = '#9AA7BA';
  ctx.font = '20px sans-serif';
  const monthLabel = stats.today.slice(0, 7);
  ctx.fillText(`Month: ${monthLabel} · Generated ${stats.today}`, 48, 108);

  // Summary Metrics
  const pct = stats.windows['30'].percentage;
  const completionStr = pct === null ? 'no data yet' : `${pct}%`;

  const metrics = [
    { label: 'TOTAL DAYS DONE', value: String(stats.totalDoneAllTime) },
    { label: 'BEST STREAK', value: `${stats.bestOverallStreak}d` },
    { label: '30-DAY COMPLETION', value: completionStr },
  ];

  metrics.forEach((m, idx) => {
    const x = 48 + idx * 290;
    ctx.fillStyle = '#1E2F4A';
    ctx.fillRect(x, 140, 260, 110);
    ctx.fillStyle = '#9AA7BA';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText(m.label, x + 20, 174);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(m.value, x + 20, 224);
  });

  // Month Grid (last 30 days)
  const last30 = stats.heatmap.slice(-30);
  ctx.fillStyle = '#9AA7BA';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText('LAST 30 DAYS', 48, 300);

  last30.forEach((day, idx) => {
    const col = idx % 10;
    const row = Math.floor(idx / 10);
    const x = 48 + col * 86;
    const y = 324 + row * 56;
    if (day.intensity === null || day.activeCount === 0) {
      ctx.fillStyle = '#24354F';
    } else if (day.intensity === 0) {
      ctx.fillStyle = '#B4461F';
    } else if (day.intensity < 1) {
      ctx.fillStyle = '#2BA882';
    } else {
      ctx.fillStyle = '#13795B';
    }
    ctx.fillRect(x, y, 72, 42);
  });

  return canvas.toDataURL('image/png');
}
