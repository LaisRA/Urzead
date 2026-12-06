/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import {
  enviarCedulaParaPlanilha,
  obterCategoriasLocalizadas,
  obterTituloCanonicoPt,
  REDES_SOCIAIS_YOKO,
  type CategoriaVotacao,
  type ItemVotacao,
} from './data/votacaoData';
import {
  detectarIdiomaNavegador,
  IDIOMAS_DISPONIVEIS,
  TRADUCOES,
  type Idioma,
} from './i18n/translations';
import { Header } from './components/Header';
import { RunwayCarousel } from './components/RunwayCarousel';
import { LookLightboxModal } from './components/LookLightboxModal';
import { FinalSummary } from './components/FinalSummary';
import { registrarCedulaFirestore } from './firebase';
import { scrollSuaveParaElemento } from './utils/smoothScroll';
import { dispararConfeteConclusao, dispararConfeteVoto } from './utils/confetti';

interface ModalSelection {
  categoriaId: string;
  itemId: string;
}

const SECRET_DASHBOARD_SLUG = 'dogadmfcapuracao';
const AdminDashboard = lazy(() => import('./components/AdminDashboard'));

function verificarRotaDashboardSecreta(): boolean {
  if (typeof window === 'undefined') return false;
  const pathnameLimpo = window.location.pathname.replace(/\/+$/, '').toLowerCase();
  const hashLimpo = window.location.hash.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  const params = new URLSearchParams(window.location.search);

  return (
    pathnameLimpo.endsWith(`/${SECRET_DASHBOARD_SLUG}`) ||
    hashLimpo === SECRET_DASHBOARD_SLUG ||
    params.has(SECRET_DASHBOARD_SLUG)
  );
}

