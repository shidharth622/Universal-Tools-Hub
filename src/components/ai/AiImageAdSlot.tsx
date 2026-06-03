import { BadgeDollarSign } from 'lucide-react';

type AiImageAdSlotProps = {
  position: 'pre_generation_ad' | 'progress_generation_ad' | 'result_area_ad';
  enabled: boolean;
  show: boolean;
  html?: string;
  darkMode?: boolean;
};

const labels: Record<AiImageAdSlotProps['position'], string> = {
  pre_generation_ad: 'Advertisement',
  progress_generation_ad: 'Sponsored',
  result_area_ad: 'Advertisement',
};

const descriptions: Record<AiImageAdSlotProps['position'], string> = {
  pre_generation_ad: 'Ad slot before image generation starts.',
  progress_generation_ad: 'Ad slot shown while generation is processing.',
  result_area_ad: 'Ad slot separated from the result preview.',
};

export default function AiImageAdSlot({ position, enabled, show, html, darkMode = false }: AiImageAdSlotProps) {
  if (!enabled || !show) return null;

  return (
    <div
      className={`my-4 rounded-2xl border p-3 ${
        darkMode ? 'border-amber-300/20 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
      }`}
      data-ai-image-ad-slot={position}
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase tracking-wide">
        <BadgeDollarSign className="h-4 w-4" />
        {labels[position]}
      </div>
      <div className={`min-h-[92px] rounded-xl border border-dashed p-4 text-center text-sm ${darkMode ? 'border-amber-300/20 bg-slate-950/30 text-amber-100/80' : 'border-amber-300 bg-white/70 text-amber-800'}`}>
        {html?.trim() ? (
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <div className="flex h-full min-h-[64px] items-center justify-center">
            {descriptions[position]} Advertisement could not load. Your image generation will continue normally.
          </div>
        )}
      </div>
    </div>
  );
}
