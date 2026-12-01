import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { AnimatePresence, motion } from 'motion/react';
import { CATEGORIAS } from '../data/votacaoData';
import {
  ADMIN_EMAIL,
  FIREBASE_PROJECT_ID,
  FIRESTORE_DATABASE_ID,
  auth,
  entrarAdminGoogle,
  isVerifiedAdminUser,
  listarCedulasAdmin,
  sairAdmin,
  type BallotRecord,
} from '../firebase';

interface AdminResultsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIA_CAMPO_MAP: Record<
  string,
  keyof Pick<
    BallotRecord,
    'melhorLook' | 'melhorMaquiagem' | 'melhorPenteado' | 'melhorEvento' | 'melhorFotoCasual'
  >
> = {
  'melhor-look': 'melhorLook',
  'melhor-maquiagem': 'melhorMaquiagem',
  'melhor-penteado': 'melhorPenteado',
  'melhor-evento': 'melhorEvento',
  'melhor-foto-casual': 'melhorFotoCasual',
};

function escaparCsv(valor: string): string {
  const normalizado = /^[=+\-@\t\r]/.test(valor) ? `'${valor}` : valor;
  const seguro = normalizado.replace(/"/g, '""');
  return `"${seguro}"`;
}

export function AdminResultsModal({ isOpen, onClose }: AdminResultsModalProps) {
  const [user, setUser] = useState<User | null>(auth.currentUser);
  const [authPronto, setAuthPronto] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [autenticando, setAutenticando] = useState(false);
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

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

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
      if (msg.includes("Free daily read units per project (free tier database)")) {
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
    if (isOpen && authPronto && isAdmin) {
      void carregarApuracao();
    }
  }, [isOpen, authPronto, isAdmin, carregarApuracao]);

  const tituloPorItemId = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const cat of CATEGORIAS) {
      for (const item of cat.itens) {
        mapa.set(item.id, item.titulo.pt);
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
        .map(([itemId, votos]) => ({
          itemId,
          titulo: tituloPorItemId.get(itemId) ?? itemId,
          votos,
          percentual: total > 0 ? Math.round((votos / total) * 1000) / 10 : 0,
        }))
        .sort((a, b) => b.votos - a.votos);

      return {
        id: cat.id,
        numero: cat.numero,
        nome: cat.nome.pt,
        ranking,
      };
    });
  }, [cedulas, tituloPorItemId]);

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
    setErro(null);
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
      tituloPorItemId.get(c.melhorLook) ?? c.melhorLook,
      c.melhorMaquiagem,
      tituloPorItemId.get(c.melhorMaquiagem) ?? c.melhorMaquiagem,
      c.melhorPenteado,
      tituloPorItemId.get(c.melhorPenteado) ?? c.melhorPenteado,
      c.melhorEvento,
      tituloPorItemId.get(c.melhorEvento) ?? c.melhorEvento,
      c.melhorFotoCasual,
      tituloPorItemId.get(c.melhorFotoCasual) ?? c.melhorFotoCasual,
    ]);

    const conteudoCsv =
      '\uFEFF' +
      [cabecalho, ...linhas].map((linha) => linha.map(escaparCsv).join(',')).join('\r\n');

    const blob = new Blob([conteudoCsv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `yoko-apasra-awards-2026-votos-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const upgradeUrl = `https://console.firebase.google.com/project/${FIREBASE_PROJECT_ID}/firestore/databases/${FIRESTORE_DATABASE_ID}/data?openUpgradeDialog=true`;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1220]/80 p-3 backdrop-blur-md sm:p-6"
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel de apuração"
            style={{ position: 'fixed', top: '18px', right: '18px', zIndex: 99999 }}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-[#1b62ae] shadow-lg transition-transform duration-200 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fcbb31]"
          >
            <i className="bi bi-x-lg text-base" aria-hidden="true" />
          </button>

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-5 text-[#0f172a] shadow-2xl dark:bg-[#131e33] dark:text-[#f8fafc] sm:p-7"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 pb-4 dark:border-white/10">
              <div>
                <span className="inline-flex items-center rounded-full bg-[#fcbb31] px-2.5 py-0.5 text-[10px] font-bold tracking-[0.14em] text-[#0f172a]">
                  ACESSO RESTRITO · YOKO FC BRASIL
                </span>
                <h2
                  id="admin-modal-title"
                  className="mt-1.5 font-serif text-2xl font-semibold text-[#0f172a] dark:text-[#f8fafc]"
                >
                  Apuração de Votos{' '}
                  <span className="font-sans text-[0.88em] font-semibold lining-nums">2026</span>
                </h2>
              </div>

              {user && (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#475569] dark:text-[#cbd5e1]">{user.email}</span>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-slate-100 px-3.5 py-1.5 text-xs font-semibold text-[#0f172a] transition-colors hover:bg-slate-200 dark:bg-white/10 dark:text-[#f8fafc] dark:hover:bg-white/20"
                  >
                    <i className="bi bi-box-arrow-right" aria-hidden="true" />
                    <span>Sair</span>
                  </button>
                </div>
              )}
            </div>

            {!user ? (
              <div className="py-10 text-center">
                <p className="mx-auto max-w-md text-sm leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                  Faça login com a conta Google autorizada da organização para visualizar a contagem
                  em tempo real e baixar a planilha de votos (.csv).
                </p>
                <button
                  type="button"
                  disabled={autenticando}
                  onClick={handleLogin}
                  className="mt-5 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2.5 rounded-full border-0 bg-[#1b62ae] px-7 py-2.5 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#144d8a] disabled:opacity-60 dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
                >
                  <i className="bi bi-google text-base" aria-hidden="true" />
                  <span>{autenticando ? 'Entrando...' : 'Entrar com Google (Admin)'}</span>
                </button>
                {erro && <p className="mt-3 text-xs font-medium text-red-600 dark:text-red-400">{erro}</p>}
              </div>
            ) : !isAdmin ? (
              <div className="py-10 text-center">
                <p className="text-sm font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                  Esta conta não tem permissão de administrador.
                </p>
                <p className="mt-1.5 text-xs text-[#475569] dark:text-[#cbd5e1]">
                  Entre com o e-mail autorizado ({ADMIN_EMAIL}) para acessar a apuração.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#f6f9fc] p-4 dark:bg-[#0b1220]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#475569] dark:text-[#cbd5e1]">
                      Total de votações completas registradas
                    </p>
                    <p className="mt-0.5 font-sans text-3xl font-bold text-[#1b62ae] lining-nums dark:text-[#60a5fa]">
                      {cedulas.length.toLocaleString('pt-BR')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={carregando}
                      onClick={() => void carregarApuracao()}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-white px-4 py-2 text-xs font-semibold text-[#1b62ae] shadow-sm transition-colors hover:bg-[#e8f0fa] disabled:opacity-60 dark:bg-[#131e33] dark:text-[#f8fafc] dark:hover:bg-[#1a2942]"
                    >
                      <i className="bi bi-arrow-clockwise" aria-hidden="true" />
                      <span>{carregando ? 'Atualizando...' : 'Atualizar'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={cedulas.length === 0}
                      onClick={handleExportarCsv}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[#1b62ae] px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#144d8a] disabled:opacity-50 dark:bg-[#2575cc] dark:hover:bg-[#1e63b0]"
                    >
                      <i className="bi bi-file-earmark-spreadsheet-fill" aria-hidden="true" />
                      <span>Baixar Planilha (.csv)</span>
                    </button>
                  </div>
                </div>

                {erro && (
                  <div className="rounded-2xl bg-red-50 p-3.5 text-xs text-red-700 dark:bg-red-950/40 dark:text-red-300">
                    <p>{erro}</p>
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {apuracaoPorCategoria.map((cat) => (
                    <div
                      key={cat.id}
                      className="rounded-2xl bg-[#f6f9fc] p-4 dark:bg-[#0b1220]"
                    >
                      <p className="text-[11px] font-bold tracking-wider text-[#1b62ae] dark:text-[#fcbb31]">
                        {cat.numero} · {cat.nome}
                      </p>
                      <div className="mt-3 space-y-2.5">
                        {cat.ranking.map((item, idx) => (
                          <div key={item.itemId}>
                            <div className="flex items-baseline justify-between gap-2 text-xs">
                              <span className="truncate font-semibold text-[#0f172a] dark:text-[#f8fafc]">
                                {idx === 0 && item.votos > 0 ? '★ ' : ''}
                                {item.titulo}
                              </span>
                              <span className="shrink-0 font-sans font-bold text-[#475569] lining-nums dark:text-[#cbd5e1]">
                                {item.votos} ({item.percentual}%)
                              </span>
                            </div>
                            <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  idx === 0 && item.votos > 0
                                    ? 'bg-[#fcbb31]'
                                    : 'bg-[#1b62ae] dark:bg-[#2575cc]'
                                }`}
                                style={{ width: `${item.percentual}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
