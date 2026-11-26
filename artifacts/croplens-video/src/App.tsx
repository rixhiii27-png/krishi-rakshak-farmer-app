import React from 'react';
import { PresentationVideoPlayer } from '@/components/presentation-video/PresentationVideoPlayer';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 sm:p-8 font-sans text-white">
      <div className="w-full max-w-6xl">
        <PresentationVideoPlayer autoPlay={true} />
      </div>
    </div>
  );
}
