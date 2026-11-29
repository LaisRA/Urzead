import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { CategoriaVotacao, ItemVotacao } from '../data/votacaoData';
import type { UITranslations } from '../i18n/translations';
import { gerarImagemEscolhasBlob } from '../utils/shareCardImage';
import { ImageWithFallback } from './ImageWithFallback';

interface FinalSummaryProps {
  categorias: CategoriaVotacao[];
  votos: Record<string, ItemVotacao>;
  t: UITranslations;
  erroEnvio?: boolean;
  onTentarReenviar?: () => void;
}

async function copiarParaAreaDeTransferencia(texto: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(texto);
      return true;
    } catch {
      // Continua para o fallback abaixo
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function encurtarNomeCategoria(nome: string): string {
  const limpo = nome
    .replace(/^(MELHOR|BEST|MEJOR)\s+/i, '')
    .replace(/ยอดเยี่ยม$/u, '')
    .trim();

  if (!limpo) return nome;
  if (/^[A-ZÀ-Ý\s-]+$/.test(limpo)) {
    return limpo.charAt(0).toUpperCase() + limpo.slice(1).toLowerCase();
  }
  return limpo;
}

function renderizarTituloComAno(titulo: string) {
  const partes = titulo.split(/(2026)/);
  return partes.map((parte, idx) =>
    parte === '2026' ? (
      <span
        key={idx}
        className="font-sans text-[0.88em] font-semibold tracking-normal lining-nums"
      >
        2026
      </span>
    ) : (
      parte
    )
  );
}

export function FinalSummary({
  categorias,
  votos,
  t,
  erroEnvio = false,
  onTentarReenviar,
}: FinalSummaryProps) {
  const [copiado, setCopiado] = useState(false);
  const [gerandoImagem, setGerandoImagem] = useState(false);
  const [imagemSalva, setImagemSalva] = useState(false);
  const copyTimerRef = useRef<number | null>(null);
  const imageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (imageTimerRef.current !== null) window.clearTimeout(imageTimerRef.current);
    };
  }, []);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const textoSemUrl = useMemo(() => {
    const linhasEscolhas = categorias
      .map((cat) => {
        const escolha = votos[cat.id];
        return escolha ? `• ${encurtarNomeCategoria(cat.nome)}: ${escolha.titulo}` : null;
      })
      .filter((linha): linha is string => Boolean(linha));

    return [t.shareIntro, ...linhasEscolhas].join('\n');
  }, [categorias, votos, t.shareIntro]);

  const textoCompartilhamento = useMemo(
    () => `${textoSemUrl}\n${t.shareCallToAction} ${shareUrl}`.trim(),
    [textoSemUrl, t.shareCallToAction, shareUrl]
  );

  const xShareHref = `https://x.com/intent/tweet?text=${encodeURIComponent(
    `${textoSemUrl}\n${t.shareCallToAction}`
  )}&url=${encodeURIComponent(shareUrl)}`;

  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(textoCompartilhamento)}`;

  const mostrarFeedbackCopiado = () => {
    setCopiado(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setCopiado(false);
    }, 3000);
  };

  const mostrarFeedbackImagemSalva = () => {
    setImagemSalva(true);
    if (imageTimerRef.current !== null) {
      window.clearTimeout(imageTimerRef.current);
    }
    imageTimerRef.current = window.setTimeout(() => {
      setImagemSalva(false);
    }, 3000);
  };

  const baixarBlobImagem = (blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'yoko-apasra-awards-2026-escolhas.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const copiarImagemParaAreaDeTransferencia = async (blob: Blob): Promise<boolean> => {
    if (
      typeof navigator !== 'undefined' &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== 'undefined'
    ) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        return true;
      } catch {
        return false;
      }
    }
    return false;
  };

  const handleCompartilhar = async () => {
    if (gerandoImagem) return;
    setGerandoImagem(true);

    try {
      const blob = await gerarImagemEscolhasBlob(categorias, votos, t);
      const file = new File([blob], 'yoko-apasra-awards-2026-escolhas.png', {
        type: 'image/png',
      });

      if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
        const shareDataWithFile: ShareData = {
          title: 'Yoko Apasra Awards 2026',
          text: textoCompartilhamento,
          files: [file],
        };

        if (typeof navigator.canShare === 'function' && navigator.canShare(shareDataWithFile)) {
          try {
            await navigator.share(shareDataWithFile);
            return;
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') {
              return;
            }
          }
        }

        try {
          baixarBlobImagem(blob);
          mostrarFeedbackImagemSalva();
          await navigator.share({
            title: 'Yoko Apasra Awards 2026',
            text: `${textoSemUrl}\n${t.shareCallToAction}`,
            url: shareUrl,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
        }
      }

      // Desktop / navegadores sem Web Share: salva a foto PNG e copia também para facilitar colar no X
      baixarBlobImagem(blob);
      await copiarImagemParaAreaDeTransferencia(blob);
      mostrarFeedbackImagemSalva();
    } catch {
      const ok = await copiarParaAreaDeTransferencia(textoCompartilhamento);
      if (ok) {
        mostrarFeedbackCopiado();
      }
    } finally {
      setGerandoImagem(false);
    }
  };

  const handleBaixarFoto = async () => {
    if (gerandoImagem) return;
    setGerandoImagem(true);
    try {
      const blob = await gerarImagemEscolhasBlob(categorias, votos, t);
      baixarBlobImagem(blob);
      await copiarImagemParaAreaDeTransferencia(blob);
      mostrarFeedbackImagemSalva();
    } finally {
      setGerandoImagem(false);
    }
  };

  const handleCopiar = async () => {
    const ok = await copiarParaAreaDeTransferencia(textoCompartilhamento);
    if (ok) {
      mostrarFeedbackCopiado();
    }
  };

  return (
    <motion.section
      id="encerramento"
      aria-labelledby="titulo-encerramento"
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
      className="relative scroll-mt-[88px] bg-[#edf3fa]/80 py-3.5 dark:bg-[#0e1729] sm:scroll-mt-[96px] sm:py-16 lg:py-20"
    >
      <div className="mx-auto max-w-[1140px] px-3 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <div className="flex items-center justify-center gap-2 sm:flex-col sm:gap-3">
            <div className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-0 bg-[rgba(119,169,65,0.18)] text-xs text-[#3f6212] shadow-[0_8px_20px_-8px_rgba(119,169,65,0.45)] dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e] sm:h-14 sm:w-14 sm:text-xl">
              <i className="bi bi-check-lg" aria-hidden="true" />
            </div>

            <p className="inline-flex items-center rounded-full bg-[#fcbb31] px-2.5 py-0.5 text-[9px] font-bold tracking-[0.1em] text-[#0f172a] sm:px-3.5 sm:py-1 sm:text-[11px] sm:tracking-[0.16em]">
              YOKO APASRA AWARDS 2026 · YOKO FC BRASIL
            </p>
          </div>

          <h2
            id="titulo-encerramento"
            className="mt-1.5 font-serif text-[20px] font-semibold leading-[1.15] tracking-tight text-[#0f172a] dark:text-[#f8fafc] sm:mt-3 sm:text-4xl"
          >
            {renderizarTituloComAno(t.closingTitle)}
          </h2>

          <p className="mt-1 text-[11px] leading-snug text-[#475569] dark:text-[#cbd5e1] sm:mt-3 sm:text-base sm:leading-relaxed">
            {t.closingDescription}
          </p>
        </div>

        {/* Resumo visual 2x2 compacto no celular para caber sem rolagem + 4 colunas no desktop */}
        <div className="mt-3 grid grid-cols-2 gap-2 sm:mt-10 sm:gap-5 lg:grid-cols-4">
          {categorias.map((categoria, index) => {
            const escolha = votos[categoria.id];
            if (!escolha) return null;

            const priorizarRostoCabelo =
              categoria.id === 'melhor-maquiagem' || categoria.id === 'melhor-penteado';

            return (
              <motion.div
                key={categoria.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.09,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="chosen-card-frame rounded-[17px] shadow-[0_12px_28px_-14px_rgba(27,98,174,0.2)] dark:shadow-[0_16px_34px_-14px_rgba(0,0,0,0.7)] sm:rounded-[26px] sm:shadow-[0_18px_42px_-16px_rgba(27,98,174,0.2)]"
              >
                <article className="flex h-full flex-col overflow-hidden rounded-[14px] border-0 bg-white dark:bg-[#131e33] sm:rounded-[23px]">
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 dark:bg-[#0b1220] sm:aspect-[3/4]">
                    <ImageWithFallback
                      src={escolha.imagem}
                      srcSet={escolha.imagemSrcSet}
                      sizes="(max-width: 1023px) 46vw, 260px"
                      alt={escolha.imagemAlt}
                      title={escolha.titulo}
                      loading="lazy"
                      className={`h-full w-full object-cover object-top ${
                        priorizarRostoCabelo ? 'origin-top scale-[1.18]' : ''
                      }`}
                    />

                    {/* Selo amarelo (#fcbb31) sempre com texto escuro (#0f172a) */}
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full border-0 bg-[#fcbb31] px-2 py-0.5 text-[9px] font-bold text-[#0f172a] shadow-md sm:left-3 sm:top-3 sm:gap-1.5 sm:px-3 sm:py-1 sm:text-[11px]">
                      <i className="bi bi-trophy-fill text-[8px] sm:text-[10px]" aria-hidden="true" />
                      <span>{t.winnerBadge}</span>
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col px-2 py-1.5 sm:p-5">
                    <p className="truncate text-[9px] font-semibold tracking-wider text-[#475569] dark:text-[#cbd5e1] sm:whitespace-normal sm:text-[11px]">
                      {categoria.numero} · {categoria.nome}
                    </p>
                    <h3 className="mt-0.5 line-clamp-1 font-serif text-[12px] font-semibold leading-tight text-[#0f172a] dark:text-[#f8fafc] sm:mt-1.5 sm:line-clamp-none sm:text-lg sm:leading-snug">
                      {escolha.titulo}
                    </h3>
                    <p className="mt-0.5 truncate text-[10px] font-semibold text-[#1b62ae] dark:text-[#fcbb31] sm:mt-1 sm:whitespace-normal sm:text-xs">
                      {escolha.evento}
                    </p>
                  </div>
                </article>
              </motion.div>
            );
          })}
        </div>

        {/* Barra de compartilhamento pós-votação */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="mt-3 flex flex-col items-center justify-center gap-2 sm:mt-12 sm:gap-3"
        >
          <motion.button
            type="button"
            disabled={gerandoImagem}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.15 }}
            onClick={() => void handleCompartilhar()}
            className="btn-shimmer inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-full border-0 bg-[#1b62ae] px-5 py-2 text-xs font-semibold tracking-wide text-white shadow-[0_14px_30px_-10px_rgba(27,98,174,0.62)] transition-colors duration-200 hover:bg-[#144d8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] disabled:opacity-70 dark:bg-[#2575cc] dark:text-white dark:shadow-[0_14px_30px_-12px_rgba(37,117,204,0.5)] dark:hover:bg-[#1e63b0] dark:focus-visible:outline-[#fcbb31] sm:min-h-[48px] sm:gap-2.5 sm:px-7 sm:py-3 sm:text-sm"
          >
            <i
              className={
                imagemSalva || copiado
                  ? 'bi bi-check2 text-sm sm:text-base'
                  : 'bi bi-share-fill text-xs sm:text-sm'
              }
              aria-hidden="true"
            />
            <span>
              {gerandoImagem
                ? t.generatingImage
                : imagemSalva
                  ? t.imageSaved
                  : copiado
                    ? t.shareCopied
                    : t.shareVotesButton}
            </span>
          </motion.button>

          <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
            <button
              type="button"
              disabled={gerandoImagem}
              onClick={() => void handleBaixarFoto()}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border-0 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b62ae] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] disabled:opacity-60 dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.55)] dark:hover:bg-[#1a2942] sm:min-h-[38px] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <i
                className={imagemSalva ? 'bi bi-check2 text-xs sm:text-sm' : 'bi bi-download text-[11px] sm:text-xs'}
                aria-hidden="true"
              />
              <span>{imagemSalva ? t.imageSaved : t.downloadCardImage}</span>
            </button>

            <a
              href={xShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border-0 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b62ae] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.55)] dark:hover:bg-[#1a2942] sm:min-h-[38px] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <i className="bi bi-twitter-x text-[11px] sm:text-xs" aria-hidden="true" />
              <span>{t.shareOnX}</span>
            </a>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[32px] items-center gap-1 rounded-full border-0 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b62ae] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.55)] dark:hover:bg-[#1a2942] sm:min-h-[38px] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <i className="bi bi-whatsapp text-[11px] sm:text-xs" aria-hidden="true" />
              <span>{t.shareOnWhatsApp}</span>
            </a>

            <button
              type="button"
              onClick={handleCopiar}
              className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-full border-0 bg-white px-3 py-1 text-[11px] font-semibold text-[#1b62ae] shadow-[0_6px_18px_-8px_rgba(15,23,42,0.16)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#131e33] dark:text-[#f8fafc] dark:shadow-[0_8px_22px_-10px_rgba(0,0,0,0.55)] dark:hover:bg-[#1a2942] sm:min-h-[38px] sm:gap-1.5 sm:px-4 sm:py-2 sm:text-xs"
            >
              <i
                className={copiado ? 'bi bi-check2 text-xs sm:text-sm' : 'bi bi-clipboard text-[11px] sm:text-xs'}
                aria-hidden="true"
              />
              <span>{copiado ? t.shareCopied : t.shareCopyButton}</span>
            </button>
          </div>

          {erroEnvio && onTentarReenviar && (
            <button
              type="button"
              onClick={onTentarReenviar}
              className="mt-1 inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border-0 bg-[#fcbb31] px-4 py-1 text-xs font-bold text-[#0f172a] shadow-sm transition-transform hover:scale-[1.02]"
            >
              <i className="bi bi-arrow-clockwise text-xs" aria-hidden="true" />
              <span>Tentar registrar votos novamente</span>
            </button>
          )}
        </motion.div>
      </div>
    </motion.section>
  );
}
