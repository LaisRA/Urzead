import type { Idioma } from '../i18n/translations';
import FOTO_NAVY_GOWN from '../assets/images/look_tapete_vermelho_navy_1795911922898.jpg';
import FOTO_IVORY_GALA from '../assets/images/look_gala_ivory_silk_1795911925807.jpg';
import FOTO_STREET_COAT from '../assets/images/look_street_style_tailored_1795911926621.jpg';
import FOTO_OBSIDIAN_SUIT from '../assets/images/look_marca_obsidian_suit_1795911927835.jpg';
import FOTO_BORDEAUX_VELVET from '../assets/images/look_editorial_burgundy_velvet_1795911928609.jpg';
import FOTO_SLATE_PLEATED from '../assets/images/look_editorial_slate_pleated_1795911929729.jpg';

/**
 * ============================================================================
 * CONFIGURAÇÃO CENTRAL — YOKO APASRA AWARDS (YOKO FC BRASIL)
 * ============================================================================
 * Substitua as constantes abaixo pelo seu arquivo .mp3, URL do Web App do
 * Google Apps Script e fotos reais dos indicados.
 */

/** Link da música completa no YouTube para tocar no player do cabeçalho */
export const YOUTUBE_MUSIC_URL = 'https://www.youtube.com/watch?v=4WliStmvaYw';

/**
 * URL opcional de arquivo .mp3 direto (se preenchida, usa a tag <audio loop>
 * no lugar do player oficial do YouTube). Começa DESLIGADO por padrão.
 */
export const MUSICA_URL = '';

/** Nome da música exibido permanentemente no player do cabeçalho */
export const MUSICA_NOME = 'Completely — Yoko Apasra';

/**
 * Extrai o ID do vídeo de qualquer link do YouTube (watch, youtu.be, embed, shorts).
 */
export function extrairYoutubeVideoId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;

  const patterns = [
    /[?&]v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1];
  }

  return null;
}

/**
 * Monta a URL oficial do player incorporado do YouTube em loop e com API JS habilitada.
 */
export function obterYoutubeEmbedUrl(youtubeUrl: string): string | null {
  const videoId = extrairYoutubeVideoId(youtubeUrl);
  if (!videoId) return null;

  const params = new URLSearchParams({
    enablejsapi: '1',
    autoplay: '1',
    loop: '1',
    playlist: videoId,
    playsinline: '1',
    rel: '0',
    modestbranding: '1',
  });

  if (typeof window !== 'undefined' && window.location?.origin) {
    params.set('origin', window.location.origin);
  }

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}

/**
 * URL do Web App do Google Apps Script para envio automático dos votos.
 * Exemplo: "https://script.google.com/macros/s/SEU_DEPLOYMENT_ID/exec"
 */
export const GOOGLE_SHEETS_WEBAPP_URL = '';

/** Redes sociais oficiais da Yoko Apasra */
export interface RedeSocialLink {
  id: string;
  nome: string;
  handle: string;
  url: string;
  iconeBi: string;
}

export const REDES_SOCIAIS_YOKO: RedeSocialLink[] = [
  {
    id: 'tiktok',
    nome: 'TikTok',
    handle: '@apasraa',
    url: 'https://www.tiktok.com/@apasraa',
    iconeBi: 'bi-tiktok',
  },
  {
    id: 'instagram',
    nome: 'Instagram',
    handle: '@yoko',
    url: 'https://www.instagram.com/yoko',
    iconeBi: 'bi-instagram',
  },
  {
    id: 'x',
    nome: 'X',
    handle: '@yoko_apasra',
    url: 'https://x.com/yoko_apasra',
    iconeBi: 'bi-twitter-x',
  },
  {
    id: 'youtube',
    nome: 'YouTube',
    handle: 'YouTube',
    url: 'https://youtu.be/cxhBYv0On58?si=xbqzwivM-S9VrMu6',
    iconeBi: 'bi-youtube',
  },
];

export type TextoLocalizado = Record<Idioma, string>;

