import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'motion/react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectCoverflow, Keyboard } from 'swiper/modules';
import type { Swiper as SwiperInstance } from 'swiper';
import 'swiper/css';
import 'swiper/css/effect-coverflow';
import type { CategoriaVotacao, ItemVotacao } from '../data/votacaoData';
import type { UITranslations } from '../i18n/translations';
import { ImageWithFallback } from './ImageWithFallback';

gsap.registerPlugin(ScrollTrigger);

interface RunwayCarouselProps {
  categoria: CategoriaVotacao;
  itemVotado?: ItemVotacao;
  agradecimentoAtivo: boolean;
  textoAvanco?: string;
  t: UITranslations;
  onVotar: (categoria: CategoriaVotacao, item: ItemVotacao) => void;
  onAmpliarItem: (categoria: CategoriaVotacao, item: ItemVotacao) => void;
}

const cascadeContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.06,
      delayChildren: 0.02,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.14 },
  },
};

const cascadeLine = {
  hidden: { opacity: 0, y: 10, filter: 'blur(6px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.32, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: {
    opacity: 0,
    y: -6,
    filter: 'blur(4px)',
    transition: { duration: 0.14 },
  },
};

export function RunwayCarousel({
  categoria,
  itemVotado,
  agradecimentoAtivo,
  textoAvanco,
  t,
  onVotar,
  onAmpliarItem,
}: RunwayCarouselProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const watermarkRef = useRef<HTMLDivElement | null>(null);
  const swiperRef = useRef<SwiperInstance | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });

  const total = categoria.itens.length;
  const slidesLoop = total < 6 ? [...categoria.itens, ...categoria.itens] : categoria.itens;
  const activeItem = categoria.itens[activeIndex] ?? categoria.itens[0];
  const categoriaJaVotada = Boolean(itemVotado);
  const esteItemFoiVotado = itemVotado?.id === activeItem.id;

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion || !sectionRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from('.gsap-stagger', {
        y: 24,
        opacity: 0,
        duration: 0.72,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 88%',
          once: true,
        },
      });

      if (watermarkRef.current) {
        gsap.fromTo(
          watermarkRef.current,
          { yPercent: -14 },
          {
            yPercent: 14,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleDotClick = (targetIndex: number) => {
    swiperRef.current?.slideToLoop(targetIndex, 500);
  };

  const handleTiltMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.innerWidth < 1024) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const xRatio = (e.clientX - rect.left) / rect.width - 0.5;
    const yRatio = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rotateX: Number((-yRatio * 7).toFixed(2)),
      rotateY: Number((xRatio * 7).toFixed(2)),
    });
  };

  const resetTilt = () => {
    setTilt({ rotateX: 0, rotateY: 0 });
  };

  return (
    <section
      ref={sectionRef}
      id={`categoria-${categoria.id}`}
      aria-labelledby={`titulo-categoria-${categoria.id}`}
      className="relative scroll-mt-[96px] overflow-hidden pb-6 pt-12 sm:pb-10 lg:pb-12"
    >
      {/* Número gigante em marca d'água (01 a 04) com paralaxe */}
      <div
        ref={watermarkRef}
        aria-hidden="true"
        className="category-watermark pointer-events-none absolute -right-4 top-8 select-none font-serif text-[9.5rem] font-bold leading-none tracking-tighter text-[#1b62ae]/[0.05] dark:text-[#2575cc]/[0.08] sm:right-6 sm:top-6 sm:text-[14rem] lg:right-12 lg:text-[17rem]"
      >
        {categoria.numero}
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-[1140px] flex-col gap-3 px-3 sm:gap-5 sm:px-6">
        {/* Cabeçalho editorial da categoria */}
        <div className="gsap-stagger flex shrink-0 items-center justify-between gap-3 sm:items-end">
          <div className="min-w-0">
            <div className="flex items-baseline gap-2.5">
              <span className="font-serif text-xs font-bold tabular-nums tracking-widest text-[#1b62ae] dark:text-[#fcbb31] sm:text-sm">
                {categoria.numero}
              </span>
              <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">
                /
              </span>
              <h2
                id={`titulo-categoria-${categoria.id}`}
                className="truncate font-serif text-lg font-semibold tracking-wide text-[#0f172a] dark:text-[#f8fafc] sm:text-3xl"
              >
                {categoria.nome}
              </h2>
            </div>
            <p className="mt-1 hidden max-w-2xl text-sm text-[#475569] dark:text-[#cbd5e1] sm:block">
              {categoria.subtitulo}
            </p>
          </div>

          <div className="shrink-0 text-xs font-semibold">
            {categoriaJaVotada ? (
              <span
                key={`badge-votado-${itemVotado?.id}`}
                className="vote-confirmed-pulse inline-flex items-center gap-1.5 rounded-full border-0 bg-[rgba(119,169,65,0.16)] px-3 py-1 text-[#3f6212] ring-1 ring-[#77a941]/40 dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e] dark:ring-[#77a941]/50"
              >
                <i className="bi bi-check-circle-fill" aria-hidden="true" />
                <span className="hidden sm:inline">
                  {t.voteRegistered} · {itemVotado?.titulo}
                </span>
                <span className="sm:hidden">{t.votedShort}</span>
              </span>
            ) : (
              <span className="tabular-nums text-[#475569] dark:text-[#cbd5e1]">
                <span className="hidden sm:inline">{t.nomineeLabel} </span>
                {activeIndex + 1}/{total}
              </span>
            )}
          </div>
        </div>

        {/* Layout flexível compacto no mobile e 2 colunas no desktop */}
        <div className="flex flex-col justify-center gap-3 sm:gap-4 lg:grid lg:grid-cols-[minmax(0,1.25fr)_380px] lg:items-center lg:gap-6">
          {/* Carrossel Passarela 3D (Swiper.js Coverflow) */}
          <div className="gsap-stagger relative flex min-w-0 flex-col justify-center overflow-hidden">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={t.prevAria(categoria.nome)}
              className="absolute left-1 top-[45%] z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/95 text-sm text-[#1b62ae] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.24)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[#1b62ae] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33]/95 dark:text-[#f8fafc] dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.65)] dark:hover:bg-[#2575cc] dark:hover:text-white sm:left-2.5 sm:h-10 sm:w-10"
            >
              <i className="bi bi-chevron-left" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label={t.nextAria(categoria.nome)}
              className="absolute right-1 top-[45%] z-20 inline-flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-white/95 text-sm text-[#1b62ae] shadow-[0_8px_24px_-6px_rgba(15,23,42,0.24)] backdrop-blur-md transition-all duration-200 hover:scale-105 hover:bg-[#1b62ae] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33]/95 dark:text-[#f8fafc] dark:shadow-[0_10px_24px_-6px_rgba(0,0,0,0.65)] dark:hover:bg-[#2575cc] dark:hover:text-white sm:right-2.5 sm:h-10 sm:w-10"
            >
              <i className="bi bi-chevron-right" aria-hidden="true" />
            </button>

            <Swiper
              modules={[EffectCoverflow, Keyboard]}
              effect="coverflow"
              grabCursor
              centeredSlides
              slidesPerView="auto"
              slideToClickedSlide
              loop
              speed={540}
              keyboard={{ enabled: true }}
              coverflowEffect={{
                rotate: 12,
                stretch: 0,
                depth: 160,
                modifier: 1.25,
                slideShadows: true,
              }}
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              onSlideChange={(swiper) => {
                setActiveIndex(swiper.realIndex % total);
                resetTilt();
              }}
              onClick={(swiper, event) => {
                const target = event?.target as HTMLElement | null;
                if (target?.closest('button')) return;

                if (
                  swiper.clickedIndex !== undefined &&
                  swiper.clickedIndex === swiper.activeIndex
                ) {
                  const idx = swiper.realIndex % total;
                  const clickedItem = categoria.itens[idx];
                  if (clickedItem) {
                    onAmpliarItem(categoria, clickedItem);
                  }
                }
              }}
              className="runway-swiper"
            >
              {slidesLoop.map((item, loopIdx) => {
                const foiEscolhido = itemVotado?.id === item.id;

                return (
                  <SwiperSlide
                    key={`${item.id}-cycle-${loopIdx}`}
                    className="runway-slide-size"
                  >
                    {({ isActive }) => (
                      <div
                        className="runway-card-levitate relative"
                        style={{ perspective: '900px' }}
                        onMouseMove={isActive ? handleTiltMove : undefined}
                        onMouseLeave={isActive ? resetTilt : undefined}
                      >
                        {/* Borda gradiente de destaque apenas no card escolhido */}
                        <div
                          className={
                            foiEscolhido ? 'chosen-card-frame rounded-[24px]' : 'rounded-[22px]'
                          }
                        >
                          <div
                            style={
                              isActive
                                ? {
                                    transform: `rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
                                    transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
                                  }
                                : undefined
                            }
                            className={`relative aspect-[3/4] w-full overflow-hidden rounded-[21px] border-0 bg-white dark:bg-[#131e33] ${
                              isActive
                                ? 'shadow-[0_26px_54px_-18px_rgba(27,98,174,0.28)] dark:shadow-[0_28px_60px_-16px_rgba(0,0,0,0.8)]'
                                : 'shadow-[0_14px_30px_-14px_rgba(15,23,42,0.16)] dark:shadow-[0_16px_32px_-14px_rgba(0,0,0,0.55)]'
                            }`}
                          >
                            <ImageWithFallback
                              src={item.imagem}
                              srcSet={item.imagemSrcSet}
                              sizes="(max-width: 639px) 55vw, (max-width: 1023px) 44vw, (max-width: 1279px) 286px, 308px"
                              alt={item.imagemAlt}
                              title={item.titulo}
                              loading="lazy"
                              className="h-full w-full object-cover object-top"
                            />

                            {isActive && (
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/48 via-black/14 to-transparent"
                              />
                            )}

                            {/* Badge amarelo de destaque (sempre com texto escuro #0f172a) */}
                            {foiEscolhido && isActive && (
                              <div className="absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full border-0 bg-[#fcbb31] px-3 py-1 text-[11px] font-bold text-[#0f172a] shadow-lg">
                                <i className="bi bi-check-lg" aria-hidden="true" />
                                <span>{t.yourChoice}</span>
                              </div>
                            )}

                            {/* Botão Ampliar: padding 8px 14px + fundo rgba(15,23,42,0.8) + texto branco */}
                            {isActive && (
                              <button
                                type="button"
                                onPointerDown={(e) => e.stopPropagation()}
                                onTouchStart={(e) => e.stopPropagation()}
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  onAmpliarItem(categoria, item);
                                }}
                                aria-label={t.expandAria(item.titulo)}
                                title={t.expandPhoto}
                                className="swiper-no-swiping absolute bottom-2.5 right-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[#0f172a]/80 px-[14px] py-[8px] text-xs font-semibold text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:bg-[#0f172a]/95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fcbb31]"
                              >
                                <i className="bi bi-arrows-fullscreen text-[11px]" aria-hidden="true" />
                                <span>{t.expandPhoto}</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {isActive && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none mx-auto mt-2.5 h-3 w-[76%] rounded-full bg-[#1b62ae]/18 blur-md dark:bg-black/60"
                          />
                        )}
                      </div>
                    )}
                  </SwiperSlide>
                );
              })}
            </Swiper>

            {/* Bolinhas indicadoras compactas */}
            <div
              className="flex shrink-0 items-center justify-center gap-1.5"
              role="tablist"
              aria-label={categoria.nome}
            >
              {categoria.itens.map((item, index) => {
                const isSelected = index === activeIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    aria-label={`${index + 1}: ${item.titulo}`}
                    onClick={() => handleDotClick(index)}
                    className="group flex h-4 cursor-pointer items-center justify-center border-0 px-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:focus-visible:outline-[#fcbb31] sm:h-5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isSelected
                          ? 'w-6 bg-[#1b62ae] dark:bg-[#2575cc]'
                          : 'w-1.5 bg-slate-300 group-hover:bg-slate-400 dark:bg-slate-600 dark:group-hover:bg-slate-500'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Painel de Descrição e Voto — 100% SEM BORDAS (ou borda gradiente se escolhido) */}
          <div
            className={`gsap-stagger shrink-0 rounded-[26px] transition-all duration-200 ${
              esteItemFoiVotado ? 'chosen-card-frame' : ''
            }`}
          >
            <div className="rounded-3xl border-0 bg-white p-4 shadow-[0_18px_46px_-18px_rgba(15,23,42,0.12)] transition-colors duration-200 dark:bg-[#131e33] dark:shadow-[0_22px_50px_-16px_rgba(0,0,0,0.65)] sm:p-5 lg:p-7">
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeItem.id}-${activeItem.titulo}`}
                  variants={cascadeContainer}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="flex flex-col gap-3 sm:gap-4"
                >
                  <div className="space-y-1 sm:space-y-2">
                    <motion.p
                      variants={cascadeLine}
                      className="truncate text-[11px] font-semibold tracking-wide text-[#1b62ae] dark:text-[#fcbb31] sm:whitespace-normal sm:text-sm"
                    >
                      {activeItem.evento}
                    </motion.p>

                    <motion.h3
                      variants={cascadeLine}
                      className="truncate font-serif text-base font-semibold leading-snug tracking-tight text-[#0f172a] dark:text-[#f8fafc] sm:whitespace-normal sm:text-2xl"
                    >
                      {activeItem.titulo}
                    </motion.h3>

                    <motion.p
                      variants={cascadeLine}
                      className="line-clamp-2 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:text-sm lg:line-clamp-none"
                    >
                      <span className="font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                        {activeItem.data}
                      </span>
                      <span aria-hidden="true" className="mx-1.5 opacity-45">
                        ·
                      </span>
                      <span>{activeItem.detalhes}</span>
                    </motion.p>
                  </div>

                  <motion.div variants={cascadeLine} className="pt-0.5">
                    {categoriaJaVotada ? (
                      <button
                        key={`btn-votado-${categoria.id}-${itemVotado?.id}`}
                        type="button"
                        disabled
                        className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border-0 px-4 py-2 text-xs font-semibold sm:min-h-[48px] sm:py-2.5 sm:text-sm ${
                          esteItemFoiVotado
                            ? 'vote-confirmed-pulse bg-[rgba(119,169,65,0.16)] text-[#3f6212] ring-1 ring-[#77a941]/45 dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e] dark:ring-[#77a941]/55'
                            : 'bg-slate-100 text-[#475569] dark:bg-[#1a2942] dark:text-[#cbd5e1]'
                        }`}
                      >
                        <i className="bi bi-check-lg" aria-hidden="true" />
                        <span>
                          {esteItemFoiVotado ? t.voteRegistered : t.voteRegisteredCategory}
                        </span>
                      </button>
                    ) : (
                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        onClick={() => onVotar(categoria, activeItem)}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-0 bg-[#1b62ae] px-5 py-2.5 text-xs font-semibold tracking-wider text-white shadow-[0_14px_30px_-10px_rgba(27,98,174,0.65)] transition-colors duration-200 hover:bg-[#144d8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#2575cc] dark:text-white dark:shadow-[0_14px_30px_-12px_rgba(37,117,204,0.5)] dark:hover:bg-[#1e63b0] dark:focus-visible:outline-[#fcbb31] sm:min-h-[48px] sm:text-sm"
                      >
                        <span>{categoria.textoBotao}</span>
                      </motion.button>
                    )}
                  </motion.div>

                  {/* Texto auxiliar com contraste WCAG AA (#475569 claro / #cbd5e1 escuro) */}
                  <motion.p
                    variants={cascadeLine}
                    className="hidden text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] lg:block"
                  >
                    {t.desktopHint}
                  </motion.p>
                </motion.div>
              </AnimatePresence>

              <AnimatePresence>
                {agradecimentoAtivo && itemVotado && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    role="status"
                    aria-live="polite"
                    className="mt-3 rounded-2xl border-0 bg-[rgba(119,169,65,0.16)] px-3.5 py-2.5 text-xs text-[#3f6212] dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e] sm:mt-4 sm:px-4 sm:py-3 sm:text-sm"
                  >
                    <div className="flex items-start gap-2 font-semibold">
                      <i className="bi bi-check-circle-fill mt-0.5 shrink-0" aria-hidden="true" />
                      <span>
                        {t.inlineThankYouPrefix}
                        <strong>{itemVotado.titulo}</strong>
                        {t.inlineThankYouSuffix}
                      </span>
                    </div>
                    {textoAvanco && (
                      <p className="mt-1 pl-5 text-[11px] font-medium text-[#3f6212]/90 dark:text-[#cbd5e1] sm:text-xs">
                        {textoAvanco}
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
