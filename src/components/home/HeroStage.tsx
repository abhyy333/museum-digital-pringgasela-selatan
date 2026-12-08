import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

/**
 * HeroStage — Balanced Editorial Museum Entrance
 * Strict containment (`overflow-hidden`) prevents hero photography from escaping
 * into adjacent text or subsequent sections across desktop, tablet, and mobile viewports.
 */
export const HeroStage: React.FC = () => {
  const { locale, t } = useLanguage();

  return (
    <section
      aria-label={t('Panggung Utama Museum Digital Pringgasela Selatan', 'South Pringgasela Digital Museum Hero Stage')}
      className="hero-stage archival-paper-canvas relative overflow-hidden border-b border-[#D9CCB9]"
    >
      {/* Subtle Restrained Woven Edge Borders on Wide Desktop Only */}
      <div
        className="hidden xl:block absolute left-0 top-0 bottom-0 w-4 z-[1] pointer-events-none select-none overflow-hidden opacity-45"
        aria-hidden="true"
      >
        <img
          src="/assets/textile-ornament-left.webp"
          alt=""
          width={670}
          height={2752}
          className="w-full h-full object-cover object-right"
        />
      </div>
      <div
        className="hidden xl:block absolute right-0 top-0 bottom-0 w-5 z-[1] pointer-events-none select-none overflow-hidden opacity-55"
        aria-hidden="true"
      >
        <img
          src="/assets/textile-ornament-right.webp"
          alt=""
          width={670}
          height={2752}
          className="w-full h-full object-cover object-left"
        />
      </div>

      {/* Main Contained Grid */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-6 sm:px-10 xl:px-14 py-10 sm:py-12 lg:py-14 xl:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-center">
          {/* LEFT COLUMN: Editorial Headline, Narrative & Primary/Secondary CTAs */}
          <div className="lg:col-span-5 space-y-5 hero-editorial-enter min-w-0">
            <div className="flex items-center gap-3.5 max-w-[340px]">
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#984323] font-semibold whitespace-nowrap">
                {t('ARSIP BUDAYA PRINGGASELA', 'PRINGGASELA CULTURAL ARCHIVE')}
              </span>
              <span className="h-px flex-1 bg-[#B88972]/60" aria-hidden="true" />
            </div>

            <h1 className="font-serif text-[32px] sm:text-[40px] lg:text-[44px] xl:text-[50px] font-bold text-[#25221F] leading-[1.08] tracking-[-0.02em]">
              {locale === 'en' ? (
                <>
                  Weaving, Tradition,<br className="hidden sm:inline" /> and Community Heritage
                </>
              ) : (
                <>
                  Tenun, Tradisi,<br className="hidden sm:inline" /> dan Kehidupan Masyarakat
                </>
              )}
            </h1>

            <p className="text-[14.5px] sm:text-[15.5px] text-[#4C463E] leading-[1.65] max-w-[460px]">
              {t(
                'Ruang pameran kuratorial dan arsip digital untuk melestarikan, mendokumentasikan, serta memperkenalkan warisan tenun gedogan dan budaya Desa Pringgasela Selatan.',
                'A digital exhibition space and archive preserving, documenting, and sharing the backstrap weaving heritage and living culture of South Pringgasela.'
              )}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                to="/motifs"
                className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-5 sm:px-6 py-3 rounded-[3px] bg-[#984323] hover:bg-[#71321D] text-[#FAF6EE] font-medium text-sm transition-colors shadow-xs"
              >
                <span>{t('Jelajahi Museum', 'Explore the Museum')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
              <Link
                to="/cultures"
                className="inline-flex items-center justify-center gap-2.5 min-h-[44px] px-5 py-3 rounded-[3px] border border-[#C9B69C] bg-[#FAF6EE]/90 hover:bg-[#E9DFD0] text-[#25221F] font-medium text-sm transition-colors"
              >
                <BookOpen className="w-4 h-4 text-[#984323]" aria-hidden="true" />
                <span>{t('Baca Cerita', 'Read Stories')}</span>
              </Link>
            </div>
          </div>

          {/* RIGHT COLUMN: Contained Museum Exhibition Frame + Controlled Secondary Detail */}
          <div className="lg:col-span-7 hero-visual-enter min-w-0">
            <div className="bg-[#FAF6EE] border border-[#D9CCB9] p-2.5 sm:p-3.5 rounded-[2px] shadow-sm">
              {/* Primary Controlled Exhibition Plate (Strictly Overflow-Hidden) */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#E9DFD0]">
                <img
                  src="/assets/archive-scene.webp"
                  alt={t(
                    'Latar rumah adat Sasak dan lingkungan perdesaan Pringgasela Selatan',
                    'Traditional Sasak woven-bamboo architecture and village surroundings'
                  )}
                  width={2560}
                  height={1554}
                  fetchPriority="high"
                  className="w-full h-full object-cover object-center"
                />
                <img
                  src="/assets/weaver-cutout.webp"
                  alt={t(
                    'Pengrajin tenun menggunakan alat tenun gedogan tradisional Pringgasela Selatan',
                    'Traditional artisan weaving on a wooden backstrap gedogan loom in South Pringgasela'
                  )}
                  width={2190}
                  height={1250}
                  fetchPriority="high"
                  className="absolute inset-0 w-full h-full object-contain object-bottom pointer-events-none select-none"
                />
              </div>

              {/* Integrated Documentation Strip + Secondary Textile Detail Inside Frame */}
              <div className="mt-2.5 sm:mt-3 pt-2.5 sm:pt-3 border-t border-[#E5DCCB] grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                <div className="sm:col-span-8 space-y-0.5 min-w-0">
                  <span className="block text-[10.5px] uppercase tracking-[0.16em] text-[#984323] font-semibold">
                    {t('PAMERAN KURATORIAL · TENUN GEDOGAN', 'CURATORIAL EXHIBITION · GEDOGAN WEAVING')}
                  </span>
                  <p className="text-xs text-[#554E45] leading-relaxed">
                    {t(
                      'Ilustrasi editorial alat tenun gedogan dan ragam struktur benang tradisional Sasak sebagai pintu masuk arsip museum.',
                      'Editorial exhibition framing of the traditional Sasak backstrap gedogan loom and woven textile detail.'
                    )}
                  </p>
                </div>

                <div className="sm:col-span-4 flex sm:justify-end">
                  <div className="w-full sm:w-36 aspect-[3/2] overflow-hidden border border-[#D9CCB9] bg-[#E9DFD0] shrink-0">
                    <img
                      src="/assets/collection-motif-tenun.webp"
                      alt={t(
                        'Aksen detail struktur benang tenun indigo dan terakota',
                        'Close-up detail of indigo and terracotta woven thread structure'
                      )}
                      width={1800}
                      height={1200}
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