export interface ItemVotacaoRaw {
  id: string;
  titulo: TextoLocalizado;
  evento: TextoLocalizado;
  data: TextoLocalizado;
  detalhes: TextoLocalizado;
  /** Caminho local ou URL da fotografia vertical (recomendado proporção 3:4) */
  imagem: string;
  /** Opcional: srcset customizado (ex: "/fotos/look-360w.jpg 360w, /fotos/look-640w.jpg 640w, /fotos/look-960w.jpg 960w") */
  imagemSrcSet?: string;
  imagemAlt: string;
}

export interface CategoriaVotacaoRaw {
  id: string;
  numero: string;
  nome: TextoLocalizado;
  subtitulo: TextoLocalizado;
  textoBotao: TextoLocalizado;
  itens: ItemVotacaoRaw[];
}

export interface ItemVotacao {
  id: string;
  titulo: string;
  evento: string;
  data: string;
  detalhes: string;
  imagem: string;
  imagemSrcSet?: string;
  imagemAlt: string;
}

export interface CategoriaVotacao {
  id: string;
  numero: string;
  nome: string;
  subtitulo: string;
  textoBotao: string;
  itens: ItemVotacao[];
}

export interface DadosVoto {
  categoriaId: string;
  categoriaNome: string;
  itemId: string;
  itemTitulo: string;
  evento: string;
  timestamp: string;
}

/**
 * ============================================================================
 * ARRAY PRINCIPAL DE CATEGORIAS (ORDEM OFICIAL DO YOKO APASRA AWARDS)
 * 01. MELHOR LOOK | 02. MELHOR MAQUIAGEM | 03. MELHOR PENTEADO | 04. MELHOR EVENTO
 * ============================================================================
 */
