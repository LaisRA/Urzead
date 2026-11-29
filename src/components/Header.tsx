import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  MUSICA_NOME,
  MUSICA_URL,
  obterYoutubeEmbedUrl,
  YOUTUBE_MUSIC_URL,
} from '../data/votacaoData';
import {
  IDIOMAS_DISPONIVEIS,
  type Idioma,
  type UITranslations,
} from '../i18n/translations';
import { ambientSynth } from '../utils/ambientAudio';

const YOUTUBE_EMBED_ORIGIN = 'https://www.youtube.com';
const YOUTUBE_ALLOWED_ORIGINS = new Set([
  'https://www.youtube.com',
  'https://www.youtube-nocookie.com',
]);

interface HeaderProps {
  totalCategorias: number;
  categoriasVotadas: number;
  isDark: boolean;
  idioma: Idioma;
  t: UITranslations;
  onToggleTheme: () => void;
  onChangeIdioma: (idioma: Idioma) => void;
  onIrParaProximaPendente: () => void;
}

export function Header({
  totalCategorias,
  categoriasVotadas,
  isDark,
  idioma,
  t,
  onToggleTheme,
  onChangeIdioma,
  onIrParaProximaPendente,
}: HeaderProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);
  const langMenuRef = useRef<HTMLDivElement | null>(null);

  const [isPlayingMp3, setIsPlayingMp3] = useState(false);
  const [usingSynthFallback, setUsingSynthFallback] = useState(false);

  // Mini player flutuante do YouTube (visível para contabilizar visualizações; usuário pode esconder quando quiser)
  const [youtubeMounted, setYoutubeMounted] = useState(true);
  const [miniPlayerHidden, setMiniPlayerHidden] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isPlayingYoutube, setIsPlayingYoutube] = useState(false);
  const isPlayingYoutubeRef = useRef(false);
  isPlayingYoutubeRef.current = isPlayingYoutube;

  const [langMenuOpen, setLangMenuOpen] = useState(false);

  // Popup minimalista no celular convidando a ouvir a música (fecha sozinho após poucos segundos)
  const [showMobileMusicTip, setShowMobileMusicTip] = useState(false);
  const musicTipDismissedRef = useRef(false);

  const usarMp3Direto = Boolean(MUSICA_URL.trim());
  const youtubeEmbedUrl = useMemo(
    () => (!usarMp3Direto ? obterYoutubeEmbedUrl(YOUTUBE_MUSIC_URL) : null),
    [usarMp3Direto]
  );

  const isPlaying = usarMp3Direto ? isPlayingMp3 : isPlayingYoutube;
  const progressoPercentual = Math.round((categoriasVotadas / totalCategorias) * 100);
  const tudoVotado = categoriasVotadas === totalCategorias;
  const idiomaAtual =
    IDIOMAS_DISPONIVEIS.find((item) => item.code === idioma) ?? IDIOMAS_DISPONIVEIS[0];

  const enviarComandoYoutube = useCallback((func: 'playVideo' | 'pauseVideo') => {
    const win = youtubeIframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(
      JSON.stringify({
        event: 'command',
        func,
        args: [],
      }),
      YOUTUBE_EMBED_ORIGIN
    );
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth >= 768) return;

    const showTimer = window.setTimeout(() => {
      if (!musicTipDismissedRef.current && !isPlayingYoutubeRef.current) {
        setShowMobileMusicTip(true);
      }
    }, 1100);

    return () => window.clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (!showMobileMusicTip) return;

    const autoCloseTimer = window.setTimeout(() => {
      musicTipDismissedRef.current = true;
      setShowMobileMusicTip(false);
    }, 6500);

    return () => window.clearTimeout(autoCloseTimer);
  }, [showMobileMusicTip]);

  useEffect(() => {
    return () => {
      ambientSynth.stop();
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  // Sincroniza estado real de Play/Pause com o player oficial do YouTube via postMessage
  useEffect(() => {
    if (!youtubeMounted) return;

    const handleYoutubeMessage = (event: MessageEvent) => {
      if (!YOUTUBE_ALLOWED_ORIGINS.has(event.origin)) {
        return;
      }

      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (!data || typeof data !== 'object') return;

        let state: number | undefined;
        if (data.event === 'infoDelivery' && typeof data.info?.playerState === 'number') {
          state = data.info.playerState;
        } else if (data.event === 'onStateChange' && typeof data.info === 'number') {
          state = data.info;
        }

        if (state === 1 || state === 3) {
          setIsPlayingYoutube(true);
        } else if (state === 2 || state === 0 || state === 5) {
          setIsPlayingYoutube(false);
        }
      } catch {
        // Ignora mensagens não-JSON de outros iframes
      }
    };

    window.addEventListener('message', handleYoutubeMessage);
    return () => window.removeEventListener('message', handleYoutubeMessage);
  }, [youtubeMounted]);

  useEffect(() => {
    if (!langMenuOpen) return;

    const handleClickOutside = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [langMenuOpen]);

  const handleDismissMusicTip = () => {
    musicTipDismissedRef.current = true;
    setShowMobileMusicTip(false);
  };

  const handleToggleMusic = async () => {
    musicTipDismissedRef.current = true;
    setShowMobileMusicTip(false);

    // Modo YouTube com mini player visível (contabiliza visualização e pode ser escondido pelo usuário)
    if (youtubeEmbedUrl) {
      if (!youtubeMounted) {
        setYoutubeMounted(true);
        setMiniPlayerHidden(false);
        setIsPlayingYoutube(true);
        return;
      }

      if (isPlayingYoutube) {
        enviarComandoYoutube('pauseVideo');
        setIsPlayingYoutube(false);
      } else {
        setMiniPlayerHidden(false);
        enviarComandoYoutube('playVideo');
        setIsPlayingYoutube(true);
      }
      return;
    }

    // Modo arquivo .mp3 direto (<audio loop>)
    if (isPlayingMp3) {
      if (usingSynthFallback) {
        ambientSynth.stop();
        setUsingSynthFallback(false);
      } else if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlayingMp3(false);
      return;
    }

    if (MUSICA_URL.trim() && audioRef.current) {
      try {
        await audioRef.current.play();
        setUsingSynthFallback(false);
        setIsPlayingMp3(true);
        return;
      } catch {
        // Fallback suave caso o link .mp3 falhe
      }
    }

    ambientSynth.start();
    setUsingSynthFallback(true);
    setIsPlayingMp3(true);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-white/90 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.12)] backdrop-blur-xl transition-colors duration-200 dark:bg-[#0b1220]/90 dark:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.65)]">
      {/* Tag <audio loop> mantida pronta caso um arquivo .mp3 direto seja configurado */}
      <audio
        ref={audioRef}
        src={MUSICA_URL || undefined}
        loop
        preload="none"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-[1180px] px-3 sm:px-6">
        <div className="flex h-13 items-center justify-between gap-2 md:h-16 md:gap-5">
          {/* Título da premiação com mascote do Yoko FC Brasil à direita */}
          <a
            href="#topo"
            className="flex min-w-0 items-center gap-1.5 transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1b62ae] dark:focus-visible:outline-[#fcbb31]"
          >
            <span className="truncate font-serif text-[15px] font-semibold tracking-tight text-[#1b62ae] dark:text-[#f8fafc] sm:text-xl">
              Yoko Apasra Awards{' '}
              <span className="font-sans text-[0.88em] font-semibold tracking-normal lining-nums">
                2026
              </span>
            </span>
            <img
              src="/assets/aistudio/Design_sem_nome_77b1feba.png"
              alt="Mascote do Yoko FC Brasil"
              loading="lazy"
              decoding="async"
              className="h-6 w-6 shrink-0 border-0 bg-transparent object-contain drop-shadow-[0_3px_6px_rgba(27,98,174,0.2)] md:h-8 md:w-8"
            />
          </a>

          {/* Indicador de progresso no desktop (> 768px) */}
          <button
            type="button"
            onClick={onIrParaProximaPendente}
            title={tudoVotado ? t.goToClosing : t.goToNextPending}
            className={`hidden shrink-0 cursor-pointer items-center gap-2 rounded-full border-0 px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] md:inline-flex ${
              tudoVotado
                ? 'bg-[rgba(119,169,65,0.16)] text-[#3f6212] dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e]'
                : 'bg-[#f6f9fc] text-[#0f172a] hover:bg-[#e8f0fa] hover:text-[#1b62ae] dark:bg-[#131e33] dark:text-[#f8fafc] dark:hover:bg-[#1a2942]'
            }`}
          >
            {tudoVotado && <i className="bi bi-check-circle-fill text-xs" aria-hidden="true" />}
            <span>{t.progressOf(categoriasVotadas, totalCategorias)}</span>
            <span aria-hidden="true" className="opacity-45">
              ·
            </span>
            <span className={tudoVotado ? '' : 'text-[#475569] dark:text-[#cbd5e1]'}>
              {tudoVotado ? t.progressDone : t.progressLabel}
            </span>
          </button>

          {/* Controles à direita */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Player compacto no mobile (<= 768px): oculta nome longo, mantém apenas Play/Pause */}
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? t.pauseMusic(MUSICA_NOME) : t.playMusic(MUSICA_NOME)}
              title={isPlaying ? t.pauseMusic(MUSICA_NOME) : t.playMusic(MUSICA_NOME)}
              className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 text-sm transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] md:hidden ${
                isPlaying
                  ? 'bg-[#1b62ae] text-white shadow-[0_6px_18px_-6px_rgba(27,98,174,0.65)] dark:bg-[#2575cc] dark:text-white'
                  : 'bg-[#f6f9fc] text-[#1b62ae] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.14)] hover:bg-[#e8f0fa] dark:bg-[#131e33] dark:text-[#f8fafc] dark:hover:bg-[#1a2942]'
              }`}
            >
              <i
                className={isPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill pl-[1px]'}
                aria-hidden="true"
              />
            </button>

            {/* Player completo no desktop (> 768px) */}
            <button
              type="button"
              onClick={handleToggleMusic}
              aria-pressed={isPlaying}
              aria-label={isPlaying ? t.pauseMusic(MUSICA_NOME) : t.playMusic(MUSICA_NOME)}
              className={`group hidden h-10 cursor-pointer items-center gap-2 rounded-full border-0 px-3 text-xs transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:focus-visible:outline-[#fcbb31] md:inline-flex ${
                isPlaying
                  ? 'bg-white text-[#1b62ae] shadow-[0_8px_24px_-8px_rgba(27,98,174,0.28)] dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_8px_24px_-8px_rgba(0,0,0,0.6)]'
                  : 'bg-[#f6f9fc] text-[#0f172a] shadow-[0_4px_16px_-6px_rgba(15,23,42,0.1)] hover:bg-[#e8f0fa] hover:text-[#1b62ae] dark:bg-[#131e33] dark:text-[#cbd5e1] dark:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.45)] dark:hover:bg-[#1a2942] dark:hover:text-[#f8fafc]'
              }`}
            >
              <i
                className={`bi bi-vinyl-fill text-sm text-[#1b62ae] dark:text-[#fcbb31] ${
                  isPlaying ? 'vinyl-spin' : 'opacity-80'
                }`}
                aria-hidden="true"
              />

              <span className="max-w-[144px] truncate font-medium lg:max-w-[186px]">
                {MUSICA_NOME}
              </span>

              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span
                  className={`w-[2px] rounded-full transition-colors ${
                    isPlaying
                      ? 'eq-bar-1 h-full bg-[#77a941]'
                      : 'h-1.5 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-colors ${
                    isPlaying
                      ? 'eq-bar-2 h-full bg-[#1b62ae] dark:bg-[#60a5fa]'
                      : 'h-2.5 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-colors ${
                    isPlaying
                      ? 'eq-bar-3 h-full bg-[#fcbb31]'
                      : 'h-1 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
                <span
                  className={`w-[2px] rounded-full transition-colors ${
                    isPlaying
                      ? 'eq-bar-4 h-full bg-[#1b62ae] dark:bg-[#60a5fa]'
                      : 'h-2 bg-slate-300 dark:bg-slate-600'
                  }`}
                />
              </span>

              <span
                className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-sm transition-colors ${
                  isPlaying
                    ? 'bg-[#1b62ae] text-white dark:bg-[#2575cc] dark:text-white'
                    : 'bg-[#e8f0fa] text-[#1b62ae] group-hover:bg-[#1b62ae] group-hover:text-white dark:bg-[#1a2942] dark:text-[#f8fafc] dark:group-hover:bg-[#2575cc]'
                }`}
                aria-hidden="true"
              >
                <i className={isPlaying ? 'bi bi-pause-fill' : 'bi bi-play-fill pl-[1px]'} />
              </span>
            </button>

            {/* Seletor de idioma */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={langMenuOpen}
                aria-label={t.changeLanguage}
                title={t.changeLanguage}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border-0 bg-[#f6f9fc] px-2.5 text-[11px] font-semibold text-[#1b62ae] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.14)] transition-all duration-200 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.5)] dark:hover:bg-[#1a2942] dark:focus-visible:outline-[#fcbb31] md:h-10 md:px-3 md:text-xs"
              >
                <i className="bi bi-globe2 text-xs" aria-hidden="true" />
                <span>{idiomaAtual.shortLabel}</span>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t.changeLanguage}
                  className="absolute right-0 mt-2 w-36 overflow-hidden rounded-2xl border-0 bg-white p-1.5 shadow-[0_18px_42px_-12px_rgba(15,23,42,0.22)] dark:bg-[#131e33] dark:shadow-[0_22px_48px_-12px_rgba(0,0,0,0.75)]"
                >
                  {IDIOMAS_DISPONIVEIS.map((opt) => {
                    const ativo = opt.code === idioma;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        role="option"
                        aria-selected={ativo}
                        onClick={() => {
                          onChangeIdioma(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`flex w-full cursor-pointer items-center justify-between rounded-xl border-0 px-3 py-2 text-left text-xs font-medium transition-colors ${
                          ativo
                            ? 'bg-[#e8f0fa] font-semibold text-[#1b62ae] dark:bg-[#2575cc] dark:text-white'
                            : 'text-[#0f172a] hover:bg-[#f6f9fc] dark:text-[#cbd5e1] dark:hover:bg-[#1a2942]'
                        }`}
                      >
                        <span>{opt.nativeName}</span>
                        <span className="text-[10px] opacity-75">{opt.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Botão Claro / Escuro */}
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? t.lightMode : t.darkMode}
              title={isDark ? t.lightMode : t.darkMode}
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-[#f6f9fc] text-sm text-[#1b62ae] shadow-[0_4px_14px_-6px_rgba(15,23,42,0.14)] transition-all duration-200 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33] dark:text-[#fcbb31] dark:shadow-[0_4px_16px_-6px_rgba(0,0,0,0.5)] dark:hover:bg-[#1a2942] dark:focus-visible:outline-[#fcbb31] md:h-10 md:w-10"
            >
              <i
                className={isDark ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill'}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

      </div>

      {/* Faixa compacta de progresso no mobile (<= 768px): "0 de 4 categorias votadas" + barra gradiente */}
      <button
        type="button"
        onClick={onIrParaProximaPendente}
        aria-label={`${t.progressOf(categoriasVotadas, totalCategorias)} ${t.progressLabel}`}
        className="flex w-full cursor-pointer items-center justify-between bg-[#f6f9fc]/95 px-3.5 py-1.5 text-[11px] font-semibold tabular-nums text-[#0f172a] transition-colors dark:bg-[#131e33]/95 dark:text-[#f8fafc] md:hidden"
      >
        <span className="inline-flex items-center gap-1.5">
          {tudoVotado && (
            <i
              className="bi bi-check-circle-fill text-[#3f6212] dark:text-[#a8db6e]"
              aria-hidden="true"
            />
          )}
          <span className={tudoVotado ? 'text-[#3f6212] dark:text-[#a8db6e]' : ''}>
            {t.progressOf(categoriasVotadas, totalCategorias)}{' '}
            <span className={tudoVotado ? '' : 'font-medium text-[#475569] dark:text-[#cbd5e1]'}>
              {tudoVotado ? `· ${t.progressDone}` : t.progressLabel}
            </span>
          </span>
        </span>
        <span className="text-[10px] font-bold text-[#1b62ae] dark:text-[#fcbb31]">
          {progressoPercentual}%
        </span>
      </button>

      {/* Barra fina de progresso com gradiente oficial do mascote */}
      <div className="h-[3.5px] w-full bg-[#1b62ae]/12 dark:bg-white/10">
        <div
          className="mascot-gradient h-full transition-all duration-500 ease-out"
          style={{ width: `${progressoPercentual}%` }}
        />
      </div>
      </header>

      {/* Popup minimalista exclusivo para celular convidando a ouvir a música */}
      <AnimatePresence>
        {showMobileMusicTip && !isPlaying && (
          <motion.div
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[344px] -translate-x-1/2 overflow-hidden rounded-2xl bg-white/95 text-[#0f172a] shadow-[0_18px_40px_-12px_rgba(27,98,174,0.3)] ring-1 ring-[#1b62ae]/15 backdrop-blur-xl dark:bg-[#131e33]/95 dark:text-[#f8fafc] dark:shadow-[0_20px_44px_-12px_rgba(0,0,0,0.75)] dark:ring-white/10 md:hidden"
          >
            <div className="flex items-center gap-2.5 px-3 py-2.5">
              <div className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8f0fa] text-[#1b62ae] dark:bg-[#1a2942] dark:text-[#fcbb31]">
                <i className="bi bi-music-note-beamed text-sm" aria-hidden="true" />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold leading-tight text-[#0f172a] dark:text-[#f8fafc]">
                  {t.musicHintTitle}
                </p>
                <p className="mt-0.5 truncate text-[10.5px] text-[#475569] dark:text-[#cbd5e1]">
                  {MUSICA_NOME}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void handleToggleMusic()}
                className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full border-0 bg-[#1b62ae] px-3 text-[11px] font-semibold text-white transition-colors hover:bg-[#144d8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
              >
                <i className="bi bi-play-fill text-xs" aria-hidden="true" />
                <span>{t.musicHintPlay}</span>
              </button>

              <button
                type="button"
                onClick={handleDismissMusicTip}
                aria-label={t.musicHintCloseAria}
                className="inline-flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-xs text-[#475569] transition-colors hover:bg-slate-100 hover:text-[#0f172a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:text-[#cbd5e1] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <i className="bi bi-x-lg text-[11px]" aria-hidden="true" />
              </button>
            </div>

            {/* Linha sutil indicando fechamento automático */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: 6.5, ease: 'linear' }}
              className="mascot-gradient h-[2.5px] w-full origin-left opacity-80"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mini player flutuante do YouTube (mantém o iframe vivo ao esconder para não cortar o áudio) */}
      {youtubeEmbedUrl && youtubeMounted && (
        <aside
          aria-label={MUSICA_NOME}
          aria-hidden={miniPlayerHidden}
          className={
            miniPlayerHidden
              ? 'pointer-events-none fixed -left-[9999px] bottom-0 w-[248px] opacity-0 sm:w-[280px]'
              : 'fixed bottom-3 right-3 z-40 w-[248px] overflow-hidden rounded-2xl bg-white/95 text-[#0f172a] shadow-[0_20px_48px_-14px_rgba(27,98,174,0.34)] ring-1 ring-[#1b62ae]/15 backdrop-blur-xl transition-all duration-300 dark:bg-[#131e33]/95 dark:text-[#f8fafc] dark:shadow-[0_22px_50px_-14px_rgba(0,0,0,0.82)] dark:ring-white/10 sm:bottom-5 sm:right-5 sm:w-[280px]'
          }
        >
          <div className="mascot-gradient h-[2.5px] w-full" aria-hidden="true" />

          <div className="flex items-center justify-between gap-2 px-2.5 py-1.5">
            <div className="flex min-w-0 items-center gap-1.5">
              <i
                className={`bi bi-vinyl-fill shrink-0 text-xs text-[#1b62ae] dark:text-[#fcbb31] ${
                  isPlayingYoutube ? 'vinyl-spin' : 'opacity-80'
                }`}
                aria-hidden="true"
              />
              <span className="truncate text-[11px] font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                {MUSICA_NOME}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <a
                href={YOUTUBE_MUSIC_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t.openInYouTube}
                title={t.openInYouTube}
                tabIndex={miniPlayerHidden ? -1 : 0}
                className="inline-flex h-6 w-6 items-center justify-center rounded-full text-xs text-[#475569] transition-colors hover:bg-[#e8f0fa] hover:text-[#1b62ae] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:text-[#cbd5e1] dark:hover:bg-white/10 dark:hover:text-white"
              >
                <i className="bi bi-youtube" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={() => setMiniPlayerHidden(true)}
                aria-label={t.minimizePlayer}
                title={t.minimizePlayer}
                tabIndex={miniPlayerHidden ? -1 : 0}
                className="inline-flex h-6 cursor-pointer items-center gap-1 rounded-full border-0 bg-[#f6f9fc] px-2 text-[10.5px] font-semibold text-[#1b62ae] transition-colors hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#1a2942] dark:text-[#f8fafc] dark:hover:bg-[#223656]"
              >
                <span>{t.hidePlayer}</span>
                <i className="bi bi-chevron-down text-[10px]" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="aspect-video w-full bg-black">
            <iframe
              ref={youtubeIframeRef}
              title={MUSICA_NOME}
              src={youtubeEmbedUrl}
              tabIndex={miniPlayerHidden ? -1 : 0}
              onLoad={() => {
                const win = youtubeIframeRef.current?.contentWindow;
                if (!win) return;
                win.postMessage(JSON.stringify({ event: 'listening' }), YOUTUBE_EMBED_ORIGIN);
                if (isPlayingYoutubeRef.current) {
                  enviarComandoYoutube('playVideo');
                }
              }}
              allow="autoplay; encrypted-media; picture-in-picture"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="h-full w-full border-0"
            />
          </div>
        </aside>
      )}

      {/* Botão discreto no canto inferior direito para reabrir o mini player quando escondido */}
      <AnimatePresence>
        {youtubeEmbedUrl && miniPlayerHidden && !showMobileMusicTip && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={() => setMiniPlayerHidden(false)}
            aria-label={t.showPlayer}
            title={t.showPlayer}
            className="fixed bottom-3 right-3 z-40 inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border-0 bg-white/95 px-3 text-xs font-semibold text-[#1b62ae] shadow-[0_14px_32px_-10px_rgba(27,98,174,0.34)] ring-1 ring-[#1b62ae]/15 backdrop-blur-xl transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33]/95 dark:text-[#f8fafc] dark:shadow-[0_16px_36px_-10px_rgba(0,0,0,0.8)] dark:ring-white/10 sm:bottom-5 sm:right-5"
          >
            <i
              className={`bi bi-vinyl-fill text-sm text-[#1b62ae] dark:text-[#fcbb31] ${
                isPlayingYoutube ? 'vinyl-spin' : ''
              }`}
              aria-hidden="true"
            />
            {isPlayingYoutube ? (
              <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                <span className="eq-bar-1 h-full w-[2px] rounded-full bg-[#77a941]" />
                <span className="eq-bar-2 h-full w-[2px] rounded-full bg-[#1b62ae] dark:bg-[#60a5fa]" />
                <span className="eq-bar-3 h-full w-[2px] rounded-full bg-[#fcbb31]" />
              </span>
            ) : (
              <i className="bi bi-youtube text-xs text-[#1b62ae] dark:text-[#fcbb31]" aria-hidden="true" />
            )}
            <i className="bi bi-chevron-up text-[10px] opacity-75" aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
}
