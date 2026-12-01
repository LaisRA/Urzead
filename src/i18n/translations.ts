export type Idioma = 'pt' | 'en' | 'es' | 'th';

export interface IdiomaOption {
  code: Idioma;
  shortLabel: string;
  nativeName: string;
  htmlLang: string;
}

export const IDIOMAS_DISPONIVEIS: IdiomaOption[] = [
  { code: 'pt', shortLabel: 'PT', nativeName: 'Português', htmlLang: 'pt-BR' },
  { code: 'en', shortLabel: 'EN', nativeName: 'English', htmlLang: 'en' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', htmlLang: 'es' },
  { code: 'th', shortLabel: 'TH', nativeName: 'ภาษาไทย', htmlLang: 'th' },
];

/**
 * Detecta automaticamente o idioma preferido do navegador/região do visitante.
 */
export function detectarIdiomaNavegador(): Idioma {
  if (typeof navigator === 'undefined') return 'pt';

  const lista =
    navigator.languages && navigator.languages.length > 0
      ? navigator.languages
      : [navigator.language || 'pt'];

  for (const lang of lista) {
    const code = lang.toLowerCase();
    if (code.startsWith('pt')) return 'pt';
    if (code.startsWith('es')) return 'es';
    if (code.startsWith('th')) return 'th';
    if (code.startsWith('en')) return 'en';
  }

  return 'en';
}

export interface UITranslations {
  pageTitle: string;
  promotedBy: string;
  heroSubtitle: string;
  startVoting: string;
  progressOf: (voted: number, total: number) => string;
  progressDone: string;
  progressLabel: string;
  goToNextPending: string;
  goToClosing: string;
  playMusic: (name: string) => string;
  pauseMusic: (name: string) => string;
  minimizePlayer: string;
  hidePlayer: string;
  showPlayer: string;
  openInYouTube: string;
  musicHintTitle: string;
  musicHintPlay: string;
  musicHintCloseAria: string;
  lightMode: string;
  darkMode: string;
  changeLanguage: string;
  nomineeLabel: string;
  votedShort: string;
  voteRegistered: string;
  voteRegisteredCategory: string;
  voteRegisteredIn: (title: string) => string;
  yourChoice: string;
  expandPhoto: string;
  expandAria: (title: string) => string;
  prevAria: (cat: string) => string;
  nextAria: (cat: string) => string;
  desktopHint: string;
  modalHint: string;
  closeModalAria: string;
  toastVoted: (title: string) => string;
  inlineThankYouPrefix: string;
  inlineThankYouSuffix: string;
  advancingTo: (num: string, name: string) => string;
  advancingToSummary: string;
  closingTitle: string;
  closingDescription: string;
  winnerBadge: string;
  shareVotesButton: string;
  shareCopied: string;
  shareCopyButton: string;
  shareOnX: string;
  shareOnWhatsApp: string;
  shareCardSubtitle: string;
  downloadCardImage: string;
  generatingImage: string;
  imageSaved: string;
  shareIntro: string;
  shareCallToAction: string;
  socialHeading: string;
  bannerSubtitleLine1: string;
  bannerSubtitleLine2: string;
  bannerTagline: string;
  disclaimerTitle: string;
  disclaimerP1Before: string;
  disclaimerP1Bold1: string;
  disclaimerP1Mid: string;
  disclaimerP1Bold2: string;
  disclaimerP1After: string;
  disclaimerP2Before: string;
  disclaimerP2Bold: string;
  disclaimerP2After: string;
  privacyTitle: string;
  privacyP1Before: string;
  privacyP1Bold: string;
  privacyP1After: string;
  privacyP2: string;
  footerCopyright: string;
}

export const TRADUCOES: Record<Idioma, UITranslations> = {
  pt: {
    pageTitle: 'Yoko Apasra Awards 2026 — Promovido por Yoko FC Brasil',
    promotedBy: 'PROMOVIDO POR YOKO FC BRASIL',
    heroSubtitle: 'Escolha seus favoritos nas 5 categorias.',
    startVoting: 'Começar a Votar',
    progressOf: (v, t) => `${v} de ${t}`,
    progressDone: 'Concluído',
    progressLabel: 'categorias votadas',
    goToNextPending: 'Ir para a próxima categoria pendente',
    goToClosing: 'Ir para o encerramento',
    playMusic: (name) => `Tocar música: ${name}`,
    pauseMusic: (name) => `Pausar música: ${name}`,
    minimizePlayer: 'Minimizar player (a música continua tocando)',
    hidePlayer: 'Esconder',
    showPlayer: 'Mostrar player do YouTube',
    openInYouTube: 'Abrir no YouTube',
    musicHintTitle: 'Ouça enquanto vota',
    musicHintPlay: 'Tocar',
    musicHintCloseAria: 'Fechar aviso de música',
    lightMode: 'Ativar modo claro',
    darkMode: 'Ativar modo escuro',
    changeLanguage: 'Selecionar idioma',
    nomineeLabel: 'Indicado',
    votedShort: 'Voto registrado',
    voteRegistered: 'Voto registrado',
    voteRegisteredCategory: 'Voto registrado na categoria',
    voteRegisteredIn: (title) => `Voto já registrado em ${title}`,
    yourChoice: 'Sua escolha',
    expandPhoto: 'Ampliar',
    expandAria: (title) => `Ampliar foto de ${title}`,
    prevAria: (cat) => `Indicado anterior em ${cat}`,
    nextAria: (cat) => `Próximo indicado em ${cat}`,
    desktopHint: 'Toque na foto central para ampliar em alta nitidez ou nos laterais para explorar.',
    modalHint: 'Pressione ESC ou clique fora para retornar à passarela.',
    closeModalAria: 'Fechar visualização em tela cheia',
    toastVoted: (title) => `Obrigado! Seu voto em "${title}" foi registrado.`,
    inlineThankYouPrefix: 'Obrigado! Seu voto em ',
    inlineThankYouSuffix: ' foi registrado.',
    advancingTo: (num, name) => `Avançando para ${num} · ${name}...`,
    advancingToSummary: 'Levando você ao resumo das suas escolhas...',
    closingTitle: 'Obrigado por votar no Yoko Apasra Awards 2026',
    closingDescription: 'Suas 5 escolhas foram registradas nesta sessão.',
    winnerBadge: 'Escolhido',
    shareVotesButton: 'Compartilhar minhas escolhas',
    shareCopied: 'Link copiado!',
    shareCopyButton: 'Copiar link',
    shareOnX: 'Postar no X',
    shareOnWhatsApp: 'WhatsApp',
    shareCardSubtitle: 'Minhas 5 escolhas',
    downloadCardImage: 'Baixar foto',
    generatingImage: 'Gerando foto...',
    imageSaved: 'Foto salva!',
    shareIntro: 'Votei no Yoko Apasra Awards 2026!',
    shareCallToAction: 'Vote:',
    socialHeading: 'Redes oficiais da Yoko',
    bannerSubtitleLine1: 'FÃ-CLUBE BRASILEIRO DA',
    bannerSubtitleLine2: 'YOKO APASRA LERTPRASERT',
    bannerTagline: 'Um lugar seguro e acolhedor para a Yoko, os fãs e os Yobies.',
    disclaimerTitle: 'Aviso Importante',
    disclaimerP1Before: '',
    disclaimerP1Bold1: 'Esta não é uma votação oficial.',
    disclaimerP1Mid: ' Trata-se de uma ação independente criada por ',
    disclaimerP1Bold2: 'Yoko FC Brasil',
    disclaimerP1After:
      ', sem qualquer ligação, vínculo comercial ou representação oficial da artista Yoko Apasra Lertprasert ou de sua equipe.',
    disclaimerP2Before: 'O objetivo desta iniciativa ',
    disclaimerP2Bold: 'não é criticar ou denegrir',
    disclaimerP2After:
      ' nenhum look, maquiagem, penteado ou evento, mas sim celebrar a trajetória da artista e movimentar o fandom para interagirmos de forma leve, acolhedora e respeitosa.',
    privacyTitle: 'Política de Privacidade',
    privacyP1Before: 'Respeitamos a sua privacidade: ',
    privacyP1Bold: 'não coletamos dados pessoais',
    privacyP1After:
      ' (como nome, e-mail, login ou documentos), nem utilizamos cookies de rastreamento ou publicidade.',
    privacyP2:
      'Registramos apenas escolhas anônimas (categoria, opção escolhida, evento e data do voto) exclusivamente para apuração comunitária do fã-clube. Os resultados serão divulgados apenas no encerramento da ação.',
    footerCopyright:
      'Yoko Apasra Awards 2026 · Ação de entretenimento não oficial promovida por Yoko FC Brasil · Feito de fãs para fãs.',
  },
  en: {
    pageTitle: 'Yoko Apasra Awards 2026 — Hosted by Yoko FC Brasil',
    promotedBy: 'HOSTED BY YOKO FC BRASIL',
    heroSubtitle: 'Pick your favorites across all 5 categories.',
    startVoting: 'Start Voting',
    progressOf: (v, t) => `${v} of ${t}`,
    progressDone: 'Completed',
    progressLabel: 'categories voted',
    goToNextPending: 'Jump to next unvoted category',
    goToClosing: 'Jump to summary',
    playMusic: (name) => `Play music: ${name}`,
    pauseMusic: (name) => `Pause music: ${name}`,
    minimizePlayer: 'Minimize player (music keeps playing)',
    hidePlayer: 'Hide',
    showPlayer: 'Show YouTube player',
    openInYouTube: 'Open on YouTube',
    musicHintTitle: 'Listen while you vote',
    musicHintPlay: 'Play',
    musicHintCloseAria: 'Close music tip',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    changeLanguage: 'Select language',
    nomineeLabel: 'Nominee',
    votedShort: 'Vote recorded',
    voteRegistered: 'Vote recorded',
    voteRegisteredCategory: 'Vote recorded in this category',
    voteRegisteredIn: (title) => `Vote already recorded for ${title}`,
    yourChoice: 'Your choice',
    expandPhoto: 'Expand',
    expandAria: (title) => `Expand photo of ${title}`,
    prevAria: (cat) => `Previous nominee in ${cat}`,
    nextAria: (cat) => `Next nominee in ${cat}`,
    desktopHint: 'Click the center photo to view in full screen or click side looks to browse.',
    modalHint: 'Press ESC or click outside to return to the runway.',
    closeModalAria: 'Close fullscreen view',
    toastVoted: (title) => `Thank you! Your vote for "${title}" has been recorded.`,
    inlineThankYouPrefix: 'Thank you! Your vote for ',
    inlineThankYouSuffix: ' has been recorded.',
    advancingTo: (num, name) => `Moving to ${num} · ${name}...`,
    advancingToSummary: 'Taking you to your voting summary...',
    closingTitle: 'Thank you for voting in the Yoko Apasra Awards 2026',
    closingDescription: 'Your 5 selections have been recorded for this session.',
    winnerBadge: 'Selected',
    shareVotesButton: 'Share my picks',
    shareCopied: 'Link copied!',
    shareCopyButton: 'Copy link',
    shareOnX: 'Share on X',
    shareOnWhatsApp: 'WhatsApp',
    shareCardSubtitle: 'My 5 picks',
    downloadCardImage: 'Save image',
    generatingImage: 'Creating image...',
    imageSaved: 'Image saved!',
    shareIntro: 'I voted in the Yoko Apasra Awards 2026!',
    shareCallToAction: 'Vote:',
    socialHeading: "Yoko's Official Socials",
    bannerSubtitleLine1: 'BRAZILIAN FAN CLUB OF',
    bannerSubtitleLine2: 'YOKO APASRA LERTPRASERT',
    bannerTagline: 'A safe and welcoming space for Yoko, fans, and Yobies.',
    disclaimerTitle: 'Important Notice',
    disclaimerP1Before: '',
    disclaimerP1Bold1: 'This is not an official vote.',
    disclaimerP1Mid: ' It is an independent initiative created by ',
    disclaimerP1Bold2: 'Yoko FC Brasil',
    disclaimerP1After:
      ', with no official affiliation, commercial tie, or representation of artist Yoko Apasra Lertprasert or her management team.',
    disclaimerP2Before: 'The purpose of this event is ',
    disclaimerP2Bold: 'never to criticize or disparage',
    disclaimerP2After:
      ' any look, makeup, hairstyle, or event, but to celebrate the artist and engage the fandom in a warm, respectful, and joyful way.',
    privacyTitle: 'Privacy Policy',
    privacyP1Before: 'We respect your privacy: ',
    privacyP1Bold: 'we do not collect personal data',
    privacyP1After:
      ' (such as name, email, login, or IDs), nor do we use tracking cookies or ads.',
    privacyP2:
      'Only anonymous selections (category, chosen item, event, and timestamp) are tallied solely for community fan-club entertainment. Results will only be announced once voting closes.',
    footerCopyright:
      'Yoko Apasra Awards 2026 · Unofficial fan entertainment hosted by Yoko FC Brasil · Made by fans, for fans.',
  },
  es: {
    pageTitle: 'Yoko Apasra Awards 2026 — Promovido por Yoko FC Brasil',
    promotedBy: 'PROMOVIDO POR YOKO FC BRASIL',
    heroSubtitle: 'Elige tus favoritos en las 5 categorías.',
    startVoting: 'Comenzar a Votar',
    progressOf: (v, t) => `${v} de ${t}`,
    progressDone: 'Completado',
    progressLabel: 'categorías votadas',
    goToNextPending: 'Ir a la siguiente categoría pendiente',
    goToClosing: 'Ir al resumen final',
    playMusic: (name) => `Reproducir música: ${name}`,
    pauseMusic: (name) => `Pausar música: ${name}`,
    minimizePlayer: 'Minimizar reproductor (la música sigue sonando)',
    hidePlayer: 'Ocultar',
    showPlayer: 'Mostrar reproductor de YouTube',
    openInYouTube: 'Abrir en YouTube',
    musicHintTitle: 'Escucha al votar',
    musicHintPlay: 'Oír',
    musicHintCloseAria: 'Cerrar aviso de música',
    lightMode: 'Activar modo claro',
    darkMode: 'Activar modo oscuro',
    changeLanguage: 'Seleccionar idioma',
    nomineeLabel: 'Nominado',
    votedShort: 'Voto registrado',
    voteRegistered: 'Voto registrado',
    voteRegisteredCategory: 'Voto registrado en esta categoría',
    voteRegisteredIn: (title) => `Voto ya registrado en ${title}`,
    yourChoice: 'Tu elección',
    expandPhoto: 'Ampliar',
    expandAria: (title) => `Ampliar foto de ${title}`,
    prevAria: (cat) => `Nominado anterior en ${cat}`,
    nextAria: (cat) => `Siguiente nominado en ${cat}`,
    desktopHint: 'Haz clic en la foto central para ampliar o en los laterales para explorar.',
    modalHint: 'Pulsa ESC o haz clic fuera para volver a la pasarela.',
    closeModalAria: 'Cerrar vista en pantalla completa',
    toastVoted: (title) => `¡Gracias! Tu voto por "${title}" ha sido registrado.`,
    inlineThankYouPrefix: '¡Gracias! Tu voto por ',
    inlineThankYouSuffix: ' ha sido registrado.',
    advancingTo: (num, name) => `Avanzando a ${num} · ${name}...`,
    advancingToSummary: 'Llevándote al resumen de tus elecciones...',
    closingTitle: 'Gracias por votar en los Yoko Apasra Awards 2026',
    closingDescription: 'Tus 5 elecciones han sido registradas en esta sesión.',
    winnerBadge: 'Elegido',
    shareVotesButton: 'Compartir mis elecciones',
    shareCopied: '¡Enlace copiado!',
    shareCopyButton: 'Copiar enlace',
    shareOnX: 'Publicar en X',
    shareOnWhatsApp: 'WhatsApp',
    shareCardSubtitle: 'Mis 5 elecciones',
    downloadCardImage: 'Guardar foto',
    generatingImage: 'Creando foto...',
    imageSaved: '¡Foto guardada!',
    shareIntro: '¡Voté en los Yoko Apasra Awards 2026!',
    shareCallToAction: 'Vota:',
    socialHeading: 'Redes oficiales de Yoko',
    bannerSubtitleLine1: 'CLUB DE FANS BRASILEÑO DE',
    bannerSubtitleLine2: 'YOKO APASRA LERTPRASERT',
    bannerTagline: 'Un espacio seguro y acogedor para Yoko, los fans y los Yobies.',
    disclaimerTitle: 'Aviso Importante',
    disclaimerP1Before: '',
    disclaimerP1Bold1: 'Esta no es una votación oficial.',
    disclaimerP1Mid: ' Es una iniciativa independiente creada por ',
    disclaimerP1Bold2: 'Yoko FC Brasil',
    disclaimerP1After:
      ', sin ningún vínculo comercial, oficial ni representación de la artista Yoko Apasra Lertprasert o su equipo.',
    disclaimerP2Before: 'El objetivo de esta actividad ',
    disclaimerP2Bold: 'no es criticar ni denigrar',
    disclaimerP2After:
      ' ningún look, maquillaje, peinado o evento, sino celebrar a la artista e impulsar la interacción del fandom de manera amable y respetuosa.',
    privacyTitle: 'Política de Privacidad',
    privacyP1Before: 'Respetamos tu privacidad: ',
    privacyP1Bold: 'no recopilamos datos personales',
    privacyP1After:
      ' (como nombre, correo electrónico o cuentas), ni utilizamos cookies de rastreo o publicidad.',
    privacyP2:
      'Solo se registran votos anónimos (categoría, opción elegida, evento y fecha) exclusivamente para el entretenimiento de la comunidad. Los resultados se anunciarán únicamente al cierre.',
    footerCopyright:
      'Yoko Apasra Awards 2026 · Actividad no oficial promovida por Yoko FC Brasil · Hecho de fans para fans.',
  },
  th: {
    pageTitle: 'Yoko Apasra Awards 2026 — จัดโดย Yoko FC Brasil',
    promotedBy: 'จัดโดย YOKO FC BRASIL',
    heroSubtitle: 'เลือกตัวเลือกที่ชอบในทั้ง 5 หมวด',
    startVoting: 'เริ่มโหวต',
    progressOf: (v, t) => `${v} จาก ${t}`,
    progressDone: 'เสร็จสมบูรณ์',
    progressLabel: 'หมวดที่โหวตแล้ว',
    goToNextPending: 'ไปยังหมวดถัดไปที่ยังไม่ได้โหวต',
    goToClosing: 'ไปยังสรุปผลการโหวต',
    playMusic: (name) => `เล่นเพลง: ${name}`,
    pauseMusic: (name) => `หยุดเพลงชั่วคราว: ${name}`,
    minimizePlayer: 'ย่อเครื่องเล่น (เพลงยังเล่นต่อเนื่อง)',
    hidePlayer: 'ซ่อน',
    showPlayer: 'แสดงเครื่องเล่น YouTube',
    openInYouTube: 'เปิดใน YouTube',
    musicHintTitle: 'ฟังระหว่างโหวต',
    musicHintPlay: 'เล่น',
    musicHintCloseAria: 'ปิดคำแนะนำเพลง',
    lightMode: 'สลับเป็นโหมดสว่าง',
    darkMode: 'สลับเป็นโหมดมืด',
    changeLanguage: 'เลือกภาษา',
    nomineeLabel: 'ผู้เข้าชิง',
    votedShort: 'บันทึกโหวตแล้ว',
    voteRegistered: 'บันทึกโหวตแล้ว',
    voteRegisteredCategory: 'โหวตหมวดนี้แล้ว',
    voteRegisteredIn: (title) => `คุณได้โหวตให้ ${title} แล้ว`,
    yourChoice: 'ตัวเลือกของคุณ',
    expandPhoto: 'ขยายภาพ',
    expandAria: (title) => `ขยายภาพ ${title}`,
    prevAria: (cat) => `รายการก่อนหน้าใน ${cat}`,
    nextAria: (cat) => `รายการถัดไปใน ${cat}`,
    desktopHint: 'คลิกที่ภาพตรงกลางเพื่อขยายเต็มจอ หรือคลิกภาพด้านข้างเพื่อเลื่อนดู',
    modalHint: 'กดปุ่ม ESC หรือคลิกพื้นที่ว่างเพื่อกลับสู่หน้าหลัก',
    closeModalAria: 'ปิดหน้าต่างเต็มจอ',
    toastVoted: (title) => `ขอบคุณ! บันทึกคะแนนโหวตสำหรับ "${title}" เรียบร้อยแล้ว`,
    inlineThankYouPrefix: 'ขอบคุณ! บันทึกโหวตสำหรับ ',
    inlineThankYouSuffix: ' เรียบร้อยแล้ว',
    advancingTo: (num, name) => `กำลังพาไปยัง ${num} · ${name}...`,
    advancingToSummary: 'กำลังพาไปยังสรุปตัวเลือกของคุณ...',
    closingTitle: 'ขอบคุณที่ร่วมโหวตใน Yoko Apasra Awards 2026',
    closingDescription: 'บันทึกตัวเลือกทั้ง 5 หมวดของคุณเรียบร้อยแล้ว',
    winnerBadge: 'ตัวเลือกของคุณ',
    shareVotesButton: 'แชร์ตัวเลือกของฉัน',
    shareCopied: 'คัดลอกลิงก์แล้ว!',
    shareCopyButton: 'คัดลอกลิงก์',
    shareOnX: 'แชร์บน X',
    shareOnWhatsApp: 'WhatsApp',
    shareCardSubtitle: '5 ตัวเลือกของฉัน',
    downloadCardImage: 'บันทึกรูป',
    generatingImage: 'กำลังสร้างรูป...',
    imageSaved: 'บันทึกรูปแล้ว!',
    shareIntro: 'โหวต Yoko Apasra Awards 2026 แล้ว!',
    shareCallToAction: 'ร่วมโหวต:',
    socialHeading: 'ช่องทางทางการของ Yoko',
    bannerSubtitleLine1: 'แฟนคลับชาวบราซิลของ',
    bannerSubtitleLine2: 'YOKO APASRA LERTPRASERT',
    bannerTagline: 'พื้นที่ปลอดภัยและอบอุ่นสำหรับ Yoko แฟนคลับ และเหล่า Yobies',
    disclaimerTitle: 'ประกาศสำคัญ',
    disclaimerP1Before: '',
    disclaimerP1Bold1: 'นี่ไม่ใช่การโหวตอย่างเป็นทางการ',
    disclaimerP1Mid: ' เป็นกิจกรรมอิสระที่จัดทำขึ้นโดย ',
    disclaimerP1Bold2: 'Yoko FC Brasil',
    disclaimerP1After:
      ' โดยไม่มีความเกี่ยวข้องทางธุรกิจหรือเป็นตัวแทนอย่างเป็นทางการของศิลปิน Yoko Apasra Lertprasert หรือต้นสังกัดแต่อย่างใด',
    disclaimerP2Before: 'วัตถุประสงค์ของกิจกรรมนี้ ',
    disclaimerP2Bold: 'ไม่ใช่เพื่อวิจารณ์หรือดูหมิ่น',
    disclaimerP2After:
      ' ลุค เมคอัพ ทรงผม หรืออีเวนต์ใดๆ แต่เพื่อร่วมชื่นชมผลงานและสร้างสีสันให้แฟนด้อมได้ร่วมสนุกกันอย่างให้เกียรติและอบอุ่น',
    privacyTitle: 'นโยบายความเป็นส่วนตัว',
    privacyP1Before: 'เราเคารพความเป็นส่วนตัวของคุณ: ',
    privacyP1Bold: 'ไม่มีการเก็บข้อมูลส่วนบุคคลใดๆ',
    privacyP1After: ' (เช่น ชื่อ อีเมล หรือบัญชีผู้ใช้) และไม่มีคุกกี้ติดตามหรือโฆษณา',
    privacyP2:
      'ระบบจะบันทึกเฉพาะคะแนนโหวตแบบไม่ระบุตัวตน (หมวดหมู่ ตัวเลือก อีเวนต์ และเวลา) เพื่อความสนุกภายในคอมมูนิตี้แฟนคลับเท่านั้น โดยจะประกาศผลหลังปิดกิจกรรม',
    footerCopyright:
      'Yoko Apasra Awards 2026 · กิจกรรมแฟนคลับไม่เป็นทางการโดย Yoko FC Brasil · สร้างด้วยรักจากแฟนคลับเพื่อแฟนคลับ',
  },
};
