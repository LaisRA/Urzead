import type { Idioma } from '../i18n/translations';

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
    autoplay: '0',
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
 * URL do Web App do Google Apps Script para envio automático das cédulas completas.
 * Configure via variável VITE_GOOGLE_SHEETS_WEBAPP_URL ou cole aqui quando publicar o Apps Script.
 */
export const GOOGLE_SHEETS_WEBAPP_URL: string =
  import.meta.env.VITE_GOOGLE_SHEETS_WEBAPP_URL ||
  'https://script.google.com/macros/s/AKfycbw71Fnzgg0GAXlJZ5siUfpspED5aTVJPAXWULXSCvxP3vNIOb6FJmhAy-Xwkh6QfK1a/exec';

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

export interface CedulaPlanilha {
  timestamp: string;
  idioma: Idioma;
  melhorLookId: string;
  melhorLookTitulo: string;
  melhorMaquiagemId: string;
  melhorMaquiagemTitulo: string;
  melhorPenteadoId: string;
  melhorPenteadoTitulo: string;
  melhorEventoId: string;
  melhorEventoTitulo: string;
  melhorFotoCasualId: string;
  melhorFotoCasualTitulo: string;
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
        id: 'look-02',
        titulo: {
          pt: 'Vestido Seda Marfim',
          en: 'Ivory Silk Halter Gown',
          es: 'Vestido Seda Marfil',
          th: 'ชุดราตรีผ้าไหมสีงาช้าง',
        },
        evento: {
          pt: 'A True Pleasure',
          en: 'A True Pleasure',
          es: 'A True Pleasure',
          th: 'A True Pleasure',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Seda branca fluida e impecável que exala leveza, graça e elegância celestial.',
          en: 'Flowing ivory silk radiating effortless grace and celestial elegance.',
          es: 'Seda blanca fluida e impecable que irradia ligereza y elegancia celestial.',
          th: 'เดรสผ้าไหมสีขาวพริ้วไหวสง่างาม ละมุนตาและเปี่ยมด้วยความหรูหรา',
        },
        imagem: '/assets/aistudio/A_true_pleasure_at_43a81b1b.jpg',
        imagemAlt: 'Yoko Apasra — Vestido Seda Marfim',
      },
      {
        id: 'look-04',
        titulo: {
          pt: 'Seda Espresso BAZAAR',
          en: 'BAZAAR Espresso Satin Gown',
          es: 'Seda Espresso BAZAAR',
          th: 'เดรสผ้าซาตินสีเอสเปรสโซ BAZAAR',
        },
        evento: {
          pt: "Harper's BAZAAR · Women of the Year",
          en: "Harper's BAZAAR · Women of the Year",
          es: "Harper's BAZAAR · Women of the Year",
          th: "Harper's BAZAAR · Women of the Year",
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Cetim marrom luxuoso com caimento perfeito e aura de capa de revista.',
          en: 'Luxe espresso satin with an impeccable silhouette and cover-star aura.',
          es: 'Satén marrón de lujo con caída perfecta y aura de portada de revista.',
          th: 'เดรสซาตินสีน้ำตาลเอสเปรสโซทรงสวยเฉียบ เปล่งออร่าระดับปกนิตยสาร',
        },
        imagem: '/assets/aistudio/bazaar_wacay_46495f1f.jpg',
        imagemAlt: "Yoko Apasra — Harper's BAZAAR Women of the Year",
      },
      {
        id: 'look-07',
        titulo: {
          pt: 'Vestido Creme Guerlain',
          en: 'Guerlain Ivory Cutout Gown',
          es: 'Vestido Crema Guerlain',
          th: 'ชุดเดรสสีครีม Guerlain',
        },
        evento: {
          pt: 'Guerlain · Perfumer Visionary Exhibition',
          en: 'Guerlain · Perfumer Visionary Exhibition',
          es: 'Guerlain · Perfumer Visionary Exhibition',
          th: 'Guerlain · Perfumer Visionary Exhibition',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Drapeado creme super delicado com sandálias verdes de laço, pura perfeição fashion.',
          en: 'Dreamy cream draped gown with sage bow heels, effortless high-fashion perfection.',
          es: 'Drapeado crema delicado con sandalias verdes de lazo, pura perfección fashion.',
          th: 'เดรสสีครีมจับจีบละมุนจับคู่รองเท้าโบว์สีเขียวอ่อน สวยหวานมีสไตล์ลงตัวสุดๆ',
        },
        imagem:
          '/assets/aistudio/Guerlain_Perfumer_Visionary_Since_1828__exhibition._5c35c0a1.jpg',
        imagemAlt: 'Yoko Apasra — Vestido Creme Guerlain',
      },
      {
        id: 'look-08',
        titulo: {
          pt: 'Vestido Vermelho Icônico',
          en: 'Iconic Crimson Satin Dress',
          es: 'Vestido Rojo Icónico',
          th: 'เดรสสีแดงเพลิงสุดไอคอนิก',
        },
        evento: {
          pt: 'House of Sephora',
          en: 'House of Sephora',
          es: 'House of Sephora',
          th: 'House of Sephora',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Vermelho vibrante com cauda impecável, radiante e absolutamente inesquecível.',
          en: 'Vibrant crimson with a sweeping drape, radiant and completely unforgettable.',
          es: 'Rojo vibrante con caída impecable, radiante y absolutamente inolvidable.',
          th: 'เดรสสีแดงสดทรงสวยสะกดทุกสายตา เปล่งประกายโดดเด่นจนลืมไม่ลง',
        },
        imagem: '/assets/aistudio/House_of_Sepora_vestido_vermelho_b5aa4aef.jpg',
        imagemAlt: 'Yoko Apasra — Vestido Vermelho House of Sephora',
      },
      {
        id: 'look-09',
        titulo: {
          pt: 'Mini Vestido Champanhe',
          en: 'Champagne Silk Mini Dress',
          es: 'Minivestido Champán',
          th: 'มินิเดรสผ้าซาตินสีแชมเปญ',
        },
        evento: {
          pt: 'The Code · CANITT',
          en: 'The Code · CANITT',
          es: 'The Code · CANITT',
          th: 'The Code · CANITT',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Cetim champanhe minimalista e chiquérrimo que brilha com sofisticação moderna.',
          en: 'Chic minimalist champagne satin glowing with sleek modern sophistication.',
          es: 'Satén champán minimalista y elegante que brilla con sofisticación moderna.',
          th: 'มินิเดรสผ้าซาตินสีแชมเปญเรียบหรู สวยแพงและทันสมัยไร้ที่ติ',
        },
        imagem: '/assets/aistudio/The_code_CANITT_4045b4f9.jpg',
        imagemAlt: 'Yoko Apasra — Mini Vestido Champanhe CANITT',
      },
      {
        id: 'look-10',
        titulo: {
          pt: 'Seda Rosa com Renda',
          en: 'Blush Silk & Lace Dress',
          es: 'Seda Rosa con Encaje',
          th: 'เดรสผ้าไหมสีชมพูอ่อนแต่งลูกไม้',
        },
        evento: {
          pt: 'Gems Pavilion',
          en: 'Gems Pavilion',
          es: 'Gems Pavilion',
          th: 'Gems Pavilion',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Seda rosé com renda delicada e sandálias de cristais, puro encanto de joia.',
          en: 'Delicate blush silk with fine lace and crystal heels, pure jewel-like charm.',
          es: 'Seda rosada con encaje delicado y sandalias de cristales, puro encanto de joya.',
          th: 'เดรสผ้าไหมสีชมพูละมุนแต่งขอบลูกไม้คู่รองเท้าคริสตัล งดงามดุจอัญมณีล้ำค่า',
        },
        imagem: '/assets/aistudio/Under_the_spell_of__gemspavilion___5c61bea7.jpg',
        imagemAlt: 'Yoko Apasra — Seda Rosa com Renda Gems Pavilion',
      },
      {
        id: 'look-11',
        titulo: {
          pt: 'Seda Azul-Noite com Renda',
          en: 'Midnight Navy Satin & Lace',
          es: 'Seda Azul Noche con Encaje',
          th: 'เดรสซาตินสีกรมท่าแต่งลูกไม้',
        },
        evento: {
          pt: 'Central x Guerlain · #CentralxGuerlainxYoko',
          en: 'Central x Guerlain · #CentralxGuerlainxYoko',
          es: 'Central x Guerlain · #CentralxGuerlainxYoko',
          th: 'Central x Guerlain · #CentralxGuerlainxYoko',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Cetim azul-noite fluido com renda na cintura, pura elegância e presença hipnotizante.',
          en: 'Flowing midnight satin with delicate waist lace, pure mesmerizing elegance.',
          es: 'Satén azul noche fluido con encaje en la cintura, pura elegancia hipnotizante.',
          th: 'เดรสซาตินสีกรมท่าพริ้วสวยแต่งลูกไม้ช่วงเอว สง่างามและมีเสน่ห์สะกดสายตา',
        },
        imagem: '/assets/aistudio/Yoko_252a1b1c.jpg',
        imagemAlt: 'Yoko Apasra — Seda Azul-Noite com Renda Central x Guerlain',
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
          pt: 'Glow Angelical Rosado',
          en: 'Angelic Rosy Glow',
          es: 'Glow Angelical Rosado',
          th: 'ลุคโกลว์อมชมพูสุดละมุน',
        },
        evento: {
          pt: 'Calm with Intent · 09 de Fevereiro',
          en: 'Calm with Intent · February 9',
          es: 'Calm with Intent · 9 de Febrero',
          th: 'Calm with Intent · 9 กุมภาพันธ์',
        },
        data: {
          pt: 'Fevereiro · 2026',
          en: 'February · 2026',
          es: 'Febrero · 2026',
          th: 'กุมภาพันธ์ · 2026',
        },
        detalhes: {
          pt: 'Blush rosado suave e pele iluminada com delicadeza celestial irresistível.',
          en: 'Soft rosy blush and luminous skin glowing with irresistible angelic grace.',
          es: 'Rubor rosado suave y piel luminosa con una delicadeza celestial irresistible.',
          th: 'แก้มชมพูระเรื่อและผิวโกลว์ใส ละมุนน่ารักดุจนางฟ้า',
        },
        imagem: '/assets/aistudio/09_Fevereiro_ensaio_Calm_with_intent_75f10fef.jpg',
        imagemAlt: 'Yoko Apasra — Glow Angelical Rosado',
      },
      {
        id: 'make-02',
        titulo: {
          pt: 'Pele Iluminada Natural',
          en: 'Sun-Kissed Dewy Glow',
          es: 'Piel Iluminada Natural',
          th: 'ผิวฉ่ำโกลว์ธรรมชาติ',
        },
        evento: {
          pt: 'Ensaio · 11 de Maio',
          en: 'Editorial · May 11',
          es: 'Sesión · 11 de Mayo',
          th: 'แฟชั่นเซต · 11 พฤษภาคม',
        },
        data: {
          pt: 'Maio · 2026',
          en: 'May · 2026',
          es: 'Mayo · 2026',
          th: 'พฤษภาคม · 2026',
        },
        detalhes: {
          pt: 'Pele viçosa com brilho natural e bochechas coradas, beleza pura e radiante.',
          en: 'Dewy glowing skin and sun-kissed cheeks, pure effortless radiance.',
          es: 'Piel fresca con brillo natural y mejillas sonrojadas, belleza pura y radiante.',
          th: 'งานผิวฉ่ำวาวสุขภาพดีแก้มระเรื่อ สวยใสเป็นธรรมชาติเปล่งประกาย',
        },
        imagem: '/assets/aistudio/11_Maio_40f2bc45.jpg',
        imagemAlt: 'Yoko Apasra — Pele Iluminada Natural',
      },
      {
        id: 'make-06',
        titulo: {
          pt: 'Delineado Fashion de Cinema',
          en: 'Runway Cinema Cat-Eye',
          es: 'Delineado Fashion de Cine',
          th: 'เมคอัพแคทอายส์แฟชั่นระดับภาพยนตร์',
        },
        evento: {
          pt: 'Recriação de Cinema · Vogue',
          en: 'Movie Look Recreation · Vogue',
          es: 'Recreación de Cine · Vogue',
          th: 'ลุคแฟชั่นจากภาพยนตร์ · Vogue',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Olhar gatinho afiado e pele bronzeada impecável, pura perfeição de capa.',
          en: 'Sharp feline liner and flawless sculpted warmth, pure cover-star perfection.',
          es: 'Delineado felino perfecto y piel esculpida impecable, pura magia de portada.',
          th: 'แคทอายส์เฉียบคมและงานผิวสวยเป๊ะทุกองศา ลุคแฟชั่นปังระดับปกนิตยสาร',
        },
        imagem:
          '/assets/aistudio/One_of_my_favorite_looks_from_the_movie__so_I_had_to_recreate_it._a70a0dbb.jpg',
        imagemAlt: 'Yoko Apasra — Delineado Fashion de Cinema',
      },
      {
        id: 'make-07',
        titulo: {
          pt: 'Beleza Etérea Mística',
          en: 'Ethereal Mystic Beauty',
          es: 'Belleza Etérea Mística',
          th: 'เมคอัพลุคสวยสง่าดุจเทพธิดา',
        },
        evento: {
          pt: 'A Gentle Heart, An Unyielding Spirit',
          en: 'A Gentle Heart, An Unyielding Spirit',
          es: 'A Gentle Heart, An Unyielding Spirit',
          th: 'A Gentle Heart, An Unyielding Spirit',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Pele de porcelana e olhar delicado com brilho mágico, simplesmente encantadora.',
          en: 'Porcelain radiance and delicate luminous eyes, truly enchanting.',
          es: 'Piel de porcelana y mirada delicada con brillo mágico, simplemente encantadora.',
          th: 'ผิวผ่องดุจพอร์ซเลนและดวงตาสวยละมุน เปล่งประกายมนต์เสน่ห์น่าหลงใหล',
        },
        imagem: '/assets/aistudio/A_gentle_heart__an_unyielding_spirit_51d1591a.jpg',
        imagemAlt: 'Yoko Apasra — Beleza Etérea Mística',
      },
      {
        id: 'make-08',
        titulo: {
          pt: 'Glamour Boneca & Gloss Pêssego',
          en: 'Doll-Eye Glam & Peach Gloss',
          es: 'Glamour Muñeca y Gloss Melocotón',
          th: 'ลุคตุ๊กตาหวานฉ่ำและลิปกลอสพีช',
        },
        evento: {
          pt: 'ELLE Fashion Week',
          en: 'ELLE Fashion Week',
          es: 'ELLE Fashion Week',
          th: 'ELLE Fashion Week',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Olhar iluminado com cílios de boneca, blush pêssego e gloss impecável.',
          en: 'Luminous doll eyes, soft peach blush, and radiant gloss perfection.',
          es: 'Mirada luminosa con pestañas de muñeca, rubor melocotón y gloss impecable.',
          th: 'ดวงตาเปล่งประกายขนตาหวานฉ่ำ แก้มพีชละมุน และลิปกลอสสวยไร้ที่ติ',
        },
        imagem: '/assets/aistudio/Elle_Fashion_Week_61878434.jpg',
        imagemAlt: 'Yoko Apasra — Glamour Boneca & Gloss Pêssego (ELLE Fashion Week)',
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
        id: 'hair-02',
        titulo: {
          pt: 'Ondas Longas com Franja',
          en: 'Long Waves & Soft Bangs',
          es: 'Ondas Largas con Flequillo',
          th: 'ผมลอนยาวคู่หน้าม้าสุดละมุน',
        },
        evento: {
          pt: 'A Casual Day & A Happy Heart',
          en: 'A Casual Day & A Happy Heart',
          es: 'A Casual Day & A Happy Heart',
          th: 'A Casual Day & A Happy Heart',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Ondas longas cheias de brilho e franja delicada, irresistivelmente encantadora.',
          en: 'Glossy long waves and delicate bangs for an irresistibly sweet charm.',
          es: 'Ondas largas llenas de brillo y flequillo delicado, irresistiblemente encantadora.',
          th: 'ผมลอนยาวเงางามคู่หน้าม้าซีทรูสุดละมุน น่ารักสดใสเกินต้าน',
        },
        imagem: '/assets/aistudio/A_casual_day_and_a_happy_heart._744171a8.jpg',
        imagemAlt: 'Yoko Apasra — Ondas Longas com Franja',
      },
      {
        id: 'hair-04',
        titulo: {
          pt: 'Liso Espelhado Clássico',
          en: 'Mirror-Sleek Long Hair',
          es: 'Liso Espejo Clásico',
          th: 'ผมตรงยาวดำขลับเงางาม',
        },
        evento: {
          pt: 'All Black · 06 de Fevereiro',
          en: 'All Black · February 6',
          es: 'All Black · 6 de Febrero',
          th: 'All Black · 6 กุมภาพันธ์',
        },
        data: {
          pt: 'Fevereiro · 2026',
          en: 'February · 2026',
          es: 'Febrero · 2026',
          th: 'กุมภาพันธ์ · 2026',
        },
        detalhes: {
          pt: 'Liso longo com brilho espelhado deslumbrante que exalta sua beleza natural.',
          en: 'Silky mirror-shine straight hair framing her natural beauty to perfection.',
          es: 'Liso largo con brillo espejo deslumbrante que realza su belleza natural.',
          th: 'ผมตรงยาวดำขลับเงางามดุจกระจก ขับความสวยใสเป็นธรรมชาติได้อย่างลงตัว',
        },
        imagem: '/assets/aistudio/all_Black_06_fevereiro_7a06d072.jpg',
        imagemAlt: 'Yoko Apasra — Liso Espelhado Clássico',
      },
      {
        id: 'hair-05',
        titulo: {
          pt: 'Trança Lateral Romântica',
          en: 'Romantic Side Braid',
          es: 'Trenza Lateral Romántica',
          th: 'เปียข้างพริ้วสไตล์โรแมนติก',
        },
        evento: {
          pt: 'Ciao · 17 de Outubro',
          en: 'Ciao · October 17',
          es: 'Ciao · 17 de Octubre',
          th: 'Ciao · 17 ตุลาคม',
        },
        data: {
          pt: 'Outubro · 2026',
          en: 'October · 2026',
          es: 'Octubre · 2026',
          th: 'ตุลาคม · 2026',
        },
        detalhes: {
          pt: 'Trança lateral romântica com fios soltos, digna de um conto de fadas.',
          en: 'Enchanting loose side braid with wispy strands straight out of a fairytale.',
          es: 'Trenza lateral romántica con mechones delicados, digna de un cuento de hadas.',
          th: 'เปียข้างพริ้วละมุนพร้อมปอยผมอ่อนหวาน สวยสะกดดุจเจ้าหญิงในเทพนิยาย',
        },
        imagem: '/assets/aistudio/Ciao_17_Outubro_5738c461.jpg',
        imagemAlt: 'Yoko Apasra — Trança Lateral Romântica',
      },
      {
        id: 'hair-09',
        titulo: {
          pt: 'Preso Lateral com Borboleta',
          en: 'Ethereal Butterfly Hairpin Style',
          es: 'Recogido Lateral con Mariposa',
          th: 'ผมรวบข้างประดับปิ่นผีเสื้อ',
        },
        evento: {
          pt: 'Serene · 14 de Setembro',
          en: 'Serene · September 14',
          es: 'Serene · 14 de Septiembre',
          th: 'Serene · 14 กันยายน',
        },
        data: {
          pt: 'Setembro · 2026',
          en: 'September · 2026',
          es: 'Septiembre · 2026',
          th: 'กันยายน · 2026',
        },
        detalhes: {
          pt: 'Preso lateral etéreo com presilha de borboleta, pura poesia e delicadeza.',
          en: 'Ethereal side-swept style with a butterfly hairpin, pure celestial poetry.',
          es: 'Recogido lateral etéreo con broche de mariposa, pura poesía y delicadeza.',
          th: 'ทรงผมรวบข้างประดับปิ่นผีเสื้อสุดประณีต งามละมุนดุจเทพธิดา',
        },
        imagem: '/assets/aistudio/serene_14_Setembro_b512f0df.jpg',
        imagemAlt: 'Yoko Apasra — Preso Lateral com Borboleta',
      },
      {
        id: 'hair-10',
        titulo: {
          pt: 'Tranças Duplas Fashion',
          en: 'High-Fashion Double Braids',
          es: 'Trenzas Dobles Fashion',
          th: 'ทรงผมเปียคู่สุดชิค',
        },
        evento: {
          pt: 'PUCCI “PALIO”',
          en: 'PUCCI “PALIO”',
          es: 'PUCCI “PALIO”',
          th: 'PUCCI “PALIO”',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Tranças duplas cheias de atitude, modernas e irresistivelmente estilosas.',
          en: 'Bold fashion-forward double braids bursting with modern attitude and charm.',
          es: 'Trenzas dobles llenas de actitud, modernas e irresistiblemente estilosas.',
          th: 'ทรงผมเปียคู่สุดชิคเต็มไปด้วยสไตล์และความมั่นใจ สดใสโดดเด่นสะดุดตา',
        },
        imagem:
          '/assets/aistudio/Stepping_into_the_bold_and_vibrant_world_of_PUCCI__PALIO__75c6bb37.jpg',
        imagemAlt: 'Yoko Apasra — Tranças Duplas Fashion (PUCCI PALIO)',
      },
      {
        id: 'hair-11',
        titulo: {
          pt: 'Rabo de Cavalo Ondulado Retrô',
          en: 'Retro Wavy High Ponytail',
          es: 'Coleta Alta Ondulada Retro',
          th: 'ผมหางม้าสูงลอนคลื่นสไตล์เรโทร',
        },
        evento: {
          pt: 'LOVE GALAXY · Stories of Love Universe',
          en: 'LOVE GALAXY · Stories of Love Universe',
          es: 'LOVE GALAXY · Stories of Love Universe',
          th: 'LOVE GALAXY · Stories of Love Universe',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Rabo de cavalo alto com ondas volumosas e charme clássico de diva.',
          en: 'Voluminous wavy high ponytail radiating pure vintage diva charm.',
          es: 'Coleta alta con ondas voluminosas y encanto clásico de diva.',
          th: 'หางม้าสูงลอนคลื่นพริ้วสวยมีวอลลุ่ม เปล่งเสน่ห์คลาสสิกสง่างามดุจดีว่า',
        },
        imagem: '/assets/aistudio/LOVE_GALAXY___Stories_of_Love_Universe_-_8f76ec29.jpg',
        imagemAlt: 'Yoko Apasra — Rabo de Cavalo Ondulado Retrô (LOVE GALAXY)',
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
          pt: 'Apasra Takes France',
          en: 'Apasra Takes France',
          es: 'Apasra Takes France',
          th: 'Apasra Takes France',
        },
        evento: {
          pt: 'A Timeless Pause · França',
          en: 'A Timeless Pause · France',
          es: 'A Timeless Pause · Francia',
          th: 'A Timeless Pause · ฝรั่งเศส',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Presença deslumbrante na França, esbanjando realeza e elegância atemporal.',
          en: 'Breathtaking presence in France, radiating royalty and timeless elegance.',
          es: 'Presencia deslumbrante en Francia, irradiando realeza y elegancia atemporal.',
          th: 'ปรากฏตัวอย่างสง่างามในฝรั่งเศส เปล่งประกายออร่าหรูหราเหนือกาลเวลา',
        },
        imagem: '/assets/aistudio/A_timeless_pause._APASRA_TAKES_FRANCE_b6587fc7.jpg',
        imagemAlt: 'Yoko Apasra — Apasra Takes France',
      },
      {
        id: 'evento-02',
        titulo: {
          pt: 'Festa de Aniversário',
          en: 'Birthday Celebration',
          es: 'Celebración de Cumpleaños',
          th: 'งานฉลองวันเกิด',
        },
        evento: {
          pt: 'Yoko Birthday Event',
          en: 'Yoko Birthday Event',
          es: 'Yoko Birthday Event',
          th: 'Yoko Birthday Event',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Uma celebração mágica e emocionante, iluminada pelo brilho único da Yoko no palco.',
          en: 'A magical, heartwarming celebration illuminated by Yoko’s radiant stage glow.',
          es: 'Una celebración mágica y emotiva, iluminada por el brillo único de Yoko en el escenario.',
          th: 'งานฉลองวันเกิดสุดมหัศจรรย์และอบอุ่น เปล่งประกายด้วยรอยยิ้มและออร่าบนเวทีของ Yoko',
        },
        imagem: '/assets/aistudio/Aniversario_b353fe75.jpg',
        imagemAlt: 'Yoko Apasra — Festa de Aniversário',
      },
      {
        id: 'evento-03',
        titulo: {
          pt: 'House of Sephora',
          en: 'House of Sephora',
          es: 'House of Sephora',
          th: 'House of Sephora',
        },
        evento: {
          pt: 'House of Sephora · Aparição Especial',
          en: 'House of Sephora · Special Appearance',
          es: 'House of Sephora · Aparición Especial',
          th: 'House of Sephora · การปรากฏตัวสุดพิเศษ',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Chegada arrebatadora de vermelho que roubou todos os olhares e flashes.',
          en: 'Showstopping entrance in red that effortlessly stole every spotlight.',
          es: 'Llegada arrebatadora de rojo que conquistó todas las miradas y flashes.',
          th: 'ปรากฏตัวสุดสะกดในชุดเดรสสีแดงเพลิง ดึงดูดทุกสายตาและแสงแฟลชทั้งงาน',
        },
        imagem: '/assets/aistudio/House_of_Sepora_vestido_vermelho_b5aa4aef.jpg',
        imagemAlt: 'Yoko Apasra — House of Sephora',
      },
      {
        id: 'evento-04',
        titulo: {
          pt: 'Never Fade Project',
          en: 'Never Fade Project',
          es: 'Never Fade Project',
          th: 'Never Fade Project',
        },
        evento: {
          pt: 'Never Fade Screening · 06.06.2026',
          en: 'Never Fade Screening · 06.06.2026',
          es: 'Never Fade Screening · 06.06.2026',
          th: 'Never Fade Screening · 06.06.2026',
        },
        data: {
          pt: 'Junho · 2026',
          en: 'June · 2026',
          es: 'Junio · 2026',
          th: 'มิถุนายน · 2026',
        },
        detalhes: {
          pt: 'Noite inesquecível e cheia de carinho celebrando um projeto especial ao lado dos fãs.',
          en: 'An unforgettable, heartfelt evening celebrating a special project with fans.',
          es: 'Una noche inolvidable llena de cariño celebrando un proyecto especial junto a los fans.',
          th: 'ค่ำคืนสุดพิเศษที่เต็มไปด้วยความประทับใจและความอบอุ่นเคียงข้างแฟนคลับ',
        },
        imagem: '/assets/aistudio/Never_Fade_Project_1c15d80c.jpg',
        imagemAlt: 'Yoko Apasra — Never Fade Project',
      },
      {
        id: 'evento-05',
        titulo: {
          pt: 'ELLE Fashion Week',
          en: 'ELLE Fashion Week',
          es: 'ELLE Fashion Week',
          th: 'ELLE Fashion Week',
        },
        evento: {
          pt: 'Front Row Ready · ELLE Fashion Week',
          en: 'Front Row Ready · ELLE Fashion Week',
          es: 'Front Row Ready · ELLE Fashion Week',
          th: 'Front Row Ready · ELLE Fashion Week',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Brilho absoluto na primeira fila, encantando câmeras com charme e sofisticação.',
          en: 'Pure front-row radiance, captivating every camera with effortless glamour.',
          es: 'Brillo absoluto en primera fila, cautivando cámaras con encanto y sofisticación.',
          th: 'เจิดจรัสสะกดทุกเลนส์กล้องในแถวหน้าฟรอนต์โรว์ด้วยเสน่ห์สุดแกลม',
        },
        imagem: '/assets/aistudio/Front_row_ready._ELLE_FASHION_WEEK_fc12126e.jpg',
        imagemAlt: 'Yoko Apasra — ELLE Fashion Week',
      },
      {
        id: 'evento-06',
        titulo: {
          pt: 'DMD Line Up',
          en: 'DMD Line Up',
          es: 'DMD Line Up',
          th: 'DMD Line Up',
        },
        evento: {
          pt: 'An Unforgettable Night · DMD Line Up',
          en: 'An Unforgettable Night · DMD Line Up',
          es: 'An Unforgettable Night · DMD Line Up',
          th: 'An Unforgettable Night · DMD Line Up',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Uma noite memorável em que Yoko brilhou com imponência e magnetismo puro.',
          en: 'An unforgettable night where Yoko shone with magnetic grace and poise.',
          es: 'Una noche memorable en la que Yoko brilló con presencia y puro magnetismo.',
          th: 'ค่ำคืนสุดประทับใจที่ Yoko เปล่งออร่าความสง่างามและเสน่ห์น่าหลงใหลเกินต้าน',
        },
        imagem:
          '/assets/aistudio/An_unforgettable_night_with_unforgettable_people_DMD_LINE_UP_b54f5579.jpg',
        imagemAlt: 'Yoko Apasra — DMD Line Up',
      },
    ],
  },
  {
    id: 'melhor-foto-casual',
    numero: '05',
    nome: {
      pt: 'MELHOR FOTO CASUAL',
      en: 'BEST CASUAL PHOTO',
      es: 'MEJOR FOTO CASUAL',
      th: 'ภาพลุคแคชชวลยอดเยี่ยม',
    },
    subtitulo: {
      pt: 'Momentos espontâneos, leveza do dia a dia e o charme natural da Yoko.',
      en: 'Candid everyday moments, effortless warmth, and Yoko’s natural charm.',
      es: 'Momentos espontáneos, frescura cotidiana y el encanto natural de Yoko.',
      th: 'โมเมนต์สบายๆ เป็นธรรมชาติ และเสน่ห์แสนอบอุ่นในวันพักผ่อนของ Yoko',
    },
    textoBotao: {
      pt: 'VOTAR NESTA FOTO',
      en: 'VOTE FOR THIS PHOTO',
      es: 'VOTAR POR ESTA FOTO',
      th: 'โหวตภาพนี้',
    },
    itens: [
      {
        id: 'casual-01',
        titulo: {
          pt: 'Night Mood sob as Estrelas',
          en: 'Starry Night Mood',
          es: 'Night Mood bajo las Estrellas',
          th: 'มู้ดยามค่ำคืนใต้แสงดาว',
        },
        evento: {
          pt: 'Night Mood',
          en: 'Night Mood',
          es: 'Night Mood',
          th: 'Night Mood',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Momento aconchegante sob o teto estrelado, transbordando charme natural e doçura.',
          en: 'Cozy moment beneath a starry ceiling, radiating effortless natural charm.',
          es: 'Momento acogedor bajo un techo estrellado, derrochando encanto natural y dulzura.',
          th: 'โมเมนต์สบายๆ ใต้เพดานดวงดาว เปล่งประกายเสน่ห์น่ารักเป็นธรรมชาติสุดๆ',
        },
        imagem: '/assets/aistudio/night_mood_14f87aaf.jpg',
        imagemAlt: 'Yoko Apasra — Night Mood sob as Estrelas',
      },
      {
        id: 'casual-02',
        titulo: {
          pt: 'Calma & Companhia Felina',
          en: 'Stillness with Soul',
          es: 'Calma y Compañía Felina',
          th: 'ความสงบแสนอบอุ่นกับเจ้าเหมียว',
        },
        evento: {
          pt: 'Stillness with Soul',
          en: 'Stillness with Soul',
          es: 'Stillness with Soul',
          th: 'Stillness with Soul',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Ternura pura ao lado do gatinho, capturando toda a leveza e paz da Yoko.',
          en: 'Pure tenderness beside the kitty, capturing Yoko’s serene everyday grace.',
          es: 'Ternura pura junto al gatito, capturando toda la calma y dulzura de Yoko.',
          th: 'โมเมนต์ละมุนแสนอบอุ่นเคียงข้างน้องแมว สบายตาและน่ารักเต็มร้อย',
        },
        imagem: '/assets/aistudio/Stillness_with_soul_dbd095f1.jpg',
        imagemAlt: 'Yoko Apasra — Stillness with Soul',
      },
      {
        id: 'casual-03',
        titulo: {
          pt: 'Sorriso na Livraria',
          en: 'Lost in Stories',
          es: 'Sonrisa en la Librería',
          th: 'รอยยิ้มสดใสในร้านหนังสือ',
        },
        evento: {
          pt: 'Lost in Stories',
          en: 'Lost in Stories',
          es: 'Lost in Stories',
          th: 'Lost in Stories',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Sorriso radiante com óculos retrô e pilha de livros, impossível não se apaixonar.',
          en: 'Radiant smile with retro glasses and a stack of books, utterly heartwarming.',
          es: 'Sonrisa radiante con gafas retro y pila de libros, imposible no enamorarse.',
          th: 'รอยยิ้มสดใสกับแว่นตาวินเทจและกองหนังสือ น่ารักละลายใจสุดๆ',
        },
        imagem: '/assets/aistudio/lost_in_stories_2959e6e2.jpg',
        imagemAlt: 'Yoko Apasra — Lost in Stories',
      },
      {
        id: 'casual-04',
        titulo: {
          pt: 'Passeio no Aquário',
          en: 'Dreamy Aquarium Visit',
          es: 'Paseo en el Acuario',
          th: 'เดินเล่นชมอควาเรียมสุดชิล',
        },
        evento: {
          pt: 'Passeio · 06 de Julho',
          en: 'Day Out · July 6',
          es: 'Paseo · 6 de Julio',
          th: 'วันพักผ่อน · 6 กรกฎาคม',
        },
        data: {
          pt: 'Julho · 2026',
          en: 'July · 2026',
          es: 'Julio · 2026',
          th: 'กรกฎาคม · 2026',
        },
        detalhes: {
          pt: 'Perfil poético iluminado pelo azul do aquário, beleza serena de filme.',
          en: 'Poetic profile bathed in ocean blue, serene cinematic beauty.',
          es: 'Perfil poético iluminado por el azul del acuario, belleza serena de película.',
          th: 'มุมข้างสุดละมุนท่ามกลางแสงสีฟ้าของอควาเรียม สวยชวนฝันราวกับฉากในหนัง',
        },
        imagem: '/assets/aistudio/06_JULHO_Passeio_6030c437.jpg',
        imagemAlt: 'Yoko Apasra — Passeio no Aquário',
      },
      {
        id: 'casual-05',
        titulo: {
          pt: 'Tarde no Café',
          en: 'Cozy Café Afternoon',
          es: 'Tarde de Café',
          th: 'บ่ายวันสบายที่คาเฟ่',
        },
        evento: {
          pt: 'Servindo Café',
          en: 'Coffee Time',
          es: 'Hora del Café',
          th: 'โมเมนต์คาเฟ่',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Doçura e espontaneidade servindo cafés, pura leveza de um dia perfeito.',
          en: 'Sweet candid café moment full of warmth and effortless charm.',
          es: 'Dulzura y espontaneidad sirviendo cafés, pura ligereza de un día perfecto.',
          th: 'ลุคสบายๆ ถือถาดกาแฟในคาเฟ่ น่ารักสดใสเป็นกันเองสุดๆ',
        },
        imagem: '/assets/aistudio/Servindo_caf__29b10683.jpg',
        imagemAlt: 'Yoko Apasra — Tarde no Café',
      },
      {
        id: 'casual-06',
        titulo: {
          pt: 'Minhas Próprias Cores',
          en: 'Walking in My Own Colors',
          es: 'Con Mis Propios Colores',
          th: 'สดใสในสีสันของตัวเอง',
        },
        evento: {
          pt: 'Proudly Walking in My Own Colors',
          en: 'Proudly Walking in My Own Colors',
          es: 'Proudly Walking in My Own Colors',
          th: 'Proudly Walking in My Own Colors',
        },
        data: {
          pt: '2026',
          en: '2026',
          es: '2026',
          th: '2026',
        },
        detalhes: {
          pt: 'Estilo autêntico e meias arco-íris cheias de alegria, encantadora em cada detalhe.',
          en: 'Authentic street charm and joyful rainbow socks, effortlessly adorable in every detail.',
          es: 'Estilo auténtico y calcetines arcoíris llenos de alegría, encantadora en cada detalle.',
          th: 'ลุคเดินซูเปอร์มาร์เก็ตสุดเก๋กับถุงเท้าสีรุ้งสดใส น่ารักมีเอกลักษณ์ทุกมุม',
        },
        imagem: '/assets/aistudio/Proudly_walking_in_my_own_colors.__8881cda7.jpg',
        imagemAlt: 'Yoko Apasra — Proudly Walking in My Own Colors',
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
 * Resolve o título canônico em português de um indicado pelo ID,
 * garantindo contagem unificada na planilha independente do idioma do fã.
 */
export function obterTituloCanonicoPt(itemId: string): string {
  for (const cat of CATEGORIAS) {
    const found = cat.itens.find((item) => item.id === itemId);
    if (found) return found.titulo.pt;
  }
  return itemId;
}

/**
 * ============================================================================
 * INTEGRAÇÃO PRONTA PARA GOOGLE SHEETS (GOOGLE APPS SCRIPT)
 * Envia 1 linha completa por votação concluída (espelhando 1:1 o Firestore).
 * ============================================================================
 */
export async function enviarCedulaParaPlanilha(cedula: CedulaPlanilha): Promise<void> {
  const endpoint = GOOGLE_SHEETS_WEBAPP_URL.trim();
  if (!endpoint || !endpoint.startsWith('https://')) {
    return;
  }

  try {
    await fetch(endpoint, {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(cedula),
    });
  } catch (erro) {
    console.warn('Não foi possível enviar a cédula para o Google Sheets:', erro);
  }
}
