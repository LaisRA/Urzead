import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import type { CategoriaVotacao, ItemVotacao } from '../data/votacaoData';
import type { UITranslations } from '../i18n/translations';
import { ImageWithFallback } from './ImageWithFallback';

interface LookLightboxModalProps {
  isOpen: boolean;
  categoria: CategoriaVotacao | null;
  item: ItemVotacao | null;
  itemVotadoNaCategoria?: ItemVotacao;
  t: UITranslations;
  onClose: () => void;
  onVotar: (categoria: CategoriaVotacao, item: ItemVotacao) => void;
}

export function LookLightboxModal({
  isOpen,
  categoria,
  item,
  itemVotadoNaCategoria,
  t,
  onClose,
  onVotar,
}: LookLightboxModalProps) {
  const openedAtRef = useRef<number>(0);
  const prevOpenRef = useRef<boolean>(false);

  if (isOpen && !prevOpenRef.current) {
    openedAtRef.current = typeof performance !== 'undefined' ? performance.now() : Date.now();
  }
  prevOpenRef.current = isOpen;

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const isGhostClick = () => performance.now() - openedAtRef.current < 420;

  const categoriaJaVotada = Boolean(itemVotadoNaCategoria);
  const esteItemFoiVotado = item && itemVotadoNaCategoria?.id === item.id;

  return (
    <AnimatePresence>
      {isOpen && categoria && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => {
            if (isGhostClick()) return;
            onClose();
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-item-titulo"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b1220]/90 p-4 backdrop-blur-md sm:p-6 md:p-10"
        >
          {/* Botão fixo de fechar sempre visível em alto contraste */}
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeModalAria}
            style={{
              position: 'fixed',
              top: '18px',
              right: '18px',
              zIndex: 99999,
            }}
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-0 bg-white text-lg text-[#1b62ae] shadow-[0_14px_36px_rgba(0,0,0,0.55)] transition-transform duration-150 hover:scale-105 hover:bg-[#e8f0fa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#fcbb31]"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>

          <motion.div
            initial={{ opacity: 0, scale: 0.88, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 12 }}
            transition={{
              type: 'spring',
              stiffness: 320,
              damping: 24,
              mass: 0.85,
            }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[90vh] w-full max-w-[980px] grid-cols-1 overflow-y-auto rounded-3xl border-0 bg-white shadow-[0_32px_80px_rgba(0,0,0,0.6)] dark:bg-[#131e33] md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:overflow-hidden"
          >
            <div className="relative flex items-center justify-center overflow-hidden bg-[#0b1220] md:max-h-[86vh]">
              <ImageWithFallback
                src={item.imagem}
                srcSet={item.imagemSrcSet}
                sizes="(max-width: 767px) 92vw, 560px"
                alt={item.imagemAlt}
                title={item.titulo}
                loading="lazy"
                className="max-h-[58vh] w-full object-cover object-top md:h-full md:max-h-[86vh]"
              />
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8">
              <div className="space-y-4">
                <p className="text-xs font-semibold tracking-wider text-[#475569] dark:text-[#cbd5e1]">
                  {categoria.numero} · {categoria.nome}
                </p>

                <div className="space-y-2">
                  <p className="text-sm font-semibold text-[#1b62ae] dark:text-[#fcbb31] sm:text-base">
                    {item.evento}
                  </p>
                  <h2
                    id="modal-item-titulo"
                    className="font-serif text-2xl font-semibold tracking-tight text-[#0f172a] dark:text-[#f8fafc] sm:text-3xl"
                  >
                    {item.titulo}
                  </h2>
                </div>

                <div className="space-y-1.5 pt-2 text-sm leading-relaxed text-[#475569] dark:text-[#cbd5e1]">
                  <p className="font-semibold text-[#0f172a] dark:text-[#f8fafc]">{item.data}</p>
                  <p>{item.detalhes}</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {categoriaJaVotada ? (
                  <div
                    className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border-0 px-5 py-3 text-sm font-semibold ${
                      esteItemFoiVotado
                        ? 'vote-confirmed-pulse bg-[rgba(119,169,65,0.16)] text-[#3f6212] ring-1 ring-[#77a941]/45 dark:bg-[rgba(119,169,65,0.22)] dark:text-[#a8db6e] dark:ring-[#77a941]/55'
                        : 'bg-slate-100 text-[#475569] dark:bg-[#1a2942] dark:text-[#cbd5e1]'
                    }`}
                  >
                    <i className="bi bi-check-lg" aria-hidden="true" />
                    <span>
                      {esteItemFoiVotado
                        ? t.voteRegistered
                        : t.voteRegisteredIn(itemVotadoNaCategoria?.titulo ?? '')}
                    </span>
                  </div>
                ) : (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.015 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (isGhostClick()) return;
                      onVotar(categoria, item);
                      onClose();
                    }}
                    className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center rounded-2xl border-0 bg-[#1b62ae] px-6 py-3 text-sm font-semibold tracking-wider text-white shadow-[0_14px_30px_-10px_rgba(27,98,174,0.65)] transition-colors duration-200 hover:bg-[#144d8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1b62ae] dark:bg-[#2575cc] dark:text-white dark:hover:bg-[#1e63b0] dark:focus-visible:outline-[#fcbb31]"
                  >
                    {categoria.textoBotao}
                  </motion.button>
                )}

                <p className="text-center text-xs text-[#475569] dark:text-[#cbd5e1]">
                  {t.modalHint}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
