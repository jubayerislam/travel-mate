import Image from 'next/image';
import { SearchBar } from './search-bar';

const layer = { fill: true, sizes: '200vw', quality: 75 };
export function Hero({ settings, destinations, departures }) {
  return (
    <section className="bg-ink text-white">
      <div className="scene relative h-[min(calc(100svh-4rem),56rem)] min-h-[40rem] overflow-hidden bg-[#4ba4f2]">
        <div className="scene-stage"><Image {...layer} src="/images/coxs-bazar.jpg" alt="A moon boat on the wet sand at Cox’s Bazar" preload /></div>
        <p className="scene-word" aria-hidden lang="bn"><span className="block sm:inline">বাংলা</span><span className="block sm:inline">দেশ</span></p>
        <div className="scene-stage"><Image {...layer} src="/images/coxs-bazar-front.webp" alt="" preload /></div>
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-ink via-ink/65 via-45% to-transparent" />
        <div className="wrap absolute inset-x-0 bottom-0 grid items-end gap-x-12 gap-y-4 pb-10 sm:pb-12 lg:grid-cols-[1.35fr_1fr]">
          <h1 className="max-w-2xl text-[2.6rem] leading-[0.98] sm:text-6xl lg:text-7xl">{settings.heroTitle}</h1>
          <p className="max-w-md text-lg text-white/90 lg:justify-self-end lg:text-xl">{settings.heroSubtitle}</p>
        </div>
      </div>
      <div className="wrap"><SearchBar destinations={destinations} departures={departures} values={{ travelers: 2 }} /></div>
    </section>
  );
}
