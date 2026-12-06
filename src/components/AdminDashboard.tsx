import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { motion } from 'motion/react';
import { CATEGORIAS } from '../data/votacaoData';
import type { Idioma } from '../i18n/translations';
import {
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  auth,
  entrarAdminGoogle,
  isVerifiedAdminUser,
  listarCedulasAdmin,
  sairAdmin,
  zerarCedulasAdmin,
  type BallotRecord,
} from '../firebase';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminDashboardProps {
  onVoltarSite: () => void;
}

type BallotChoiceKey = keyof Pick<
  BallotRecord,
  'melhorLook' | 'melhorMaquiagem' | 'melhorPenteado' | 'melhorEvento' | 'melhorFotoCasual'
>;

const CATEGORIA_CAMPO_MAP: Record<string, BallotChoiceKey> = {
  'melhor-look': 'melhorLook',
  'melhor-maquiagem': 'melhorMaquiagem',
  'melhor-penteado': 'melhorPenteado',
  'melhor-evento': 'melhorEvento',
  'melhor-foto-casual': 'melhorFotoCasual',
};

const IDIOMA_LABELS: Record<Idioma, string> = {
  pt: 'Português',
  en: 'English',
  es: 'Español',
  th: 'ภาษาไทย',
};

function escaparCsv(valor: string): string {
  const normalizado = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  const seguro = normalizado.replace(/"/g, '""');
  return `"${seguro}"`;
}

function formatarDataHoraPt(iso: string): string {
  if (!iso) return '—';
  try {
    const dt = new Date(iso);
    return dt.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

export default function AdminDashboard({ onVoltarSite }: AdminDashboardProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authPronto, setAuthPronto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [autenticando, setAutenticando] = useState(false);
  const [zerando, setZerando] = useState(false);
  const [confirmarZerar, setConfirmarZerar] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [erroCotaLeitura, setErroCotaLeitura] = useState(false);
  const [cedulas, setCedulas] = useState<BallotRecord[]>([]);

  const isAdmin = isVerifiedAdminUser(user);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthPronto(true);
    });
    return () => unsubscribe();
  }, []);

  const carregarApuracao = useCallback(async () => {
    if (!isVerifiedAdminUser(auth.currentUser)) return;
    setCarregando(true);
    setErro(null);
    setErroCotaLeitura(false);

    try {
      const lista = await listarCedulasAdmin();
      setCedulas(lista);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('Free daily read units per project (free tier database)')) {
        setErroCotaLeitura(true);
        setErro('A cota gratuita diária de leituras do Firestore foi atingida. Ela será renovada amanhã.');
      } else if (msg.includes('Quota exceeded')) {
        setErro('A cota diária gratuita do Firestore foi atingida e será renovada amanhã.');
      } else {
        setErro('Não foi possível carregar os votos agora. Verifique sua conexão e tente novamente.');
      }
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (authPronto && isAdmin) {
      void carregarApuracao();
    }
  }, [authPronto, isAdmin, carregarApuracao]);

  const itemPorId = useMemo(() => {
    const mapa = new Map<
      string,
      { titulo: string; evento: string; imagem: string; imagemAlt: string }
    >();
    for (const cat of CATEGORIAS) {
      for (const item of cat.itens) {
        mapa.set(item.id, {
          titulo: item.titulo.pt,
          evento: item.evento.pt,
          imagem: item.imagem,
          imagemAlt: item.imagemAlt,
        });
      }
    }
    return mapa;
  }, []);

  const apuracaoPorCategoria = useMemo(() => {
    const total = cedulas.length;

    return CATEGORIAS.map((cat) => {
      const campo = CATEGORIA_CAMPO_MAP[cat.id];
      const contagem = new Map<string, number>();

      for (const item of cat.itens) {
        contagem.set(item.id, 0);
      }

      for (const cedula of cedulas) {
        const escolhidoId = campo ? cedula[campo] : '';
        if (!escolhidoId) continue;
        contagem.set(escolhidoId, (contagem.get(escolhidoId) ?? 0) + 1);
      }

      const ranking = Array.from(contagem.entries())
        .map(([itemId, votos]) => {
          const meta = itemPorId.get(itemId);
          return {
            itemId,
            titulo: meta?.titulo ?? itemId,
            evento: meta?.evento ?? '',
            imagem: meta?.imagem ?? '',
            imagemAlt: meta?.imagemAlt ?? itemId,
            votos,
            percentual: total > 0 ? Math.round((votos / total) * 1000) / 10 : 0,
          };
        })
        .sort((a, b) => b.votos - a.votos);

      const lider = ranking[0] && ranking[0].votos > 0 ? ranking[0] : null;

      return {
        id: cat.id,
        numero: cat.numero,
        nome: cat.nome.pt,
        lider,
        ranking,
      };
    });
  }, [cedulas, itemPorId]);

  const distribuicaoIdiomas = useMemo(() => {
    const total = cedulas.length;
    const counts: Record<Idioma, number> = { pt: 0, en: 0, es: 0, th: 0 };
    for (const c of cedulas) {
      counts[c.idioma] = (counts[c.idioma] ?? 0) + 1;
    }
    return (['pt', 'en', 'es', 'th'] as Idioma[]).map((code) => ({
      code,
      label: IDIOMA_LABELS[code],
      votos: counts[code],
      percentual: total > 0 ? Math.round((counts[code] / total) * 1000) / 10 : 0,
    }));
  }, [cedulas]);

  const ultimoVotoIso = cedulas[0]?.createdAtIso ?? '';

  const handleLogin = async () => {
    setAutenticando(true);
    setErro(null);
    try {
      await entrarAdminGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (!msg.includes('popup-closed-by-user')) {
        setErro('Não foi possível concluir o login com o Google.');
      }
    } finally {
      setAutenticando(false);
    }
  };

  const handleLogout = async () => {
    await sairAdmin();
    setCedulas([]);
    setConfirmarZerar(false);
    setMensagemSucesso(null);
    setErro(null);
  };

  const handleZerarVotacao = async () => {
    if (cedulas.length === 0 || zerando) return;
    setZerando(true);
    setErro(null);
    setMensagemSucesso(null);

    try {
      const ids = cedulas.map((c) => c.id);
      const apagados = await zerarCedulasAdmin(ids);
      setCedulas([]);
      setConfirmarZerar(false);
      setMensagemSucesso(`${apagados} registro(s) apagado(s) com sucesso. A votação foi zerada.`);
    } catch {
      setErro('Não foi possível zerar os votos agora. Tente novamente.');
    } finally {
      setZerando(false);
    }
  };

  const handleExportarCsv = () => {
    const cabecalho = [
      'ID',
      'DataHora_ISO',
      'Idioma',
      'MelhorLook_ID',
      'MelhorLook_Titulo',
      'MelhorMaquiagem_ID',
      'MelhorMaquiagem_Titulo',
      'MelhorPenteado_ID',
      'MelhorPenteado_Titulo',
      'MelhorEvento_ID',
      'MelhorEvento_Titulo',
      'MelhorFotoCasual_ID',
      'MelhorFotoCasual_Titulo',
    ];

    const linhas = cedulas.map((c) => [
      c.id,
      c.createdAtIso,
      c.idioma,
      c.melhorLook,
      itemPorId.get(c.melhorLook)?.titulo ?? c.melhorLook,
      c.melhorMaquiagem,
      itemPorId.get(c.melhorMaquiagem)?.titulo ?? c.melhorMaquiagem,
      c.melhorPenteado,
      itemPorId.get(c.melhorPenteado)?.titulo ?? c.melhorPenteado,
      c.melhorEvento,
      itemPorId.get(c.melhorEvento)?.titulo ?? c.melhorEvento,
      c.melhorFotoCasual,
      itemPorId.get(c.melhorFotoCasual)?.titulo ?? c.melhorFotoCasual,
    ]);

    const conteudoCsv =
      '\uFEFF' +
      [cabecalho, ...linhas].map((linha) => linha.map(escaparCsv).join(',')).join('\r\n');

    const blob = new Blob([conteudoCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yoko-apasra-awards-2026-apuracao-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

  return (
    <div className="min-h-screen bg-[#f6f9fc] text-[#0f172a] transition-colors duration-200 dark:bg-[#0b1220] dark:text-[#f8fafc]">
      {/* Barra superior do Dashboard */}
      <header className="sticky top-0 z-30 bg-white/90 shadow-[0_8px_30px_-14px_rgba(15,23,42,0.12)] backdrop-blur-md dark:bg-[#131e33]/92 dark:shadow-[0_12px_32px_-12px_rgba(0,0,0,0.65)]">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <img
              src="/assets/aistudio/Design_sem_nome_77b1feba.png"
              alt="Yoko FC Brasil"
              className="h-10 w-auto object-contain"
            />
            <div>
              <span className="inline-flex items-center rounded-full bg-[#fcbb31] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#0f172a]">
                DASHBOARD PRIVADO · FIREBASE
              </span>
              <h1 className="mt-0.5 font-serif text-lg font-semibold leading-tight text-[#0f172a] dark:text-[#f8fafc] sm:text-xl">
                Yoko Apasra Awards{' '}
                <span className="font-sans text-[0.88em] font-semibold lining-nums">2026</span>
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user && (
              <span className="hidden text-xs font-medium text-[#475569] dark:text-[#cbd5e1] sm:inline">
                {user.email}
              </span>
            )}
            {user && (
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-slate-200 dark:bg-white/10 dark:text-[#f8fafc] dark:hover:bg-white/20"
              >
                <i className="bi bi-box-arrow-right" aria-hidden="true" />
                <span>Sair</span>
              </button>
            )}
            <button
              type="button"
              onClick={onVoltarSite}
              className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[#1b62ae] px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#144d8a] dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
            >
              <i className="bi bi-arrow-left" aria-hidden="true" />
              <span>Ir para votação</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-4 py-6 sm:px-6 sm:py-10">
        {!authPronto ? (
          <div className="rounded-3xl bg-white p-12 text-center shadow-sm dark:bg-[#131e33]">
            <p className="text-sm font-medium text-[#475569] dark:text-[#cbd5e1]">
              Verificando sessão...
            </p>
          </div>
        ) : !user ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-[0_22px_50px_-18px_rgba(27,98,174,0.22)] dark:bg-[#131e33] dark:shadow-[0_24px_56px_-18px_rgba(0,0,0,0.7)] sm:p-10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1b62ae]/10 text-2xl text-[#1b62ae] dark:bg-[#2575cc]/20 dark:text-[#fcbb31]">
              <i className="bi bi-shield-lock-fill" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#0f172a] dark:text-[#f8fafc]">
              Acesso Restrito à Apuração
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
              Faça login com a conta Google autorizada da organização para visualizar o ranking ao
              vivo direto do Firebase, exportar a planilha (.csv) ou zerar votos de teste.
            </p>
            <button
              type="button"
              disabled={autenticando}
              onClick={() => void handleLogin()}
              className="mt-6 inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 bg-[#1b62ae] px-7 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(27,98,174,0.6)] transition-colors hover:bg-[#144d8a] disabled:opacity-60 dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
            >
              <i className="bi bi-google text-base" aria-hidden="true" />
              <span>{autenticando ? 'Entrando...' : 'Entrar com Google (Admin)'}</span>
            </button>
            {erro && (
              <p className="mt-4 text-xs font-medium text-red-600 dark:text-red-400">{erro}</p>
            )}
          </motion.div>
        ) : !isAdmin ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="mx-auto max-w-lg rounded-3xl bg-white p-8 text-center shadow-lg dark:bg-[#131e33] sm:p-10"
          >
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-2xl text-red-600 dark:bg-red-950/50 dark:text-red-400">
              <i className="bi bi-lock-fill" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-serif text-xl font-semibold text-[#0f172a] dark:text-[#f8fafc]">
              Acesso não autorizado
            </h2>
            <p className="mt-2 text-sm text-[#475569] dark:text-[#cbd5e1]">
              Entre com a conta Google autorizada da organização para visualizar a apuração.
            </p>
          </motion.div>
        ) : (
          <div className="space-y-6">
            {/* Barra de ações + KPIs principais */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="rounded-3xl bg-white p-5 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.12)] dark:bg-[#131e33] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#cbd5e1]">
                  Total de votações completas
                </p>
                <p className="mt-1.5 font-sans text-4xl font-bold text-[#1b62ae] lining-nums dark:text-[#60a5fa]">
                  {cedulas.length.toLocaleString('pt-BR')}
                </p>
                <p className="mt-2 text-xs text-[#475569] dark:text-[#cbd5e1]">
                  Último voto:{' '}
                  <strong className="text-[#0f172a] dark:text-[#f8fafc]">
                    {formatarDataHoraPt(ultimoVotoIso)}
                  </strong>
                </p>
              </div>

              <div className="rounded-3xl bg-white p-5 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.12)] dark:bg-[#131e33] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#cbd5e1]">
                  Votos por idioma
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2.5">
                  {distribuicaoIdiomas.map((item) => (
                    <div
                      key={item.code}
                      className="rounded-2xl bg-[#f6f9fc] px-3 py-2 dark:bg-[#0b1220]"
                    >
                      <div className="flex items-baseline justify-between gap-1 text-xs">
                        <span className="font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                          {item.label}
                        </span>
                        <span className="font-sans font-bold text-[#1b62ae] lining-nums dark:text-[#fcbb31]">
                          {item.votos}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-[#475569] lining-nums dark:text-[#cbd5e1]">
                        {item.percentual}%
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-3xl bg-white p-5 shadow-[0_14px_36px_-18px_rgba(15,23,42,0.12)] dark:bg-[#131e33] dark:shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)] sm:p-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#cbd5e1]">
                  Ações rápidas
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={carregando}
                    onClick={() => void carregarApuracao()}
                    className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-[#edf3fa] px-4 py-2 text-xs font-semibold text-[#1b62ae] transition-colors hover:bg-[#dce8f7] disabled:opacity-60 dark:bg-white/10 dark:text-[#f8fafc] dark:hover:bg-white/20"
                  >
                    <i className="bi bi-arrow-clockwise" aria-hidden="true" />
                    <span>{carregando ? 'Atualizando...' : 'Atualizar'}</span>
                  </button>

                  <button
                    type="button"
                    disabled={cedulas.length === 0}
                    onClick={handleExportarCsv}
                    className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-[#1b62ae] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#144d8a] disabled:opacity-50 dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
                  >
                    <i className="bi bi-file-earmark-spreadsheet-fill" aria-hidden="true" />
                    <span>Exportar CSV</span>
                  </button>
                </div>

                {!confirmarZerar ? (
                  <button
                    type="button"
                    disabled={cedulas.length === 0 || zerando}
                    onClick={() => setConfirmarZerar(true)}
                    className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border-0 bg-red-50 px-4 py-1.5 text-xs font-semibold text-red-700 transition-colors hover:bg-red-100 disabled:opacity-45 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70"
                  >
                    <i className="bi bi-trash3-fill" aria-hidden="true" />
                    <span>Zerar votação no Firebase</span>
                  </button>
                ) : (
                  <div className="rounded-2xl bg-red-50 p-3 dark:bg-red-950/50">
                    <p className="text-[11px] font-semibold text-red-800 dark:text-red-200">
                      Apagar permanentemente {cedulas.length} votação(ões) do Firebase?
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        disabled={zerando}
                        onClick={() => void handleZerarVotacao()}
                        className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center rounded-full border-0 bg-red-600 px-3 py-1 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                      >
                        {zerando ? 'Apagando...' : 'Confirmar exclusão'}
                      </button>
                      <button
                        type="button"
                        disabled={zerando}
                        onClick={() => setConfirmarZerar(false)}
                        className="inline-flex min-h-[34px] flex-1 cursor-pointer items-center justify-center rounded-full border-0 bg-white px-3 py-1 text-xs font-semibold text-[#0f172a] hover:bg-slate-100 dark:bg-white/10 dark:text-[#f8fafc]"
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {mensagemSucesso && (
              <div className="flex items-center gap-2 rounded-2xl bg-[rgba(119,169,65,0.16)] px-4 py-3 text-xs font-semibold text-[#3f6212] dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e]">
                <i className="bi bi-check-circle-fill text-sm" aria-hidden="true" />
                <span>{mensagemSucesso}</span>
              </div>
            )}

            {erro && (
              <div className="rounded-2xl bg-red-50 p-4 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
                <p className="font-medium">{erro}</p>
                {erroCotaLeitura && (
                  <a
                    href={upgradeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-block font-semibold underline"
                  >
                    Abrir console do Firestore
                  </a>
                )}
              </div>
            )}

            {/* Cards visuais das 5 categorias */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
              {apuracaoPorCategoria.map((cat) => (
                <section
                  key={cat.id}
                  className="rounded-3xl bg-white p-5 shadow-[0_16px_40px_-18px_rgba(15,23,42,0.12)] dark:bg-[#131e33] dark:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.62)] sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-4">
                    <div>
                      <p className="text-xs font-bold tracking-widest text-[#1b62ae] dark:text-[#fcbb31]">
                        {cat.numero} · {cat.nome}
                      </p>
                      <p className="mt-0.5 text-xs text-[#475569] dark:text-[#cbd5e1]">
                        {cat.lider
                          ? `Na liderança: ${cat.lider.titulo}`
                          : 'Ainda sem votos registrados'}
                      </p>
                    </div>
                    {cat.lider && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fcbb31] px-2.5 py-1 text-[11px] font-bold text-[#0f172a]">
                        <i className="bi bi-trophy-fill text-[10px]" aria-hidden="true" />
                        <span>{cat.lider.percentual}%</span>
                      </span>
                    )}
                  </div>

                  {/* Ranking visual com foto de cada indicado */}
                  <div className="space-y-3">
                    {cat.ranking.map((item, idx) => {
                      const ehLider = idx === 0 && item.votos > 0;
                      return (
                        <div
                          key={item.itemId}
                          className={`flex items-center gap-3 rounded-2xl p-2.5 transition-colors ${
                            ehLider
                              ? 'bg-[#fcbb31]/12 dark:bg-[#fcbb31]/10'
                              : 'bg-[#f6f9fc] dark:bg-[#0b1220]'
                          }`}
                        >
                          <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-xl bg-slate-200 dark:bg-slate-800">
                            {item.imagem && (
                              <ImageWithFallback
                                src={item.imagem}
                                alt={item.imagemAlt}
                                title={item.titulo}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            )}
                            <span
                              className={`absolute left-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                                ehLider
                                  ? 'bg-[#fcbb31] text-[#0f172a]'
                                  : 'bg-[#0f172a]/75 text-white'
                              }`}
                            >
                              {idx + 1}
                            </span>
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline justify-between gap-2">
                              <p className="truncate text-xs font-semibold text-[#0f172a] dark:text-[#f8fafc] sm:text-sm">
                                {item.titulo}
                              </p>
                              <span className="shrink-0 font-sans text-xs font-bold text-[#0f172a] lining-nums dark:text-[#f8fafc]">
                                {item.votos}{' '}
                                <span className="font-semibold text-[#475569] dark:text-[#cbd5e1]">
                                  ({item.percentual}%)
                                </span>
                              </span>
                            </div>

                            {item.evento && (
                              <p className="truncate text-[11px] text-[#475569] dark:text-[#cbd5e1]">
                                {item.evento}
                              </p>
                            )}

                            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200/90 dark:bg-white/10">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${
                                  ehLider
                                    ? 'bg-[#fcbb31]'
                                    : 'bg-[#1b62ae] dark:bg-[#2575cc]'
                                }`}
                                style={{ width: `${item.percentual}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
