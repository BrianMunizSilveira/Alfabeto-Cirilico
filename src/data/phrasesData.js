// Frases e mini-diálogos A1 (passo 7 da expansão)
// Campos: id (nome do MP3), frase, leitura pt-BR, tradução, tema,
// dica e lacuna (palavra escondida no exercício de completar).
// Áudios em public/assets/audio/frases/<id>.mp3

const phrasesData = [
  { id: "menia-zovut", frase: "Меня зовут Брайан.", leitura: "miniá zavút Bráian", traducao: "Meu nome é Brian.", tema: "apresentacao", dica: "Literalmente 'me chamam Brian': меня = me, зовут = chamam.", lacuna: "зовут" },
  { id: "ia-iz-brazilii", frase: "Я из Бразилии.", leitura: "iá iz Brazílii", traducao: "Eu sou do Brasil.", tema: "apresentacao", dica: "Из = de (origem). Бразилия vira Бразилии depois de из.", lacuna: "Бразилии" },
  { id: "ia-zhivu", frase: "Я живу в Гуарульюсе.", leitura: "iá jivú v Guarulhiúsi", traducao: "Eu moro em Guarulhos.", tema: "apresentacao", dica: "Живу é a forma de 'eu' de жить (morar).", lacuna: "живу" },
  { id: "ia-programmist", frase: "Я программист.", leitura: "iá pragramíst", traducao: "Eu sou programador.", tema: "apresentacao", dica: "Sem verbo 'ser' no presente: só я + profissão.", lacuna: "программист" },
  { id: "kak-dela", frase: "Как дела?", leitura: "kak dilá", traducao: "Como vão as coisas? / Tudo bem?", tema: "apresentacao", dica: "A pergunta clássica depois do привет.", lacuna: "дела" },
  { id: "kak-tebia-zovut", frase: "Как тебя зовут?", leitura: "kak tibiá zavút", traducao: "Como você se chama?", tema: "apresentacao", dica: "Тебя é a forma de 'você' depois de как.", lacuna: "тебя" },
  { id: "otkuda-ty", frase: "Откуда ты?", leitura: "atkúda ty", traducao: "De onde você é?", tema: "apresentacao", dica: "Откуда = de onde.", lacuna: "Откуда" },
  { id: "skolko-let", frase: "Сколько тебе лет?", leitura: "skólka tibié let", traducao: "Quantos anos você tem?", tema: "apresentacao", dica: "Literalmente 'quantos anos para você'.", lacuna: "лет" },
  { id: "ia-uchu-russkii", frase: "Я учу русский язык.", leitura: "iá utchú rúskii iazýk", traducao: "Eu estudo russo.", tema: "apresentacao", dica: "Учу vem de учить (aprender/ensinar).", lacuna: "русский" },
  { id: "ia-liubliu-russkii", frase: "Я люблю русский язык.", leitura: "iá liubliú rúskii iazýk", traducao: "Eu amo a língua russa.", tema: "apresentacao", dica: "Люблю você já conhece dos verbos.", lacuna: "люблю" },
  { id: "eto-moi-drug", frase: "Это мой друг.", leitura: "éta moi druk", traducao: "Este é meu amigo.", tema: "basico", dica: "Это = isto/este. Sem verbo 'ser'.", lacuna: "мой" },
  { id: "ona-doma", frase: "Она дома.", leitura: "aná dóma", traducao: "Ela está em casa.", tema: "basico", dica: "Дома = em casa, forma pronta para decorar.", lacuna: "дома" },
  { id: "ia-student", frase: "Я студент.", leitura: "iá studiént", traducao: "Eu sou estudante.", tema: "basico", dica: "De novo sem 'ser': я + quem você é.", lacuna: "студент" },
  { id: "gde-metro", frase: "Где метро?", leitura: "gdié mitró", traducao: "Onde fica o metrô?", tema: "cidade", dica: "Где = onde. A pergunta que salva viagem.", lacuna: "метро" },
  { id: "gde-magazin", frase: "Где магазин?", leitura: "gdié magazín", traducao: "Onde fica a loja?", tema: "cidade", dica: "Mesma estrutura: где + lugar.", lacuna: "магазин" },
  { id: "ia-hochu-kofe", frase: "Я хочу кофе.", leitura: "iá rratchú kófe", traducao: "Eu quero café.", tema: "comida", dica: "Хочу + o que você quer, sem mudar a palavra.", lacuna: "кофе" },
  { id: "ia-hochu-chai", frase: "Я хочу чай с сахаром.", leitura: "iá rratchú tchai s sárraram", traducao: "Eu quero chá com açúcar.", tema: "comida", dica: "С = com; сахар vira сахаром depois dele.", lacuna: "сахаром" },
  { id: "skolko-stoit", frase: "Сколько это стоит?", leitura: "skólka éta stóit", traducao: "Quanto custa isto?", tema: "compras", dica: "Стоит = custa. Сколько você viu na idade.", lacuna: "стоит" },
  { id: "ia-kupiliu", frase: "Я куплю это.", leitura: "iá kupliú éta", traducao: "Eu vou comprar isto.", tema: "compras", dica: "Куплю é o futuro de купить.", lacuna: "куплю" },
  { id: "eto-dorogo", frase: "Это очень дорого.", leitura: "éta ótchen dórago", traducao: "Isto é muito caro.", tema: "compras", dica: "Очень = muito, você já conhece.", lacuna: "дорого" },
  { id: "ia-ne-ponimaiu", frase: "Я не понимаю.", leitura: "iá ni panimáiu", traducao: "Eu não entendo.", tema: "conversa", dica: "Не antes do verbo nega a frase.", lacuna: "понимаю" },
  { id: "govorite-medlennee", frase: "Говорите медленнее, пожалуйста.", leitura: "gavaríti miédliniei, pajálusta", traducao: "Fale mais devagar, por favor.", tema: "conversa", dica: "A frase que salva quem está aprendendo.", lacuna: "медленнее" },
  { id: "povtorite", frase: "Повторите, пожалуйста.", leitura: "paftaríti, pajálusta", traducao: "Repita, por favor.", tema: "conversa", dica: "Повторите = repita (formal).", lacuna: "Повторите" },
  { id: "ia-ne-znaiu", frase: "Я не знаю.", leitura: "iá ni znáiu", traducao: "Eu não sei.", tema: "conversa", dica: "Знаю você já conhece; не nega.", lacuna: "знаю" },
  { id: "segodnia-horosho", frase: "Сегодня хорошая погода.", leitura: "sivódnia rraróchaia pagóda", traducao: "Hoje o tempo está bom.", tema: "tempo", dica: "Погода = tempo/clima. Сегодня com Г soando v.", lacuna: "погода" },
  { id: "zavtra-voskresene", frase: "Завтра воскресенье.", leitura: "záftra vaskrisiénie", traducao: "Amanhã é domingo.", tema: "tempo", dica: "Sem verbo: завтра + dia da semana.", lacuna: "воскресенье" },
  { id: "ia-rabotaiu", frase: "Я работаю каждый день.", leitura: "iá rabótaiu kájdy dien", traducao: "Eu trabalho todo dia.", tema: "rotina", dica: "Работаю é a forma de 'eu' de работать.", lacuna: "работаю" },
  { id: "ia-vstaiu-rano", frase: "Я встаю рано.", leitura: "iá fstaiú rána", traducao: "Eu acordo/levanto cedo.", tema: "rotina", dica: "Встаю vem de вставать.", lacuna: "рано" },
  { id: "mne-nravitsia", frase: "Мне нравится эта книга.", leitura: "mnié nrávitsa éta kníga", traducao: "Eu gosto deste livro.", tema: "gostos", dica: "Мне нравится = 'me agrada': o russo diz ao contrário.", lacuna: "нравится" },
  { id: "ia-hochu-spat", frase: "Я хочу спать.", leitura: "iá rratchú spat", traducao: "Eu quero dormir.", tema: "rotina", dica: "Хочу + infinitivo: quero + dormir.", lacuna: "спать" },
]

