import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * HeroStage — Contained Layered Editorial Museum Hero
 * Preserves the multi-layer archival frame, weaver cutout, and extending foreground textile
 * inside a dedicated `.hero-visual-stage` wrapper so decorative layers never collide with
 * left-column copy/CTAs or overflow into the Featured Collections section below.
 */
export const HeroStage: React.FC = () => {
  const { locale, t } = useLanguage();

  return (
    <section
      aria-label={t('Panggung Utama Museum Digital Pringgasela Selatan', 'South Pringgasela Digital Museum Hero Stage')}
      className="hero-stage archival-paper-canvas relative isolate overflow-hidden border-b border-[#DDD2BE]"
    >
      {/* Background: Global Paper Canvas Texture Plane */}
      <div className="absolute inset-0 z-0 pointer-events-none select-none" aria-hidden="true">
        <img
          src="/assets/paper-canvas.webp"
          alt=""
          width={2048}
          height={2048}
          className="w-full h-full object-cover opacity-55 mix-blend-multiply"
        />
      </div>

      {/* Subtle Side Textile Borders (wide desktop only, isolated behind content) */}
      <div
        className="hidden xl:block absolute left-0 top-0 bottom-0 z-[1] pointer-events-none select-none overflow-hidden"
        style={{ width: 'var(--ornament-left-width)' }}
        aria-hidden="true"
      >
        <img
          src="/assets/textile-ornament-left.webp"
          alt=""
          width={670}
          height={2752}
          className="w-full h-full object-cover object-right opacity-50"
        />
      </div>

      <div
        className="hidden xl:block absolute right-0 top-0 bottom-0 z-[1] pointer-events-none select-none overflow-hidden"
        style={{ width: 'var(--ornament-right-width)' }}
        aria-hidden="true"
      >
        <img
          src="/assets/textile-ornament-right.webp"
          alt=""
          width={670}
          height={2752}
          className="w-full h-full object-cover object-left opacity-80"
        />
      </div>

      {/* Main Responsive Split Container */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-5 sm:px-10 xl:px-16 py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 xl:gap-8 items-center">
          {/* LEFT: Editorial Heading, Introduction, and Primary/Secondary CTAs */}
          <div className="lg:col-span-5 relative z-20 space-y-4 sm:space-y-5 max-w-xl lg:max-w-none">
            <div className="flex items-center gap-3 max-w-[320px]">
              <span className="text-[10.5px] sm:text-[11px] uppercase tracking-[0.2em] text-[#9A4428] font-semibold whitespace-nowrap">
                {t('ARSIP BUDAYA PRINGGASELA', 'PRINGGASELA CULTURAL ARCHIVE')}
              </span>
              <span className="h-px flex-1 bg-[#B88972]/60" aria-hidden="true" />
            </div>

            <h1 className="font-serif text-[32px] sm:text-[40px] lg:text-[42px] xl:text-[48px] font-bold text-[#23211E] leading-[1.08] tracking-[-0.02em]">
              {locale === 'en' ? (
                <>
                  Weaving, Tradition,<br className="hidden lg:inline" />{' '}
                  and Community<br className="hidden lg:inline" />{' '}
                  Heritage
                </>
              ) : (
                <>
                  Tenun, Tradisi,<br className="hidden lg:inline" />{' '}
                  dan Kehidupan<br className="hidden lg:inline" />{' '}
                  Masyarakat
                </>
              )}
            </h1>

            <p className="text-[14.5px] sm:text-[15px] xl:text-[15.5px] text-[#4C463E] leading-[1.6] max-w-[440px]">
              {t(
                'Ruang digital untuk melestarikan, mendokumentasikan, dan mengenalkan kekayaan tenun dan budaya Pringgasela Selatan.',
                'A digital museum space preserving, documenting, and sharing the weaving heritage and cultural life of South Pringgasela.'
              )}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/motifs"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 sm:px-6 py-3 rounded-md bg-[#9A4428] hover:bg-[#7E351D] text-[#FAF6EE] font-medium text-sm transition-colors shadow-xs"
              >
                <span>{t('Jelajahi Koleksi', 'Explore Collection')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/cultures"
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-3 rounded-md border border-[#C6B7A0] bg-[#F7F1E6]/85 hover:bg-[#EDE3D2] text-[#35302B] font-medium text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#7D4934]" aria-hidden="true" />
                <span>{t('Baca Cerita', 'Read Stories')}</span>
              </Link>
            </div>
          </div>

          {/* RIGHT: Dedicated Contained Hero Visual Wrapper */}
          <div className="lg:col-span-7 relative z-10 w-full">
            <div className="hero-visual-stage mx-auto lg:ml-auto lg:mr-0 max-w-[780px] overflow-hidden">
              {/* Frame Ambient Shadow */}
              <div
                className="absolute pointer-events-none z-[1]"
                aria-hidden="true"
                style={{
                  left: 'calc(var(--frame-left) + 0.6cqw)',
                  top: 'calc(var(--frame-top) + 1cqw)',
                  width: 'var(--frame-width)',
                  aspectRatio: '2720 / 1700',
                  background:
                    'radial-gradient(ellipse at 52% 52%, rgba(45, 34, 22, 0.22) 0%, rgba(45, 34, 22, 0.08) 65%, transparent 82%)',
                  filter: 'blur(10px)',
                  opacity: 'var(--shadow-intensity)',
                }}
              />

              {/* Secondary Archival Photograph + Paper Frame */}
              <div
                className="absolute z-[2] pointer-events-none select-none"
                style={{
                  left: 'var(--frame-left)',
                  top: 'var(--frame-top)',
                  width: 'var(--frame-width)',
                  aspectRatio: '2720 / 1700',
                }}
              >
                <img
                  src="/assets/archive-scene.webp"
                  alt={t(
                    'Foto arsip dokumenter rumah adat Sasak beranyaman bambu dengan latar pepohonan desa',
                    'Documentary archival photograph of a traditional woven-bamboo Sasak house and village trees'
                  )}
                  width={2560}
                  height={1554}
                  fetchPriority="high"
                  className="absolute left-[2.94%] top-[4.29%] w-[94.12%] h-[91.41%] object-cover z-[1]"
                />
                <img
                  src="/assets/archive-frame.webp"
                  alt=""
                  width={2720}
                  height={1700}
                  fetchPriority="high"
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-fill z-[2]"
                />
              </div>

              {/* Weaver Ambient & Mat Contact Shadows */}
              <div
                className="absolute pointer-events-none z-[3]"
                aria-hidden="true"
                style={{
                  left: 'calc(var(--weaver-left) + 22cqw)',
                  top: 'calc(var(--weaver-top) + 5cqw)',
                  width: '40cqw',
                  height: '32cqw',
                  background:
                    'radial-gradient(ellipse at 48% 55%, rgba(34, 25, 16, 0.26) 0%, rgba(34, 25, 16, 0.07) 58%, transparent 78%)',
                  filter: 'blur(12px)',
                  opacity: 'var(--shadow-intensity)',
                }}
              />

              {/* Main Weaver + Backstrap Loom Cutout */}
              <div
                className="absolute z-[4] pointer-events-none select-none"
                style={{
                  left: 'var(--weaver-left)',
                  top: 'var(--weaver-top)',
                  width: 'var(--weaver-width)',
                }}
              >
                <img
                  src="/assets/weaver-cutout.webp"
                  alt={t(
                    'Perempuan pengrajin tenun Pringgasela Selatan sedang menenun kain indigo menggunakan alat tenun gedogan tradisional',
                    'Elder weaver from South Pringgasela operating a traditional wooden gedogan backstrap loom'
                  )}
                  width={2190}
                  height={1250}
                  fetchPriority="high"
                  className="w-full h-auto block"
                />
              </div>

              {/* Foreground Woven Fabric Contact Shadow */}
              <div
                className="absolute pointer-events-none z-[5]"
                aria-hidden="true"
                style={{
                  left: 'calc(var(--fabric-left) + 2cqw)',
                  top: 'calc(var(--fabric-top) + 14.5cqw)',
                  width: 'calc(var(--fabric-width) * 0.92)',
                  height: '11cqw',
                  background:
                    'linear-gradient(166deg, transparent 14%, rgba(32, 24, 15, 0.22) 54%, rgba(32, 24, 15, 0.06) 82%, transparent 100%)',
                  filter: 'blur(8px)',
                  transform: 'rotate(-8deg)',
                  opacity: 'var(--shadow-intensity)',
                }}
              />

              {/* Controlled Foreground Textile Extending Within Visual Wrapper */}
              <div
                className="absolute z-[6] pointer-events-none select-none"
                style={{
                  left: 'var(--fabric-left)',
                  top: 'var(--fabric-top)',
                  width: 'var(--fabric-width)',
                }}
              >
                <img
                  src="/assets/fabric-foreground.webp"
                  alt={t(
                    'Kain tenun indigo bermotif geometris krem dan garis terakota yang terbentang keluar dari bingkai arsip',
                    'Handwoven deep indigo textile with cream geometric motifs and terracotta stripes extending across the canvas foreground'
                  )}
                  width={2130}
                  height={910}
                  fetchPriority="high"
                  className="w-full h-auto block"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
