import Image from "next/image";
import logo from "@/assets/images/logo-avengers-doomsday.webp";
import { ScrollLink } from "@/components/ui/scroll-link";
import { TitleText } from "@/components/ui/title-text";
import { FINALE_LINK, NAV_ITEMS, RELEASE_LABEL } from "@/lib/site";

export function Footer() {
  return (
    <footer className="relative border-t border-mist/10 bg-ink">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 sm:px-6 lg:grid-cols-12 lg:px-10 lg:py-20">
        <div className="lg:col-span-5">
          <Image
            src={logo}
            alt="Avengers: Doomsday"
            sizes="(min-width: 640px) 260px, 220px"
            className="h-auto w-55 drop-shadow-[0_0_18px_rgba(0,168,107,0.25)] sm:w-65"
          />
          <p className="mt-6 max-w-sm text-base leading-relaxed text-mist/80">
            A fan-made tribute to the next Avengers film. In cinemas {RELEASE_LABEL}.
          </p>
        </div>

        <nav aria-label="Footer" className="lg:col-span-3">
          <ul className="space-y-3">
            {[...NAV_ITEMS, FINALE_LINK].map((item) => (
              <li key={item.id}>
                <ScrollLink
                  href={`#${item.id}`}
                  className="text-base text-mist/80 transition-colors hover:text-jade-bright"
                >
                  {item.label}
                </ScrollLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="lg:col-span-4">
          <p className="text-sm leading-relaxed text-gunmetal">
            This is an unofficial fan project. It is not affiliated with, sponsored or endorsed by
            Marvel Studios or The Walt Disney Company. All characters, names, logos and imagery
            belong to their respective owners and creators.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-gunmetal">
            3D model:{" "}
            <a
              href="https://sketchfab.com/3d-models/victor-von-doom-ad36ba22e3744acdaf4d724b58408a6a"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-mist/20 underline-offset-4 transition-colors hover:text-jade"
            >
              “Victor von Doom”
            </a>{" "}
            by Little Cammie, licensed{" "}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-mist/20 underline-offset-4 transition-colors hover:text-jade"
            >
              CC BY 4.0
            </a>
            ; textures resized and compressed for the web.
          </p>
        </div>
      </div>

      {/* Signature */}
      <div className="border-t border-mist/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-6 sm:flex-row sm:px-6 lg:px-10">
          <p className="flex items-baseline gap-3 text-sm text-gunmetal">
            Created by
            <span className="pr-[0.15em] font-display text-2xl font-bold uppercase leading-none sm:text-[1.7rem]">
              <TitleText compact className="[--tt-tracking:0.12em]">
                Ahmad Raza
              </TitleText>
            </span>
          </p>
          <p className="text-sm text-gunmetal">© 2026 fan project</p>
        </div>
      </div>
    </footer>
  );
}