export default function App() {
  // Tema automático seguindo a preferência do dispositivo do usuário (Claro/Escuro)
  const [isDark, setIsDark] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const temaAlteradoManualmenteRef = useRef(false);

  // Idioma detectado automaticamente conforme a região/navegador do acesso
  const [idioma, setIdioma] = useState<Idioma>(() => detectarIdiomaNavegador());

  // Votos mantidos apenas em memória (categoriaId -> itemId) para atualizar tradução em tempo real
  const [votosIds, setVotosIds] = useState<Record<string, string>>({});
  const [bannersAgradecimento, setBannersAgradecimento] = useState<Record<string, string>>({});
  const [toastMensagem, setToastMensagem] = useState<string | null>(null);
  const [modalSelection, setModalSelection] = useState<ModalSelection | null>(null);
  const [erroEnvioFirestore, setErroEnvioFirestore] = useState(false);
  const [modoDashboardAdmin, setModoDashboardAdmin] = useState<boolean>(() =>
    verificarRotaDashboardSecreta()
  );

  const scrollTimerRef = useRef<number | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const cedulaEnviadaRef = useRef(false);
  const planilhaEnviadaRef = useRef(false);

  const t = TRADUCOES[idioma];
  const categorias = useMemo(() => obterCategoriasLocalizadas(idioma), [idioma]);

  const votosResolvidos = useMemo(() => {
    const map: Record<string, ItemVotacao> = {};
    for (const cat of categorias) {
      const votedItemId = votosIds[cat.id];
      if (!votedItemId) continue;
      const found = cat.itens.find((it) => it.id === votedItemId);
      if (found) map[cat.id] = found;
    }
    return map;
  }, [categorias, votosIds]);

  const modalCategoria = useMemo(
    () => (modalSelection ? categorias.find((c) => c.id === modalSelection.categoriaId) ?? null : null),
    [categorias, modalSelection]
  );

  const modalItem = useMemo(
    () =>
      modalCategoria && modalSelection
        ? modalCategoria.itens.find((i) => i.id === modalSelection.itemId) ?? null
        : null,
    [modalCategoria, modalSelection]
  );

  const categoriasVotadasCount = Object.keys(votosIds).length;
  const votacaoConcluida = categoriasVotadasCount === categorias.length;

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDark]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handlePreferenciaSistema = (event: MediaQueryListEvent) => {
      if (!temaAlteradoManualmenteRef.current) {
        setIsDark(event.matches);
      }
    };

    mediaQuery.addEventListener('change', handlePreferenciaSistema);
    return () => mediaQuery.removeEventListener('change', handlePreferenciaSistema);
  }, []);

  useEffect(() => {
    const langMeta = IDIOMAS_DISPONIVEIS.find((item) => item.code === idioma);
    document.documentElement.lang = langMeta?.htmlLang ?? 'pt-BR';
    document.title = t.pageTitle;
  }, [idioma, t.pageTitle]);

  useEffect(() => {
    const atualizarRotaDashboard = () => {
      setModoDashboardAdmin(verificarRotaDashboardSecreta());
    };

    window.addEventListener('popstate', atualizarRotaDashboard);
    window.addEventListener('hashchange', atualizarRotaDashboard);

    return () => {
      window.removeEventListener('popstate', atualizarRotaDashboard);
      window.removeEventListener('hashchange', atualizarRotaDashboard);
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleVoltarParaVotacao = () => {
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '/');
    }
    setModoDashboardAdmin(false);
  };

  const encontrarProximaCategoriaNaoVotada = (
    categoriaAtualId: string | null,
    mapaVotos: Record<string, string>
  ): CategoriaVotacao | null => {
    const indiceAtual = categoriaAtualId
      ? categorias.findIndex((c) => c.id === categoriaAtualId)
      : -1;

    for (let i = indiceAtual + 1; i < categorias.length; i += 1) {
      if (!mapaVotos[categorias[i].id]) {
        return categorias[i];
      }
    }

    for (let i = 0; i <= indiceAtual; i += 1) {
      if (categorias[i] && !mapaVotos[categorias[i].id]) {
        return categorias[i];
      }
    }

    return null;
  };

  const enviarCedulaParaDestinos = async (mapaVotos: Record<string, string>) => {
    const melhorLook = mapaVotos['melhor-look'];
    const melhorMaquiagem = mapaVotos['melhor-maquiagem'];
    const melhorPenteado = mapaVotos['melhor-penteado'];
    const melhorEvento = mapaVotos['melhor-evento'];
    const melhorFotoCasual = mapaVotos['melhor-foto-casual'];
    if (!melhorLook || !melhorMaquiagem || !melhorPenteado || !melhorEvento || !melhorFotoCasual) {
      return;
    }

    if (!planilhaEnviadaRef.current) {
      planilhaEnviadaRef.current = true;
      void enviarCedulaParaPlanilha({
        timestamp: new Date().toISOString(),
        idioma,
        melhorLookId: melhorLook,
        melhorLookTitulo: obterTituloCanonicoPt(melhorLook),
        melhorMaquiagemId: melhorMaquiagem,
        melhorMaquiagemTitulo: obterTituloCanonicoPt(melhorMaquiagem),
        melhorPenteadoId: melhorPenteado,
        melhorPenteadoTitulo: obterTituloCanonicoPt(melhorPenteado),
        melhorEventoId: melhorEvento,
        melhorEventoTitulo: obterTituloCanonicoPt(melhorEvento),
        melhorFotoCasualId: melhorFotoCasual,
        melhorFotoCasualTitulo: obterTituloCanonicoPt(melhorFotoCasual),
      });
    }

    if (cedulaEnviadaRef.current) return;

    setErroEnvioFirestore(false);
    try {
      await registrarCedulaFirestore({
        melhorLook,
        melhorMaquiagem,
        melhorPenteado,
        melhorEvento,
        melhorFotoCasual,
        idioma,
      });
      cedulaEnviadaRef.current = true;
    } catch {
      setErroEnvioFirestore(true);
    }
  };

  const handleVotar = (categoria: CategoriaVotacao, item: ItemVotacao) => {
    if (votosIds[categoria.id]) return;

    const novosVotosIds: Record<string, string> = {
      ...votosIds,
      [categoria.id]: item.id,
    };
    setVotosIds(novosVotosIds);

    const concluiuTodas = Object.keys(novosVotosIds).length === categorias.length;

    dispararConfeteVoto();

    if (concluiuTodas) {
      void enviarCedulaParaDestinos(novosVotosIds);
    }

    setToastMensagem(t.toastVoted(item.titulo));
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMensagem(null);
    }, 3200);

    const proximaCategoria = encontrarProximaCategoriaNaoVotada(categoria.id, novosVotosIds);
    const mensagemAvanco = proximaCategoria
      ? t.advancingTo(proximaCategoria.numero, proximaCategoria.nome)
      : t.advancingToSummary;

    setBannersAgradecimento((prev) => ({
      ...prev,
      [categoria.id]: mensagemAvanco,
    }));

    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = window.setTimeout(() => {
      if (proximaCategoria) {
        scrollSuaveParaElemento(`categoria-${proximaCategoria.id}`, 0.95);
      } else {
        scrollSuaveParaElemento('encerramento', 1.0);
        if (concluiuTodas) {
          window.setTimeout(() => dispararConfeteConclusao(), 380);
        }
      }

      setBannersAgradecimento((prev) => ({
        ...prev,
        [categoria.id]: '',
      }));
    }, 1200);
  };

  const handleIrParaProximaPendente = () => {
    const proxima = encontrarProximaCategoriaNaoVotada(null, votosIds);
    if (proxima) {
      scrollSuaveParaElemento(`categoria-${proxima.id}`, 0.85);
    } else {
      scrollSuaveParaElemento('encerramento', 0.9);
    }
  };

  const renderSocialLinks = () => (
    <div className="space-y-2.5 text-center md:text-left">
      <p className="text-[11px] font-semibold tracking-[0.18em] text-[#fcbb31] uppercase sm:text-xs">
        {t.socialHeading}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:gap-2.5">
        {REDES_SOCIAIS_YOKO.map((rede) => (
          <a
            key={rede.id}
            href={rede.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex min-h-[40px] items-center justify-center gap-2 rounded-2xl border-0 bg-white/14 px-3 py-2 text-xs font-medium text-white backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:text-[#1b62ae] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fcbb31] md:justify-start"
          >
            <i
              className={`bi ${rede.iconeBi} shrink-0 text-sm transition-transform duration-200 group-hover:scale-110`}
              aria-hidden="true"
            />
            <span className="truncate">{rede.handle}</span>
          </a>
        ))}
      </div>
    </div>
  );

  if (modoDashboardAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <Suspense
          fallback={
            <div className="flex min-h-screen items-center justify-center bg-[#f6f9fc] text-sm font-medium text-[#475569] dark:bg-[#0b1220] dark:text-[#cbd5e1]">
              Carregando painel...
            </div>
          }
        >
          <AdminDashboard onVoltarSite={handleVoltarParaVotacao} />
        </Suspense>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div
        id="topo"
        className="relative min-h-screen overflow-x-clip bg-[#f6f9fc] text-[#0f172a] transition-colors duration-200 dark:bg-[#0b1220] dark:text-[#f8fafc]"
      >
        {/* Fundo Vivo: Orbes de luz difusa harmonizados com a paleta do mascote */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div className="orb-float-a absolute -left-24 top-16 h-[380px] w-[380px] rounded-full bg-[#1b62ae]/[0.08] blur-[115px] dark:bg-[#2575cc]/[0.18] sm:h-[460px] sm:w-[460px]" />
          <div className="orb-float-b absolute -right-20 top-[34%] h-[340px] w-[340px] rounded-full bg-[#fcbb31]/[0.1] blur-[120px] dark:bg-[#fcbb31]/[0.08] sm:h-[440px] sm:w-[440px]" />
          <div className="orb-float-c absolute bottom-12 left-[22%] h-[320px] w-[320px] rounded-full bg-[#77a941]/[0.08] blur-[120px] dark:bg-[#77a941]/[0.1] sm:h-[400px] sm:w-[400px]" />
        </div>

        {/* Cabeçalho fixo com progresso, player Bootstrap Icons, idioma e tema */}
        <Header
          totalCategorias={categorias.length}
          categoriasVotadas={categoriasVotadasCount}
          isDark={isDark}
          idioma={idioma}
          t={t}
          onToggleTheme={() => {
            temaAlteradoManualmenteRef.current = true;
            setIsDark((prev) => !prev);
          }}
          onChangeIdioma={setIdioma}
          onIrParaProximaPendente={handleIrParaProximaPendente}
        />

        <main className="relative z-10">
          {/* Hero limpo: badge amarelo (#fcbb31 + texto #0f172a), título, subtítulo curto, botão azul e mascote na altura do título */}
          <section className="pb-5 pt-2 sm:pb-7 sm:pt-8 lg:pb-8 lg:pt-6">
            <div className="mx-auto max-w-[980px] px-4 sm:px-6">
              <div className="flex flex-row items-center justify-center gap-2 sm:gap-8 lg:gap-12">
                <div className="min-w-0 max-w-xl text-left">
                  <motion.div
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <span className="inline-flex items-center whitespace-nowrap rounded-full border-0 bg-[#fcbb31] px-2.5 py-1 text-[9.5px] font-bold tracking-[0.12em] text-[#0f172a] shadow-[0_6px_16px_-8px_rgba(252,187,49,0.7)] sm:px-3.5 sm:text-[11px] sm:tracking-[0.16em]">
                      {t.promotedBy}
                    </span>
                  </motion.div>

                  <h1 className="mt-2.5 font-serif text-[2.1rem] font-semibold leading-[1.04] tracking-tight text-[#0f172a] dark:text-[#f8fafc] sm:text-5xl lg:mt-1.5 lg:text-[4.25rem]">
                    <span className="block overflow-hidden">
                      <motion.span
                        initial={{ y: '105%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                        className="block"
                      >
                        Yoko Apasra
                      </motion.span>
                    </span>
                    <span className="block overflow-hidden">
                      <motion.span
                        initial={{ y: '105%', opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.7, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="block italic text-[#1b62ae] dark:text-[#60a5fa]"
                      >
                        Awards{' '}
                        <span className="font-sans text-[0.78em] font-semibold not-italic tracking-[0.02em] lining-nums">
                          2026
                        </span>
                      </motion.span>
                    </span>
                  </h1>

                  {/* Subtítulo curto de uma linha entre o título e o botão */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-2.5 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:mt-3 sm:text-base"
                  >
                    {t.heroSubtitle}
                  </motion.p>

                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="mt-4 sm:mt-5"
                  >
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.025 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.15 }}
                      onClick={() => scrollSuaveParaElemento(`categoria-${categorias[0].id}`, 0.95)}
                      className="btn-shimmer inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#1b62ae] px-6 py-2.5 text-xs font-semibold tracking-wide text-white shadow-[0_16px_36px_-10px_rgba(27,98,174,0.65)] transition-colors duration-200 hover:bg-[#144d8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#2575cc] dark:text-white dark:shadow-[0_16px_36px_-12px_rgba(37,117,204,0.5)] dark:hover:bg-[#1e63b0] dark:focus-visible:outline-[#fcbb31] whitespace-nowrap sm:min-h-[48px] sm:px-8 sm:py-3 sm:text-sm"
                    >
                      <span>{t.startVoting}</span>
                      <i className="bi bi-arrow-down text-sm" aria-hidden="true" />
                    </motion.button>
                  </motion.div>
                </div>

                {/* Mascote em destaque na altura do bloco do título, sem interferir na navegação */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.88, x: 16 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{ type: 'spring', stiffness: 240, damping: 22, delay: 0.14 }}
                  className="pointer-events-none shrink-0 select-none"
                >
                  <img
                    src="/assets/aistudio/Design_sem_nome_77b1feba.png"
                    alt="Mascote oficial do Yoko FC Brasil"
                    loading="lazy"
                    decoding="async"
                    className="runway-card-levitate h-[180px] w-auto max-w-[42vw] border-0 bg-transparent object-contain drop-shadow-[0_16px_26px_rgba(27,98,174,0.2)] sm:h-[230px] sm:max-w-none lg:h-[280px] xl:h-[310px]"
                  />
                </motion.div>
              </div>
            </div>
          </section>

          {/* 5 Categorias empilhadas com espaçamento vertical consistente (48px a 64px) */}
          <div className="space-y-2 sm:space-y-4">
            {categorias.map((categoria) => (
              <RunwayCarousel
                key={categoria.id}
                categoria={categoria}
                itemVotado={votosResolvidos[categoria.id]}
                agradecimentoAtivo={categoria.id in bannersAgradecimento}
                textoAvanco={bannersAgradecimento[categoria.id] || undefined}
                t={t}
                onVotar={handleVotar}
                onAmpliarItem={(cat, item) =>
                  setModalSelection({ categoriaId: cat.id, itemId: item.id })
                }
              />
            ))}
          </div>

          {/* Seção Final (Encerramento — sem botão de votar novamente) */}
          {votacaoConcluida && (
            <FinalSummary
              categorias={categorias}
              votos={votosResolvidos}
              t={t}
              erroEnvio={erroEnvioFirestore}
              onTentarReenviar={() => void enviarCedulaParaDestinos(votosIds)}
            />
          )}
        </main>

        {/* Rodapé com Banner + Redes da Yoko + Aviso Não Oficial + Política de Privacidade */}
        <footer className="relative z-10 pb-12 pt-10 sm:pb-16 sm:pt-14">
          <div className="mx-auto max-w-[1040px] px-4 sm:px-6">
            {idioma === 'pt' ? (
              <div className="relative overflow-hidden rounded-3xl border-0 bg-[#074EA6] shadow-[0_22px_50px_-18px_rgba(27,98,174,0.3)] dark:shadow-[0_26px_58px_-16px_rgba(0,0,0,0.72)]">
                {/* Mobile: enquadra o texto e o mascote centralizados sem o espaço vazio da esquerda; Desktop: banner completo */}
                <div className="relative aspect-[16/9] w-full overflow-hidden md:aspect-auto">
                  <img
                    src="/assets/aistudio/Banner_X_Yoko_FC_-_Op__o_1__edit_vel__49889a8a.png"
                    alt="Banner Yoko FC Brasil — Fã-clube brasileiro da Yoko Apasra Lertprasert"
                    loading="lazy"
                    decoding="async"
                    className="block h-full w-full border-0 object-cover object-right md:h-auto md:object-center"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-[#074EA6] to-transparent md:hidden"
                  />
                </div>

                {/* Redes sociais da Yoko encaixadas no espaço livre à esquerda no desktop e centralizadas abaixo no mobile */}
                <div className="bg-[#074EA6] px-5 pb-5 pt-3 md:absolute md:inset-y-0 md:left-0 md:flex md:w-[44%] md:flex-col md:justify-center md:bg-transparent md:px-7 md:py-5 lg:px-9">
                  {renderSocialLinks()}
                </div>
              </div>
            ) : (
              <div className="relative overflow-hidden rounded-3xl border-0 bg-gradient-to-r from-[#064BA2] via-[#1b62ae] to-[#131e33] p-6 text-white shadow-[0_22px_50px_-18px_rgba(27,98,174,0.34)] dark:shadow-[0_26px_58px_-16px_rgba(0,0,0,0.72)] sm:p-8 lg:px-10 lg:py-9">
                <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)_auto]">
                  {/* Lado esquerdo: Redes sociais da Yoko */}
                  <div className="order-2 md:order-1">{renderSocialLinks()}</div>

                  {/* Centro: Identidade traduzida do Yoko FC Brasil */}
                  <div className="order-1 text-center md:order-2 md:text-left">
                    <p className="text-[11px] font-medium tracking-[0.18em] text-white/85">
                      {t.bannerSubtitleLine1}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold tracking-[0.16em] text-[#fcbb31]">
                      {t.bannerSubtitleLine2}
                    </p>
                    <p className="mt-1.5 font-serif text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                      Yoko Apasra
                    </p>
                    <div className="mx-auto my-2.5 h-1 w-14 rounded-full bg-[#77a941] md:mx-0" />
                    <p className="text-xs leading-relaxed text-white/90 sm:text-sm">
                      {t.bannerTagline}
                    </p>
                  </div>

                  {/* Lado direito: Mascote do Yoko FC Brasil */}
                  <div className="hidden justify-end md:order-3 md:flex">
                    <img
                      src="/assets/aistudio/Design_sem_nome_77b1feba.png"
                      alt="Yoko FC Brasil Mascot"
                      loading="lazy"
                      decoding="async"
                      className="h-32 w-auto border-0 bg-transparent object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.3)] lg:h-36"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Aviso legal / propósito respeitoso + Breve política de privacidade (sem bordas) */}
            <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              <div className="rounded-3xl border-0 bg-white p-5 text-left shadow-[0_14px_36px_-18px_rgba(15,23,42,0.1)] dark:bg-[#131e33] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] sm:p-6">
                <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-[#1b62ae] dark:text-[#fcbb31]">
                  <i className="bi bi-info-circle-fill text-sm" aria-hidden="true" />
                  <span>{t.disclaimerTitle}</span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:text-[13px]">
                  {t.disclaimerP1Before}
                  <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                    {t.disclaimerP1Bold1}
                  </strong>
                  {t.disclaimerP1Mid}
                  <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                    {t.disclaimerP1Bold2}
                  </strong>
                  {t.disclaimerP1After}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:text-[13px]">
                  {t.disclaimerP2Before}
                  <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                    {t.disclaimerP2Bold}
                  </strong>
                  {t.disclaimerP2After}
                </p>
              </div>

              <div className="rounded-3xl border-0 bg-white p-5 text-left shadow-[0_14px_36px_-18px_rgba(15,23,42,0.1)] dark:bg-[#131e33] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.55)] sm:p-6">
                <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-[#1b62ae] dark:text-[#fcbb31]">
                  <i className="bi bi-shield-check text-sm" aria-hidden="true" />
                  <span>{t.privacyTitle}</span>
                </h3>
                <p className="mt-2.5 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:text-[13px]">
                  {t.privacyP1Before}
                  <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                    {t.privacyP1Bold}
                  </strong>
                  {t.privacyP1After}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-[#475569] dark:text-[#cbd5e1] sm:text-[13px]">
                  {t.privacyP2}
                </p>
              </div>
            </div>

            <p className="mt-6 text-center text-xs text-[#475569] dark:text-[#cbd5e1]">
              {t.footerCopyright}
            </p>
          </div>
        </footer>

        {/* Toast flutuante elegante de confirmação de voto (verde sucesso) */}
        <AnimatePresence>
          {toastMensagem && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              role="status"
              aria-live="polite"
              className="fixed bottom-5 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-md -translate-x-1/2 items-center gap-2.5 rounded-2xl border-0 bg-[#3f6212] px-4 py-3 text-xs font-semibold text-white shadow-[0_18px_40px_-10px_rgba(63,98,18,0.55)] dark:bg-[#77a941] dark:text-[#0f172a] sm:text-sm"
            >
              <i className="bi bi-check-circle-fill shrink-0 text-base" aria-hidden="true" />
              <span>{toastMensagem}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Modal em tela cheia */}
        <LookLightboxModal
          isOpen={Boolean(modalItem)}
          categoria={modalCategoria}
          item={modalItem}
          itemVotadoNaCategoria={modalCategoria ? votosResolvidos[modalCategoria.id] : undefined}
          t={t}
          onClose={() => setModalSelection(null)}
          onVotar={handleVotar}
        />
      </div>
    </MotionConfig>
  );
}
