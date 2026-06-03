import { PlayCircle } from 'lucide-react';
import '../styles/homeIntroVideo.css';

const sampleIntroVideoUrl = 'https://www.youtube.com/watch?v=jNQXAC9IVRw';

function getYouTubeVideoId(input?: string) {
  if (!input) return '';
  const value = input.trim();
  if (!value) return '';

  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, '');

    if (host === 'youtu.be') {
      return url.pathname.split('/').filter(Boolean)[0] || '';
    }

    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'm.youtube.com') {
      const watchId = url.searchParams.get('v');
      if (watchId) return watchId;

      const parts = url.pathname.split('/').filter(Boolean);
      const embedIndex = parts.findIndex(part => part === 'embed' || part === 'shorts' || part === 'live');
      if (embedIndex >= 0 && parts[embedIndex + 1]) return parts[embedIndex + 1];
    }
  } catch {
    return '';
  }

  return '';
}

interface HomeIntroVideoProps {
  darkMode: boolean;
}

export default function HomeIntroVideo({ darkMode }: HomeIntroVideoProps) {
  const introVideoUrl = ((import.meta as any).env?.VITE_HOME_INTRO_YOUTUBE_URL as string | undefined) || sampleIntroVideoUrl;
  const videoId = getYouTubeVideoId(introVideoUrl);

  if (!videoId) return null;

  const title = ((import.meta as any).env?.VITE_HOME_INTRO_VIDEO_TITLE as string | undefined) || 'Website introduction video';
  const embedUrl = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?rel=0&modestbranding=1&playsinline=1`;

  return (
    <section className={`home-intro-video-section relative overflow-hidden py-6 ${darkMode ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="mx-auto max-w-7xl px-4">
        <div className={`home-intro-video-card relative grid gap-5 overflow-hidden rounded-2xl border p-4 shadow-2xl lg:grid-cols-[0.92fr_1.35fr] ${
          darkMode ? 'border-cyan-400/20 bg-slate-950/80 text-white shadow-cyan-950/20' : 'border-slate-200 bg-white text-slate-950 shadow-slate-200/70'
        }`}>
          <span className="home-intro-corner home-intro-corner--tl" aria-hidden="true" />
          <span className="home-intro-corner home-intro-corner--tr" aria-hidden="true" />
          <span className="home-intro-corner home-intro-corner--bl" aria-hidden="true" />
          <span className="home-intro-corner home-intro-corner--br" aria-hidden="true" />
          <div className="flex flex-col justify-center">
            <div className="inline-flex w-fit items-center gap-2 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-black uppercase tracking-[0.14em] text-cyan-400">
              <PlayCircle className="h-3.5 w-3.5" />
              Intro video
            </div>
            <h1 className="mt-4 text-2xl font-black leading-tight sm:text-3xl lg:text-4xl">
              Watch what this tools hub can do
            </h1>
            <p className={`mt-3 max-w-xl text-sm leading-6 ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              A quick walkthrough of the website, important tools, smart assistant, and useful workflows.
            </p>
          </div>

          <div className={`home-intro-video-frame relative overflow-hidden rounded-xl border ${darkMode ? 'border-white/10 bg-black' : 'border-slate-200 bg-slate-950'}`}>
            <span className="home-intro-video-frame__scan" aria-hidden="true" />
            <div className="aspect-video w-full">
              <iframe
                className="h-full w-full"
                src={embedUrl}
                title={title}
                loading="lazy"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
