import { BadgeDollarSign } from 'lucide-react';

export type AiVideoAdSlotKey =
  | 'video_tool_top_ad'
  | 'video_pre_generation_ad'
  | 'video_progress_ad'
  | 'video_desktop_side_ad'
  | 'video_result_area_ad'
  | 'video_related_tools_ad'
  | 'video_footer_ad';

type AiVideoAdSlotProps = {
  position: AiVideoAdSlotKey;
  enabled: boolean;
  show: boolean;
  html?: string;
  darkMode?: boolean;
  compact?: boolean;
};

const labels: Record<AiVideoAdSlotKey, 'Advertisement' | 'Sponsored'> = {
  video_tool_top_ad: 'Advertisement',
  video_pre_generation_ad: 'Advertisement',
  video_progress_ad: 'Sponsored',
  video_desktop_side_ad: 'Advertisement',
  video_result_area_ad: 'Advertisement',
  video_related_tools_ad: 'Sponsored',
  video_footer_ad: 'Advertisement',
};

const descriptions: Record<AiVideoAdSlotKey, string> = {
  video_tool_top_ad: 'Top video tool ad slot.',
  video_pre_generation_ad: 'Pre-generation ad slot.',
  video_progress_ad: 'Progress ad slot shown while the video job is processing.',
  video_desktop_side_ad: 'Desktop side ad slot separated from video controls.',
  video_result_area_ad: 'Result area ad slot separated from preview and download controls.',
  video_related_tools_ad: 'Related tools ad slot.',
  video_footer_ad: 'Footer ad slot.',
};

export default function AiVideoAdSlot({ position, enabled, show, html, darkMode = false, compact = false }: AiVideoAdSlotProps) {
  if (!enabled || !show) return null;

  return (
    <div
      className={`my-4 rounded-2xl border p-3 ${
        darkMode ? 'border-amber-300/20 bg-amber-300/10 text-amber-100' : 'border-amber-200 bg-amber-50 text-amber-900'
      }`}
      data-ai-video-ad-slot={position}
    >
      <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase">
        <BadgeDollarSign className="h-4 w-4" />
        {labels[position]}
      </div>
      <div
        className={`rounded-xl border border-dashed p-4 text-center text-sm ${
          compact ? 'min-h-[72px]' : 'min-h-[104px]'
        } ${darkMode ? 'border-amber-300/20 bg-slate-950/30 text-amber-100/80' : 'border-amber-300 bg-white/70 text-amber-800'}`}
      >
        {html?.trim() ? (
          <div dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <div className="flex h-full min-h-[52px] items-center justify-center">
            {descriptions[position]} Advertisement could not load. Your video generation will continue normally.
          </div>
        )}
      </div>
    </div>
  );
}
