import { Footer } from "@/components/layout/footer";
import { IntroLoader } from "@/components/layout/intro-loader";
import { Navbar } from "@/components/layout/navbar";
import { ToneBackdrop } from "@/components/layout/tone-backdrop";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll";
import { Characters } from "@/components/sections/characters";
import { Finale } from "@/components/sections/finale";
import { Hero } from "@/components/sections/hero";
import { Interlude } from "@/components/sections/interlude";
import { Multiverse } from "@/components/sections/multiverse";
import { Reveal } from "@/components/sections/reveal";
import { Story } from "@/components/sections/story";
import { Visions } from "@/components/sections/visions";
import { DoomStage } from "@/components/three/doom-stage";
import { Grain } from "@/components/ui/atmosphere";

export default function Home() {
  return (
    <SmoothScrollProvider>
      <a
        href="#story"
        className="sr-only z-[110] bg-jade px-4 py-2 text-sm font-semibold text-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      {/* Without JavaScript: skip the loader and show the hero copy that would otherwise rise in */}
      <noscript>
        <style>{".intro-loader{display:none}.hero-rise{opacity:1!important;transform:none!important}"}</style>
      </noscript>
      <IntroLoader />
      <Navbar />
      <main>
        <Hero />
        <Reveal />
        <Story />
        <Interlude />
        <Characters />
        <Visions />
        <Multiverse />
        <Finale />
      </main>
      {/* Fixed WebGL layer shared by the hero, the reveal chapter and the finale. */}
      <DoomStage />
      <Footer />
      {/* Mounted after <main> so its triggers measure the pinned interlude's spacing. */}
      <ToneBackdrop />
      <Grain />
    </SmoothScrollProvider>
  );
}