export const CATEGORIAS: CategoriaVotacaoRaw[] = [
  {
    id: 'melhor-look',
    numero: '01',
    nome: {
      pt: 'MELHOR LOOK',
      en: 'BEST LOOK',
      es: 'MEJOR LOOK',
      th: 'ลุคยอดเยี่ยม',
    },
    subtitulo: {
      pt: 'Silhuetas inesquecíveis, alta-costura e alfaiataria de presença absoluta.',
      en: 'Unforgettable silhouettes, haute couture, and effortless runway tailoring.',
      es: 'Siluetas inolvidables, alta costura y sastrería de presencia absoluta.',
      th: 'ซิลูเอตสุดประทับใจ โอต์กูตูร์ และสไตล์การแต่งตัวที่โดดเด่นสะกดสายตา',
    },
    textoBotao: {
      pt: 'VOTAR NESTE LOOK',
      en: 'VOTE FOR THIS LOOK',
      es: 'VOTAR POR ESTE LOOK',
      th: 'โหวตลุคนี้',
    },
    itens: [
      {
        id: 'look-01',
        titulo: {
          pt: 'Drapeado Meia-Noite em Seda',
          en: 'Midnight Draped Silk Gown',
          es: 'Drapeado Medianoche en Seda',
          th: 'ชุดราตรีผ้าไหมสีกรมท่าทรงเดรป',
        },
        evento: {
          pt: 'Gala de Abertura — Bangkok Couture Night',
          en: 'Opening Gala — Bangkok Couture Night',
          es: 'Gala de Apertura — Bangkok Couture Night',
          th: 'งานกาล่าเปิดฤดูกาล — Bangkok Couture Night',
        },
        data: {
          pt: 'Outubro · 2026',
          en: 'October · 2026',
          es: 'Octubre · 2026',
          th: 'ตุลาคม · 2026',
        },
        detalhes: {
          pt: 'Vestido escultural em seda azul-marinho com ombros arquitetônicos e caimento fluido.',
          en: 'Sculptural deep navy silk gown with architectural shoulders and fluid drape.',
          es: 'Vestido escultural en seda azul marino con hombros arquitectónicos y caída fluida.',
          th: 'ชุดราตรีผ้าไหมสีน้ำเงินเข้มดีไซน์ช่วงไหล่ทรงประติมากรรมที่ทิ้งตัวอย่างสง่างาม',
        },
        imagem: FOTO_NAVY_GOWN,
        imagemAlt: 'Drapeado Meia-Noite em Seda',
      },
      {
        id: 'look-02',
        titulo: {
          pt: 'Coluna Pérola & Capa Líquida',
          en: 'Pearl Column & Liquid Cape',
          es: 'Columna Perla y Capa Fluida',
          th: 'ชุดทรงคอลัมน์สีไข่มุกพร้อมผ้าคลุม',
        },
        evento: {
          pt: 'Cerimônia Anual de Premiação de Moda',
          en: 'Annual Fashion Awards Ceremony',
          es: 'Ceremonia Anual de Premios de Moda',
          th: 'พิธีมอบรางวัลแฟชั่นประจำปี',
        },
        data: {
          pt: 'Setembro · 2026',
          en: 'September · 2026',
          es: 'Septiembre · 2026',
          th: 'กันยายน · 2026',
        },
        detalhes: {
          pt: 'Cetim marfim luminoso com capa longa minimalista e recortes limpos.',
          en: 'Luminous ivory liquid satin with a minimalist floor-length cape and clean lines.',
          es: 'Satén marfil luminoso con capa larga minimalista y líneas puras.',
          th: 'ผ้าซาตินสีงาช้างเงางามคู่กับผ้าคลุมไหล่ยาวสไตล์มินิมอลเรียบหรู',
        },
        imagem: FOTO_IVORY_GALA,
        imagemAlt: 'Coluna Pérola e Capa Líquida',
      },
      {
        id: 'look-03',
        titulo: {
          pt: 'Veludo Bordeaux Assimétrico',
          en: 'Asymmetric Bordeaux Velvet',
          es: 'Terciopelo Burdeos Asimétrico',
          th: 'ชุดกำมะหยี่สีเบอร์กันดีดีไซน์อสมมาตร',
        },
        evento: {
          pt: 'Tapete Vermelho — Festival de Cinema',
          en: 'Red Carpet — International Film Festival',
          es: 'Alfombra Roja — Festival de Cine',
          th: 'พรมแดงเทศกาลภาพยนตร์นานาชาติ',
        },
        data: {
          pt: 'Agosto · 2026',
          en: 'August · 2026',
          es: 'Agosto · 2026',
          th: 'สิงหาคม · 2026',
        },
        detalhes: {
          pt: 'Corte coluna longo em veludo profundo com gola alta drapeada e brilho sutil.',
          en: 'Floor-length bordeaux velvet column silhouette with a draped asymmetric neckline.',
          es: 'Corte columna largo en terciopelo profundo con cuello alto drapeado.',
          th: 'ชุดทรงคอลัมน์ผ้ากำมะหยี่สีแดงเข้มคอเดรปที่ขับผิวให้โดดเด่น',
        },
        imagem: FOTO_BORDEAUX_VELVET,
        imagemAlt: 'Veludo Bordeaux Assimétrico',
      },
      {
        id: 'look-04',
        titulo: {
          pt: 'Smoking Duplo Obsidiana',
          en: 'Obsidian Double-Breasted Tuxedo',
          es: 'Esmoquin Doble Obsidiana',
          th: 'ชุดสูททักซิโด้กระดุมสองแถวสีดำสนิท',
        },
        evento: {
          pt: 'Jantar Privado — Maison Noir',
          en: 'Private Dinner — Maison Noir',
          es: 'Cena Privada — Maison Noir',
          th: 'ดินเนอร์สุดพิเศษ — Maison Noir',
        },
        data: {
          pt: 'Novembro · 2026',
          en: 'November · 2026',
          es: 'Noviembre · 2026',
          th: 'พฤศจิกายน · 2026',
        },
        detalhes: {
          pt: 'Alfaiataria afiada de abotoamento duplo com lapelas acetinadas e corte reto.',
          en: 'Razor-sharp double-breasted tailoring with satin lapels and streamlined fit.',
          es: 'Sastrería impecable de doble botonadura con solapas satinadas y corte recto.',
          th: 'งานตัดเย็บสูททรงเฉียบแต่งปกผ้าซาตินให้ลุคโมเดิร์นทรงพลัง',
        },
        imagem: FOTO_OBSIDIAN_SUIT,
        imagemAlt: 'Smoking Duplo Obsidiana',
      },
    ],
  },
  {
    id: 'melhor-maquiagem',
    numero: '02',
    nome: {
      pt: 'MELHOR MAQUIAGEM',
      en: 'BEST MAKEUP',
      es: 'MEJOR MAQUILLAJE',
      th: 'เมคอัพยอดเยี่ยม',
    },
    subtitulo: {
      pt: 'Pele luminosa, esfumados editoriais e acabamento de estúdio impecável.',
      en: 'Luminous skin, editorial eye work, and radiant studio beauty finishes.',
      es: 'Piel luminosa, ahumados editoriales y acabados de estudio impecables.',
      th: 'ผิวโกลว์เปล่งประกาย เมคอัพตาสไตล์เอดิทอเรียล และฟินิชลุคที่สมบูรณ์แบบ',
    },
    textoBotao: {
      pt: 'VOTAR NESTE',
      en: 'VOTE FOR THIS',
      es: 'VOTAR POR ESTE',
      th: 'โหวตรายการนี้',
    },
    itens: [
      {
        id: 'make-01',
        titulo: {
          pt: 'Glow Porcelana & Delineado Fino',
          en: 'Porcelain Glow & Fine Liner',
          es: 'Glow Porcelana y Delineado Fino',
          th: 'ลุคผิวโกลว์พอร์ซเลนและอายไลเนอร์เส้นคม',
        },
        evento: {
          pt: 'Baile de Gala — Museu de Arte Contemporânea',
          en: 'Museum of Contemporary Art Gala',
          es: 'Gala del Museo de Arte Contemporáneo',
          th: 'งานกาล่าพิพิธภัณฑ์ศิลปะร่วมสมัย',
        },
        data: {
          pt: 'Julho · 2026',
          en: 'July · 2026',
          es: 'Julio · 2026',
          th: 'กรกฎาคม · 2026',
        },
        detalhes: {
          pt: 'Pele acetinada com iluminador perolado, lábios nude rosé e olhar definido.',
          en: 'Satin-finish complexion with pearl highlight, soft rose-nude lips, and crisp eyes.',
          es: 'Piel satinada con iluminador perlado, labios nude rosados y mirada definida.',
          th: 'ผิวฉ่ำโกลว์ประกายมุกจับคู่ลิปสีนู้ดกุหลาบและงานตาคมชัดละมุน',
        },
        imagem: FOTO_IVORY_GALA,
        imagemAlt: 'Glow Porcelana e Delineado Fino',
      },
      {
        id: 'make-02',
        titulo: {
          pt: 'Esfumado Clássico de Passarela',
          en: 'Classic Runway Soft Smokey',
          es: 'Ahumado Clásico de Pasarela',
          th: 'สโมกกี้อายส์คลาสสิกสไตล์รันเวย์',
        },
        evento: {
          pt: 'Desfile Haute Couture — Outono/Inverno',
          en: 'Haute Couture Show — Fall/Winter',
          es: 'Desfile Alta Costura — Otoño/Invierno',
          th: 'แฟชั่นโชว์โอต์กูตูร์ คอลเลกชันฤดูใบไม้ร่วง/หนาว',
        },
        data: {
          pt: 'Outubro · 2026',
          en: 'October · 2026',
          es: 'Octubre · 2026',
          th: 'ตุลาคม · 2026',
        },
        detalhes: {
          pt: 'Olhos marcados em tons frios suaves, pele aveludada e contorno natural.',
          en: 'Cool-toned soft smokey eyes paired with velvet skin and subtle sculpting.',
          es: 'Ojos marcados en tonos fríos suaves, piel aterciopelada y contorno natural.',
          th: 'งานตาโทนเย็นฟุ้งละมุนคู่กับผิวแมตต์กำมะหยี่และการคอนทัวร์อย่างเป็นธรรมชาติ',
        },
        imagem: FOTO_BORDEAUX_VELVET,
        imagemAlt: 'Esfumado Clássico de Passarela',
      },
      {
        id: 'make-03',
        titulo: {
          pt: 'Beleza Escultural Radiante',
          en: 'Radiant Sculpted Beauty',
          es: 'Belleza Escultural Radiante',
          th: 'บิวตี้ลุคฉ่ำวาวเน้นมิติใบหน้า',
        },
        evento: {
          pt: 'Estreia Especial — Gala Internacional',
          en: 'Special Premiere — International Gala',
          es: 'Estreno Especial — Gala Internacional',
          th: 'งานรอบปฐมทัศน์พิเศษระดับนานาชาติ',
        },
        data: {
          pt: 'Setembro · 2026',
          en: 'September · 2026',
          es: 'Septiembre · 2026',
          th: 'กันยายน · 2026',
        },
        detalhes: {
          pt: 'Acabamento luminoso de alta definição com sobrancelhas penteadas e gloss cristal.',
          en: 'High-definition radiant finish with feathered brows and crystal-clear gloss.',
          es: 'Acabado luminoso de alta definición con cejas peinadas y brillo cristal.',
          th: 'งานผิวเปล่งประกายละเอียดเนียน คิ้วเรียงเส้นสวย และลิปกลอสใส',
        },
        imagem: FOTO_NAVY_GOWN,
        imagemAlt: 'Beleza Escultural Radiante',
      },
      {
        id: 'make-04',
        titulo: {
          pt: 'Natural Chic Parisiense',
          en: 'Parisian Natural Chic',
          es: 'Natural Chic Parisino',
          th: 'เมคอัพใสสไตล์ปารีเซียงชิค',
        },
        evento: {
          pt: 'Semana de Moda de Paris — Street Editorial',
          en: 'Paris Fashion Week — Street Editorial',
          es: 'Semana de la Moda de París — Editorial',
          th: 'ปารีสแฟชั่นวีก — สตรีทเอดิทอเรียล',
        },
        data: {
          pt: 'Março · 2026',
          en: 'March · 2026',
          es: 'Marzo · 2026',
          th: 'มีนาคม · 2026',
        },
        detalhes: {
          pt: 'Pele fresca efeito segunda pele com blush pêssego sutil e lábios hidratados.',
          en: 'Fresh second-skin complexion with soft peach blush and hydrated sheer lips.',
          es: 'Piel fresca efecto segunda piel con rubor durazno sutil y labios hidratados.',
          th: 'งานผิวบางเบาเป็นธรรมชาติ แก้มสีพีชระเรื่อ และริมฝีปากชุ่มชื้น',
        },
        imagem: FOTO_STREET_COAT,
        imagemAlt: 'Natural Chic Parisiense',
      },
    ],
  },
  {
    id: 'melhor-penteado',
    numero: '03',
    nome: {
      pt: 'MELHOR PENTEADO',
      en: 'BEST HAIRSTYLE',
      es: 'MEJOR PEINADO',
      th: 'ทรงผมยอดเยี่ยม',
    },
    subtitulo: {
      pt: 'Coques arquitetônicos, polimento espelhado e movimento natural de passarela.',
      en: 'Architectural updos, mirror-sleek bobs, and effortless editorial movement.',
      es: 'Recogidos arquitectónicos, brillo espejo y movimiento natural de pasarela.',
      th: 'เกล้ามวยทรงสวยเนี้ยบ ผมตรงเงางามดุจกระจก และทรงผมที่ขับออร่าอย่างลงตัว',
    },
    textoBotao: {
      pt: 'VOTAR NESTE',
      en: 'VOTE FOR THIS',
      es: 'VOTAR POR ESTE',
      th: 'โหวตรายการนี้',
    },
    itens: [
      {
        id: 'hair-01',
        titulo: {
          pt: 'Coque Esculpido de Alta-Costura',
          en: 'Sculpted Couture Updo',
          es: 'Moño Esculpido de Alta Costura',
          th: 'เกล้ามวยสูงทรงประติมากรรม',
        },
        evento: {
          pt: 'Gala de Abertura — Bangkok Couture Night',
          en: 'Opening Gala — Bangkok Couture Night',
          es: 'Gala de Apertura — Bangkok Couture Night',
          th: 'งานกาล่าเปิดฤดูกาล — Bangkok Couture Night',
        },
        data: {
          pt: 'Outubro · 2026',
          en: 'October · 2026',
          es: 'Octubre · 2026',
          th: 'ตุลาคม · 2026',
        },
        detalhes: {
          pt: 'Coque alto polido com volume arquitetônico limpo que valoriza a linha dos ombros.',
          en: 'Polished high bun with clean architectural volume framing the shoulders.',
          es: 'Moño alto pulido con volumen arquitectónico que realza la línea de los hombros.',
          th: 'มวยผมสูงเก็บเรียบหรูช่วยเปิดช่วงไหล่และขับใบหน้าให้ดูสง่างาม',
        },
        imagem: FOTO_NAVY_GOWN,
        imagemAlt: 'Coque Esculpido de Alta-Costura',
      },
      {
        id: 'hair-02',
        titulo: {
          pt: 'Sleek Bob Minimalista',
          en: 'Minimalist Sleek Bob',
          es: 'Sleek Bob Minimalista',
          th: 'ผมบ๊อบตรงเงาเรียบสไตล์มินิมอล',
        },
        evento: {
          pt: 'Lançamento Cápsula — Maison Noir',
          en: 'Capsule Launch — Maison Noir',
          es: 'Lanzamiento Cápsula — Maison Noir',
          th: 'งานเปิดตัวคอลเลกชัน — Maison Noir',
        },
        data: {
          pt: 'Novembro · 2026',
          en: 'November · 2026',
          es: 'Noviembre · 2026',
          th: 'พฤศจิกายน · 2026',
        },
        detalhes: {
          pt: 'Corte médio perfeitamente alinhado com brilho espelhado e risca central precisa.',
          en: 'Precision-cut sleek bob with mirror-like shine and crisp center parting.',
          es: 'Corte medio perfectamente alineado con brillo espejo y raya central precisa.',
          th: 'ผมบ๊อบแสกกลางจัดทรงเรียบตรงเงางาม ให้ลุคเฉียบคมทันสมัย',
        },
        imagem: FOTO_OBSIDIAN_SUIT,
        imagemAlt: 'Sleek Bob Minimalista',
      },
      {
        id: 'hair-03',
        titulo: {
          pt: 'Preso Polido com Risca Lateral',
          en: 'Polished Side-Parted Chignon',
          es: 'Recogido Pulido con Raya Lateral',
          th: 'รวบผมแสกข้างเรียบหรูสไตล์คลาสสิก',
        },
        evento: {
          pt: 'Noite de Premiação — Tapete Vermelho',
          en: 'Awards Night — Red Carpet',
          es: 'Noche de Premios — Alfombra Roja',
          th: 'พรมแดงค่ำคืนงานประกาศรางวัล',
        },
        data: {
          pt: 'Agosto · 2026',
          en: 'August · 2026',
          es: 'Agosto · 2026',
          th: 'สิงหาคม · 2026',
        },
        detalhes: {
          pt: 'Acabamento efeito molhado sutil e risca lateral elegante de inspiração clássica.',
          en: 'Refined glossy finish with a timeless deep side part for red carpet poise.',
          es: 'Acabado pulido sutil con raya lateral elegante de inspiración clásica.',
          th: 'ทรงผมรวบเก็บเรียบแต่งเงาอ่อนๆ พร้อมแสกข้างที่สง่างามเหนือกาลเวลา',
        },
        imagem: FOTO_BORDEAUX_VELVET,
        imagemAlt: 'Preso Polido com Risca Lateral',
      },
      {
        id: 'hair-04',
        titulo: {
          pt: 'Trança Editorial Contemporânea',
          en: 'Contemporary Editorial Braid',
          es: 'Trenza Editorial Contemporánea',
          th: 'ผมถักเปียเก็บทรงสไตล์ร่วมสมัย',
        },
        evento: {
          pt: 'Brunch Exclusivo — Atelier Lumière',
          en: 'Exclusive Brunch — Atelier Lumière',
          es: 'Brunch Exclusivo — Atelier Lumière',
          th: 'งานบรันช์สุดเอ็กซ์คลูซีฟ — Atelier Lumière',
        },
        data: {
          pt: 'Junho · 2026',
          en: 'June · 2026',
          es: 'Junio · 2026',
          th: 'มิถุนายน · 2026',
        },
        detalhes: {
          pt: 'Preso estruturado com textura refinada e leveza perfeita para eventos diurnos.',
          en: 'Structured braided updo with refined texture ideal for sunlit daytime events.',
          es: 'Recogido estructurado con textura refinada y ligereza ideal para eventos de día.',
          th: 'ผมเปียเก็บทรงประณีตที่ให้ทั้งความคล่องตัวและความอ่อนหวานในงานกลางวัน',
        },
        imagem: FOTO_SLATE_PLEATED,
        imagemAlt: 'Trança Editorial Contemporânea',
      },
    ],
  },
  {
    id: 'melhor-evento',
    numero: '04',
    nome: {
      pt: 'MELHOR EVENTO',
      en: 'BEST EVENT',
      es: 'MEJOR EVENTO',
      th: 'อีเวนต์ยอดเยี่ยม',
    },
    subtitulo: {
      pt: 'As aparições, estreias e celebrações mais memoráveis da temporada.',
      en: 'The most memorable appearances, premieres, and celebrations of the season.',
      es: 'Las apariciones, estrenos y celebraciones más memorables de la temporada.',
      th: 'การปรากฏตัว รอบปฐมทัศน์ และงานสำคัญที่น่าจดจำที่สุดแห่งฤดูกาล',
    },
    textoBotao: {
      pt: 'VOTAR NESTE',
      en: 'VOTE FOR THIS',
      es: 'VOTAR POR ESTE',
      th: 'โหวตรายการนี้',
    },
    itens: [
      {
        id: 'evento-01',
        titulo: {
          pt: 'Semana de Moda de Paris',
          en: 'Paris Fashion Week',
          es: 'Semana de la Moda de París',
          th: 'ปารีสแฟชั่นวีก',
        },
        evento: {
          pt: 'Desfile Principal — Rue Saint-Honoré',
          en: 'Main Runway — Rue Saint-Honoré',
          es: 'Desfile Principal — Rue Saint-Honoré',
          th: 'รันเวย์หลัก — Rue Saint-Honoré',
        },
        data: {
          pt: 'Março · 2026',
          en: 'March · 2026',
          es: 'Marzo · 2026',
          th: 'มีนาคม · 2026',
        },
        detalhes: {
          pt: 'Presença icônica na primeira fila e registros memoráveis de street style parisiense.',
          en: 'Iconic front-row presence and unforgettable Parisian street style moments.',
          es: 'Presencia icónica en primera fila y registros inolvidables de street style parisino.',
          th: 'การปรากฏตัวฟรอนต์โรว์สุดไอคอนิกพร้อมภาพสตรีทสไตล์สุดประทับใจกลางกรุงปารีส',
        },
        imagem: FOTO_STREET_COAT,
        imagemAlt: 'Semana de Moda de Paris',
      },
      {
        id: 'evento-02',
        titulo: {
          pt: 'Lançamento Privado Maison Noir',
          en: 'Maison Noir Private Launch',
          es: 'Lanzamiento Privado Maison Noir',
          th: 'งานเปิดตัวคอลเลกชัน Maison Noir',
        },
        evento: {
          pt: 'Showroom Arquitetônico — Coleção Cápsula',
          en: 'Architectural Showroom — Capsule Collection',
          es: 'Showroom Arquitectónico — Colección Cápsula',
          th: 'โชว์รูมสถาปัตยกรรม — แคปซูลคอลเลกชัน',
        },
        data: {
          pt: 'Novembro · 2026',
          en: 'November · 2026',
          es: 'Noviembre · 2026',
          th: 'พฤศจิกายน · 2026',
        },
        detalhes: {
          pt: 'Noite exclusiva de alta alfaiataria em galeria minimalista com convidados internacionais.',
          en: 'Exclusive evening of luxury tailoring inside a minimalist gallery with international guests.',
          es: 'Noche exclusiva de alta sastrería en galería minimalista con invitados internacionales.',
          th: 'ค่ำคืนสุดพิเศษท่ามกลางแกลเลอรีสไตล์มินิมอลร่วมกับแขกรับเชิญระดับนานาชาติ',
        },
        imagem: FOTO_OBSIDIAN_SUIT,
        imagemAlt: 'Lançamento Privado Maison Noir',
      },
      {
        id: 'evento-03',
        titulo: {
          pt: 'Brunch Editorial Atelier Lumière',
          en: 'Atelier Lumière Editorial Brunch',
          es: 'Brunch Editorial Atelier Lumière',
          th: 'งานบรันช์เอดิทอเรียล Atelier Lumière',
        },
        evento: {
          pt: 'Encontro Primavera — Galeria de Luz',
          en: 'Spring Gathering — Gallery of Light',
          es: 'Encuentro Primavera — Galería de Luz',
          th: 'งานพบปะฤดูใบไม้ผลิ — Gallery of Light',
        },
        data: {
          pt: 'Agosto · 2026',
          en: 'August · 2026',
          es: 'Agosto · 2026',
          th: 'สิงหาคม · 2026',
        },
        detalhes: {
          pt: 'Atmosfera diurna sofisticada celebrando a nova coleção em seda plissada.',
          en: 'Sophisticated sunlit gathering celebrating the new pleated silk collection.',
          es: 'Atmósfera diurna sofisticada celebrando la nueva colección en seda plisada.',
          th: 'บรรยากาศกลางวันอันอบอุ่นและมีระดับเพื่อเฉลิมฉลองคอลเลกชันผ้าไหมพลีตใหม่',
        },
        imagem: FOTO_SLATE_PLEATED,
        imagemAlt: 'Brunch Editorial Atelier Lumière',
      },
      {
        id: 'evento-04',
        titulo: {
          pt: 'Baile de Gala — Museu de Arte',
          en: 'Art Museum Gala Ball',
          es: 'Baile de Gala — Museo de Arte',
          th: 'งานกาลาดินเนอร์พิพิธภัณฑ์ศิลปะ',
        },
        evento: {
          pt: 'Cerimônia Beneficente Anual',
          en: 'Annual Charity Ceremony',
          es: 'Ceremonia Benéfica Anual',
          th: 'งานการกุศลประจำปี',
        },
        data: {
          pt: 'Julho · 2026',
          en: 'July · 2026',
          es: 'Julio · 2026',
          th: 'กรกฎาคม · 2026',
        },
        detalhes: {
          pt: 'Aparição celebrada no tapete principal sob iluminação cênica de gala.',
          en: 'Celebrated arrival on the main carpet beneath warm gala spotlighting.',
          es: 'Aparición celebrada en la alfombra principal bajo iluminación escénica de gala.',
          th: 'การเดินพรมหลักอันน่าประทับใจท่ามกลางแสงไฟสุดอลังการของงานกาล่า',
        },
        imagem: FOTO_IVORY_GALA,
        imagemAlt: 'Baile de Gala do Museu de Arte',
      },
    ],
  },
];

