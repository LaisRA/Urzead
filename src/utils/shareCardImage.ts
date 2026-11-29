import type { CategoriaVotacao, ItemVotacao } from '../data/votacaoData';
import type { UITranslations } from '../i18n/translations';

const CARD_WIDTH = 1080;
const CARD_HEIGHT = 1350;
const MASCOT_SRC = '/assets/aistudio/Design_sem_nome_77b1feba.png';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    try {
      const resolvedUrl = new URL(src, window.location.href);
      if (resolvedUrl.origin !== window.location.origin) {
        img.crossOrigin = 'anonymous';
      }
    } catch {
      // Caminho relativo local
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawTopRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function drawCoverTopCenter(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoomFactor = 1
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = dw / dh;

  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > boxRatio) {
    sw = img.naturalHeight * boxRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = img.naturalWidth / boxRatio;
    sy = 0; // object-position: top center
  }

  if (zoomFactor > 1) {
    const newSw = sw / zoomFactor;
    const newSh = sh / zoomFactor;
    sx += (sw - newSw) / 2;
    // mantém alinhado ao topo para priorizar rosto e cabelo
    sw = newSw;
    sh = newSh;
  }

  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let truncated = text;
  while (truncated.length > 1 && ctx.measureText(`${truncated}…`).width > maxWidth) {
    truncated = truncated.slice(0, -1);
  }
  return `${truncated.trimEnd()}…`;
}

/**
 * Gera uma imagem PNG pronta (1080×1350) com as 4 fotos escolhidas pelo fã
 * para compartilhamento direto no X, WhatsApp e Instagram Stories.
 */
