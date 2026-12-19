// Primeiras 50 palavras (passo 5 da expansão A1: ler palavras)
// Campos: palavra, leitura aproximada em pt-BR, tradução, tema e dica
// (a regra de leitura ou o ponto que confunde um brasileiro).
// A leitura é muleta temporária: a interface permite escondê-la.

const wordsData = [
  { palavra: "привет", leitura: "priviét", traducao: "oi (informal)", tema: "saudacoes", dica: "O Е depois de consoante amolece ela e soa é: pri-viét." },
  { palavra: "пока", leitura: "paká", traducao: "tchau", tema: "saudacoes", dica: "O primeiro О é átono e reduz para a: pa-ká." },
  { palavra: "спасибо", leitura: "spassíba", traducao: "obrigado", tema: "saudacoes", dica: "O О final é átono e soa a: spa-ssi-ba." },
  { palavra: "пожалуйста", leitura: "pajálusta", traducao: "por favor / de nada", tema: "saudacoes", dica: "O Ж soa j e o Й é quase mudo: pa-já-lus-ta." },
  { palavra: "да", leitura: "da", traducao: "sim", tema: "saudacoes", dica: "Igual ao que parece: da." },
  { palavra: "нет", leitura: "niét", traducao: "não", tema: "saudacoes", dica: "O Е amolece o Н: niét, numa sílaba só." },
  { palavra: "хорошо", leitura: "rrarachó", traducao: "bem / bom", tema: "saudacoes", dica: "Х = rr aspirado, Ш = ch, e os О átonos viram a." },
  { palavra: "здравствуйте", leitura: "zdrástvuiti", traducao: "olá (formal)", tema: "saudacoes", dica: "A palavra mais famosa e mais temida: o primeiro В quase some. Zdrást-vui-ti." },
  { palavra: "мама", leitura: "mama", traducao: "mãe", tema: "pessoas", dica: "Cognato perfeito para começar." },
  { palavra: "папа", leitura: "papa", traducao: "pai", tema: "pessoas", dica: "Outro cognato: papa." },
  { palavra: "друг", leitura: "druk", traducao: "amigo", tema: "pessoas", dica: "Consoante final ensurdece: o Г final soa k." },
  { palavra: "я", leitura: "iá", traducao: "eu", tema: "pessoas", dica: "Uma letra só: Я no início soa iá." },
  { palavra: "ты", leitura: "tî", traducao: "você (informal)", tema: "pessoas", dica: "O Ы é o som que não existe em português: entre i e u, no fundo da garganta." },
  { palavra: "он", leitura: "on", traducao: "ele", tema: "pessoas", dica: "Você já conhecia: on." },
  { palavra: "она", leitura: "aná", traducao: "ela", tema: "pessoas", dica: "O О átono vira a: a-ná." },
  { palavra: "мы", leitura: "mî", traducao: "nós", tema: "pessoas", dica: "Ы de novo: mî." },
  { palavra: "вы", leitura: "vî", traducao: "vocês / o senhor, a senhora", tema: "pessoas", dica: "В = v, Ы no fundo da garganta." },
  { palavra: "они", leitura: "aní", traducao: "eles / elas", tema: "pessoas", dica: "O О átono vira a: a-ní." },
  { palavra: "имя", leitura: "ímia", traducao: "nome", tema: "pessoas", dica: "O Я final depois de consoante soa ia curto." },
  { palavra: "дом", leitura: "dom", traducao: "casa", tema: "casa-cidade", dica: "Igual ao que parece: dom." },
  { palavra: "школа", leitura: "chkóla", traducao: "escola", tema: "casa-cidade", dica: "Ш = ch: chkó-la. Parente distante de 'escola'." },
  { palavra: "город", leitura: "górat", traducao: "cidade", tema: "casa-cidade", dica: "O Д final ensurdece e soa t; o segundo О reduz para a." },
  { palavra: "улица", leitura: "úlitsa", traducao: "rua", tema: "casa-cidade", dica: "Ц soa ts: ú-li-tsa." },
  { palavra: "магазин", leitura: "magazín", traducao: "loja", tema: "casa-cidade", dica: "Parece 'magazine', mas é loja." },
  { palavra: "книга", leitura: "kníga", traducao: "livro", tema: "casa-cidade", dica: "O Г aqui soa g mesmo, porque não está no fim." },
  { palavra: "машина", leitura: "machína", traducao: "carro", tema: "casa-cidade", dica: "Ш = ch: ma-chí-na. Você já viu no cartão do Ш." },
  { palavra: "журнал", leitura: "jurnál", traducao: "revista", tema: "casa-cidade", dica: "Ж = j: jur-nál. Parente de 'jornal', mas é revista." },
  { palavra: "банк", leitura: "bank", traducao: "banco", tema: "casa-cidade", dica: "Cognato: bank." },
  { palavra: "вода", leitura: "vadá", traducao: "água", tema: "comida", dica: "O О átono vira a: va-dá." },
  { palavra: "хлеб", leitura: "rrliép", traducao: "pão", tema: "comida", dica: "Х = rr, Е amolece o Л, Б final ensurdece para p." },
  { palavra: "чай", leitura: "tchai", traducao: "chá", tema: "comida", dica: "Ч = tch: tchai. Quase igual ao português." },
  { palavra: "кофе", leitura: "kófe", traducao: "café", tema: "comida", dica: "Cognato: kó-fe." },
  { palavra: "молоко", leitura: "malakó", traducao: "leite", tema: "comida", dica: "Dois О átonos viram a: ma-la-kó." },
  { palavra: "яблоко", leitura: "iáblaka", traducao: "maçã", tema: "comida", dica: "Я no início soa iá; os О finais reduzem para a." },
  { palavra: "мир", leitura: "mir", traducao: "mundo / paz", tema: "basico", dica: "Uma palavra, dois significados bonitos." },
  { palavra: "время", leitura: "vrémia", traducao: "tempo", tema: "basico", dica: "O Я final soa ia curto: vré-mia." },
  { palavra: "день", leitura: "dién", traducao: "dia", tema: "basico", dica: "O Ь amolece o Н e some: dién, uma sílaba." },
  { palavra: "ночь", leitura: "notch", traducao: "noite", tema: "basico", dica: "Ч = tch no fim: notch." },
  { palavra: "утро", leitura: "útra", traducao: "manhã", tema: "basico", dica: "O О final reduz para a: ú-tra." },
  { palavra: "вечер", leitura: "viétcher", traducao: "entardecer / noite", tema: "basico", dica: "Ч = tch: vié-tcher." },
  { palavra: "сегодня", leitura: "sivódnia", traducao: "hoje", tema: "basico", dica: "Armadilha clássica: o Г aqui soa v. Si-vód-nia." },
  { palavra: "завтра", leitura: "záftra", traducao: "amanhã", tema: "basico", dica: "O В antes de consoante ensurdece para f: záf-tra." },
  { palavra: "язык", leitura: "iazîk", traducao: "língua / idioma", tema: "basico", dica: "Я inicial = iá, Ы no meio, Г final ensurdecido para k." },
  { palavra: "Россия", leitura: "Rassía", traducao: "Rússia", tema: "basico", dica: "О átono vira a: Ra-ssi-ia." },
  { palavra: "Бразилия", leitura: "Brazília", traducao: "Brasil", tema: "basico", dica: "O seu país em cirílico: Bra-zí-li-ia." },
  { palavra: "люблю", leitura: "liubliú", traducao: "amo / gosto de", tema: "verbos", dica: "Ю depois de consoante amolece ela: liu-bliú." },
  { palavra: "хочу", leitura: "rratchú", traducao: "quero", tema: "verbos", dica: "Х = rr, Ч = tch: rra-tchú." },
  { palavra: "знаю", leitura: "znáiu", traducao: "sei / conheço", tema: "verbos", dica: "Ю final soa iu curto: zná-iu." },
  { palavra: "работа", leitura: "rabóta", traducao: "trabalho", tema: "verbos", dica: "О átono inicial vira a: ra-bó-ta." },
  { palavra: "очень", leitura: "ótchen", traducao: "muito", tema: "basico", dica: "Ч = tch e o Ь amolece o Н: ó-tchen." },
]

export const WORD_THEMES = [
  { key: 'todos', label: 'Todas' },
  { key: 'saudacoes', label: 'Saudações' },
  { key: 'pessoas', label: 'Pessoas' },
  { key: 'comida', label: 'Comida e bebida' },
  { key: 'casa-cidade', label: 'Casa e cidade' },
  { key: 'basico', label: 'Básico' },
  { key: 'verbos', label: 'Verbos' }
]

export default wordsData