/**
 * Resolve todas as categorias e itens para o idioma ativo.
 */
export function obterCategoriasLocalizadas(idioma: Idioma): CategoriaVotacao[] {
  return CATEGORIAS.map((cat) => ({
    id: cat.id,
    numero: cat.numero,
    nome: cat.nome[idioma],
    subtitulo: cat.subtitulo[idioma],
    textoBotao: cat.textoBotao[idioma],
    itens: cat.itens.map((item) => ({
      id: item.id,
      titulo: item.titulo[idioma],
      evento: item.evento[idioma],
      data: item.data[idioma],
      detalhes: item.detalhes[idioma],
      imagem: item.imagem,
      imagemSrcSet: item.imagemSrcSet,
      imagemAlt: item.imagemAlt,
    })),
  }));
}

/**
 * ============================================================================
 * INTEGRAÇÃO PRONTA PARA GOOGLE SHEETS (GOOGLE APPS SCRIPT)
 * ============================================================================
 */
export async function enviarVotoParaPlanilha(dadosVoto: DadosVoto): Promise<void> {
  if (!GOOGLE_SHEETS_WEBAPP_URL.trim()) {
    return;
  }

  try {
    await fetch(GOOGLE_SHEETS_WEBAPP_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(dadosVoto),
    });
  } catch (erro) {
    console.warn('Não foi possível enviar o voto para o Google Sheets:', erro);
  }
}