export async function gerarImagemEscolhasBlob(
  categorias: CategoriaVotacao[],
  votos: Record<string, ItemVotacao>,
  t: UITranslations
): Promise<Blob> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D indisponível neste navegador.');
  }

  // Carrega mascote + fotos das 4 escolhas em paralelo
  const itensEscolhidos = categorias.slice(0, 4).map((categoria) => ({
    categoria,
    item: votos[categoria.id],
  }));

  const [mascoteImg, ...fotosImgs] = await Promise.all([
    loadImage(MASCOT_SRC),
    ...itensEscolhidos.map(({ item }) => (item ? loadImage(item.imagem) : Promise.resolve(null))),
  ]);

  // 1. Fundo editorial claro (#f6f9fc) com orbes sutis nas cores do mascote
  ctx.fillStyle = '#f6f9fc';
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const glowBlue = ctx.createRadialGradient(180, 140, 20, 180, 140, 460);
  glowBlue.addColorStop(0, 'rgba(27, 98, 174, 0.12)');
  glowBlue.addColorStop(1, 'rgba(27, 98, 174, 0)');
  ctx.fillStyle = glowBlue;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const glowYellow = ctx.createRadialGradient(940, 520, 20, 940, 520, 420);
  glowYellow.addColorStop(0, 'rgba(252, 187, 49, 0.14)');
  glowYellow.addColorStop(1, 'rgba(252, 187, 49, 0)');
  ctx.fillStyle = glowYellow;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  const glowGreen = ctx.createRadialGradient(220, 1220, 20, 220, 1220, 420);
  glowGreen.addColorStop(0, 'rgba(119, 169, 65, 0.12)');
  glowGreen.addColorStop(1, 'rgba(119, 169, 65, 0)');
  ctx.fillStyle = glowGreen;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Barra superior com o gradiente assinatura do mascote
  const topGrad = ctx.createLinearGradient(0, 0, CARD_WIDTH, 0);
  topGrad.addColorStop(0, '#77a941');
  topGrad.addColorStop(0.55, '#1b62ae');
  topGrad.addColorStop(1, '#fcbb31');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, CARD_WIDTH, 12);

  // 2. Cabeçalho do card
  const padX = 48;

  // Badge amarelo (#fcbb31 + texto escuro #0f172a)
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  const badgeLabel = 'YOKO FC BRASIL';
  const badgeTextW = ctx.measureText(badgeLabel).width;
  const badgeW = badgeTextW + 40;
  const badgeH = 38;
  drawRoundedRectPath(ctx, padX, 42, badgeW, badgeH, 19);
  ctx.fillStyle = '#fcbb31';
  ctx.fill();

  ctx.fillStyle = '#0f172a';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeLabel, padX + 20, 42 + badgeH / 2 + 1);

  // Título editorial: Yoko Apasra Awards 2026
  ctx.textBaseline = 'alphabetic';
  ctx.font = '600 62px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText('Yoko Apasra', padX, 146);

  ctx.font = 'italic 600 58px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#1b62ae';
  const awardsText = 'Awards ';
  ctx.fillText(awardsText, padX, 206);
  const awardsWidth = ctx.measureText(awardsText).width;

  ctx.font = '600 48px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#1b62ae';
  ctx.fillText('2026', padX + awardsWidth, 204);

  // Subtítulo curto ("Minhas 4 escolhas")
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(t.shareCardSubtitle, padX, 246);

  // Mascote oficial à direita no topo
  if (mascoteImg) {
    const maxMascotH = 212;
    const scale = maxMascotH / mascoteImg.naturalHeight;
    const drawW = mascoteImg.naturalWidth * scale;
    const drawH = maxMascotH;
    ctx.save();
    ctx.shadowColor = 'rgba(27, 98, 174, 0.22)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.drawImage(mascoteImg, CARD_WIDTH - padX - drawW, 38, drawW, drawH);
    ctx.restore();
  }

  // 3. Grade 2×2 com os 4 cards escolhidos
  const gridTop = 276;
  const colGap = 28;
  const rowGap = 28;
  const cardW = (CARD_WIDTH - padX * 2 - colGap) / 2; // 478px
  const cardH = 472;
  const frameThickness = 4;

  itensEscolhidos.forEach(({ categoria, item }, idx) => {
    if (!item) return;

    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = padX + col * (cardW + colGap);
    const y = gridTop + row * (cardH + rowGap);

    // Sombra suave do card
    ctx.save();
    ctx.shadowColor = 'rgba(27, 98, 174, 0.18)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    drawRoundedRectPath(ctx, x, y, cardW, cardH, 28);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.restore();

    // Borda gradiente oficial do mascote (.chosen-card-frame)
    const borderGrad = ctx.createLinearGradient(x, y, x + cardW, y + cardH);
    borderGrad.addColorStop(0, '#77a941');
    borderGrad.addColorStop(0.55, '#1b62ae');
    borderGrad.addColorStop(1, '#fcbb31');
    drawRoundedRectPath(ctx, x, y, cardW, cardH, 28);
    ctx.fillStyle = borderGrad;
    ctx.fill();

    // Corpo branco interno
    const innerX = x + frameThickness;
    const innerY = y + frameThickness;
    const innerW = cardW - frameThickness * 2;
    const innerH = cardH - frameThickness * 2;
    drawRoundedRectPath(ctx, innerX, innerY, innerW, innerH, 24);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // Área da foto (proporção generosa com foco no topo/rosto)
    const photoH = 338;
    const img = fotosImgs[idx];
    ctx.save();
    drawTopRoundedRectPath(ctx, innerX, innerY, innerW, photoH, 24);
    ctx.clip();

    if (img) {
      const priorizarRostoCabelo =
        categoria.id === 'melhor-maquiagem' || categoria.id === 'melhor-penteado';
      drawCoverTopCenter(
        ctx,
        img,
        innerX,
        innerY,
        innerW,
        photoH,
        priorizarRostoCabelo ? 1.16 : 1
      );
    } else {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(innerX, innerY, innerW, photoH);
    }
    ctx.restore();

    // Selo amarelo (#fcbb31 + texto #0f172a) no canto superior esquerdo da foto
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    const pillText = `★ ${t.winnerBadge}`;
    const pillW = ctx.measureText(pillText).width + 28;
    const pillH = 34;
    drawRoundedRectPath(ctx, innerX + 16, innerY + 16, pillW, pillH, 17);
    ctx.fillStyle = '#fcbb31';
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, innerX + 30, innerY + 16 + pillH / 2 + 1);

    // Bloco de textos do card
    const textX = innerX + 20;
    const textMaxW = innerW - 40;
    ctx.textBaseline = 'alphabetic';

    ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#475569';
    const catLabel = truncateText(ctx, `${categoria.numero} · ${categoria.nome}`, textMaxW);
    ctx.fillText(catLabel, textX, innerY + photoH + 34);

    ctx.font = '600 25px "Playfair Display", Georgia, serif';
    ctx.fillStyle = '#0f172a';
    const titleLabel = truncateText(ctx, item.titulo, textMaxW);
    ctx.fillText(titleLabel, textX, innerY + photoH + 72);

    ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = '#1b62ae';
    const eventLabel = truncateText(ctx, item.evento, textMaxW);
    ctx.fillText(eventLabel, textX, innerY + photoH + 104);
  });

  // 4. Rodapé elegante do card compartilhável
  const footerY = 1304;
  ctx.textBaseline = 'middle';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('Yoko Apasra Awards 2026 · Yoko FC Brasil', padX, footerY);

  const hostText =
    typeof window !== 'undefined' && window.location?.host
      ? window.location.host
      : 'Yoko FC Brasil';
  ctx.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillStyle = '#1b62ae';
  const hostW = ctx.measureText(hostText).width;
  ctx.fillText(hostText, CARD_WIDTH - padX - hostW, footerY);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('Não foi possível gerar a imagem PNG.'));
        }
      },
      'image/png',
      0.95
    );
  });
}