export const dialoguesData = [
  {
    id: "apresentacao",
    titulo: "Apresentação",
    falas: [
      { id: "apresentacao-1", quem: "A", frase: "Привет! Как тебя зовут?", leitura: "priviét! kak tibiá zavút", traducao: "Oi! Como você se chama?" },
      { id: "apresentacao-2", quem: "B", frase: "Привет! Меня зовут Брайан.", leitura: "priviét! miniá zavút Bráian", traducao: "Oi! Meu nome é Brian." },
      { id: "apresentacao-3", quem: "A", frase: "Откуда ты, Брайан?", leitura: "atkúda ty, Bráian", traducao: "De onde você é, Brian?" },
      { id: "apresentacao-4", quem: "B", frase: "Я из Бразилии. Я живу в Гуарульюсе.", leitura: "iá iz Brazílii. iá jivú v Guarulhiúsi", traducao: "Sou do Brasil. Moro em Guarulhos." },
      { id: "apresentacao-5", quem: "A", frase: "Очень приятно!", leitura: "ótchen priiátna", traducao: "Muito prazer!" },
      { id: "apresentacao-6", quem: "B", frase: "Мне тоже очень приятно.", leitura: "mnié tóje ótchen priiátna", traducao: "O prazer é meu também." },
    ]
  },
  {
    id: "cafe",
    titulo: "No café",
    falas: [
      { id: "cafe-1", quem: "A", frase: "Добрый день! Что вы хотите?", leitura: "dóbry dien! chto vy rratíti", traducao: "Boa tarde! O que o senhor quer?" },
      { id: "cafe-2", quem: "B", frase: "Я хочу кофе, пожалуйста.", leitura: "iá rratchú kófe, pajálusta", traducao: "Eu quero um café, por favor." },
      { id: "cafe-3", quem: "A", frase: "С сахаром?", leitura: "s sárraram", traducao: "Com açúcar?" },
      { id: "cafe-4", quem: "B", frase: "Да, с сахаром. Сколько это стоит?", leitura: "da, s sárraram. skólka éta stóit", traducao: "Sim, com açúcar. Quanto custa?" },
      { id: "cafe-5", quem: "A", frase: "Сто рублей.", leitura: "sto rubléi", traducao: "Cem rublos." },
      { id: "cafe-6", quem: "B", frase: "Спасибо!", leitura: "spassíba", traducao: "Obrigado!" },
    ]
  },
  {
    id: "rua",
    titulo: "Pedindo informação",
    falas: [
      { id: "rua-1", quem: "A", frase: "Извините, где метро?", leitura: "izviníti, gdié mitró", traducao: "Com licença, onde fica o metrô?" },
      { id: "rua-2", quem: "B", frase: "Метро там, справа.", leitura: "mitró tam, správa", traducao: "O metrô é ali, à direita." },
      { id: "rua-3", quem: "A", frase: "Спасибо! А где магазин?", leitura: "spassíba! a gdié magazín", traducao: "Obrigado! E onde fica a loja?" },
      { id: "rua-4", quem: "B", frase: "Магазин здесь, слева.", leitura: "magazín zdies, sliêva", traducao: "A loja é aqui, à esquerda." },
      { id: "rua-5", quem: "A", frase: "Отлично, спасибо!", leitura: "atlítchna, spassíba", traducao: "Ótimo, obrigado!" },
    ]
  },
  {
    id: "estudo",
    titulo: "Falando de estudo",
    falas: [
      { id: "estudo-1", quem: "A", frase: "Ты говоришь по-русски?", leitura: "ty gavarích pa-rúski", traducao: "Você fala russo?" },
      { id: "estudo-2", quem: "B", frase: "Немного. Я учу русский язык.", leitura: "nimnóga. iá utchú rúskii iazýk", traducao: "Um pouco. Eu estudo russo." },
      { id: "estudo-3", quem: "A", frase: "Почему?", leitura: "patchimú", traducao: "Por quê?" },
      { id: "estudo-4", quem: "B", frase: "Я люблю русский язык!", leitura: "iá liubliú rúskii iazýk", traducao: "Eu amo a língua russa!" },
      { id: "estudo-5", quem: "A", frase: "Отлично! Удачи!", leitura: "atlítchna! udátchi", traducao: "Ótimo! Boa sorte!" },
    ]
  },
]

export default phrasesData
