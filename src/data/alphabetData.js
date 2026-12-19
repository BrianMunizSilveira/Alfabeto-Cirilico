// Dados do alfabeto cirílico russo — versão pt-BR
//
// Substitui src/data/alphabetData.js sem exigir mudança nos componentes:
// os campos antigos (maiuscula, minuscula, latin, pronuncia, exemplo)
// continuam existindo, agora com pronúncia aproximada em português
// brasileiro em vez de grafia inglesa (ye, zh, kh, ch, sh, ee, oo).
//
// Campos novos, prontos para os próximos passos (filtros honestos,
// selo de falsa amiga, feedback que explica, progresso por letra):
//   nome       — nome da letra, como se fala em russo
//   dica       — o ponto que mais confunde um brasileiro nesta letra
//   grupo      — 'vogal-dura' | 'vogal-mole' | 'consoante' | 'semivogal' | 'sinal'
//   falsaAmiga — forma conhecida do latim, som diferente (В, Н, Р, С, Х, У)
//   leitura    — como a palavra de exemplo se lê, em grafia pt-BR
//   traducao   — tradução do exemplo; o TestMode já procura este campo
//                (letter.traducao) e, sem ele, "Completar Palavra"
//                mostrava os parênteses vazios: "___ай ()"
//
// Regras mantidas de propósito:
//   - exemplo começa com a palavra russa (o quiz faz exemplo.split(' ')[0])
//   - a palavra de exemplo contém a letra e tem 3+ letras
//     (o quiz só usa palavras com mais de 2 letras em "Completar Palavra")
//   - pronuncia é curta e única por letra, porque vira alternativa no quiz

const alphabetData = [
  { maiuscula: 'А', minuscula: 'а', nome: 'a', latin: 'A', pronuncia: 'a', dica: 'Igual ao A do português.', grupo: 'vogal-dura', falsaAmiga: false, exemplo: 'мама (mama) — mãe', leitura: 'mama', traducao: 'mãe' },
  { maiuscula: 'Б', minuscula: 'б', nome: 'bê', latin: 'B', pronuncia: 'b', dica: 'Forma nova, som de B. Não confundir com В, que é V.', grupo: 'consoante', falsaAmiga: false, exemplo: 'банк (bank) — banco', leitura: 'bank', traducao: 'banco' },
  { maiuscula: 'В', minuscula: 'в', nome: 'vê', latin: 'V', pronuncia: 'v', dica: 'Parece B, mas soa V.', grupo: 'consoante', falsaAmiga: true, exemplo: 'вода (vadá) — água', leitura: 'vadá', traducao: 'água' },
  { maiuscula: 'Г', minuscula: 'г', nome: 'guê', latin: 'G', pronuncia: 'g', dica: 'Sempre G de gato, nunca de gente.', grupo: 'consoante', falsaAmiga: false, exemplo: 'гитара (guitára) — violão', leitura: 'guitára', traducao: 'violão' },
  { maiuscula: 'Д', minuscula: 'д', nome: 'dê', latin: 'D', pronuncia: 'd', dica: 'Forma nova, som de D.', grupo: 'consoante', falsaAmiga: false, exemplo: 'дом (dom) — casa', leitura: 'dom', traducao: 'casa' },
  { maiuscula: 'Е', minuscula: 'е', nome: 'ié', latin: 'Ié', pronuncia: 'ié', dica: 'No início da palavra soa ié; depois de consoante, amolece ela e soa é.', grupo: 'vogal-mole', falsaAmiga: false, exemplo: 'привет (priviét) — oi', leitura: 'priviét', traducao: 'oi' },
  { maiuscula: 'Ё', minuscula: 'ё', nome: 'ió', latin: 'Ió', pronuncia: 'ió', dica: 'Sempre tônico. Muitas vezes é escrito só Е, sem os dois pontos.', grupo: 'vogal-mole', falsaAmiga: false, exemplo: 'ёжик (iójik) — ouriço', leitura: 'iójik', traducao: 'ouriço' },
  { maiuscula: 'Ж', minuscula: 'ж', nome: 'jê', latin: 'J', pronuncia: 'j', dica: 'J de janela, um pouco mais duro.', grupo: 'consoante', falsaAmiga: false, exemplo: 'журнал (jurnál) — revista', leitura: 'jurnál', traducao: 'revista' },
  { maiuscula: 'З', minuscula: 'з', nome: 'zê', latin: 'Z', pronuncia: 'z', dica: 'Parece o número 3, soa Z.', grupo: 'consoante', falsaAmiga: false, exemplo: 'зима (zimá) — inverno', leitura: 'zimá', traducao: 'inverno' },
  { maiuscula: 'И', minuscula: 'и', nome: 'i', latin: 'I', pronuncia: 'i', dica: 'Som de I e amolece a consoante anterior. Parece N ao contrário.', grupo: 'vogal-mole', falsaAmiga: false, exemplo: 'мир (mir) — mundo, paz', leitura: 'mir', traducao: 'mundo, paz' },
  { maiuscula: 'Й', minuscula: 'й', nome: 'i curto', latin: 'I curto', pronuncia: 'i curto', dica: 'I bem curto, forma ditongo: мой = moi.', grupo: 'semivogal', falsaAmiga: false, exemplo: 'мой (moi) — meu', leitura: 'moi', traducao: 'meu' },
  { maiuscula: 'К', minuscula: 'к', nome: 'ká', latin: 'K', pronuncia: 'k', dica: 'Igual ao K.', grupo: 'consoante', falsaAmiga: false, exemplo: 'кофе (kófe) — café', leitura: 'kófe', traducao: 'café' },
  { maiuscula: 'Л', minuscula: 'л', nome: 'él', latin: 'L', pronuncia: 'l', dica: 'Forma nova, som de L.', grupo: 'consoante', falsaAmiga: false, exemplo: 'лампа (lámpa) — lâmpada', leitura: 'lámpa', traducao: 'lâmpada' },
  { maiuscula: 'М', minuscula: 'м', nome: 'ém', latin: 'M', pronuncia: 'm', dica: 'Igual ao M.', grupo: 'consoante', falsaAmiga: false, exemplo: 'молоко (malakó) — leite', leitura: 'malakó', traducao: 'leite' },
  { maiuscula: 'Н', minuscula: 'н', nome: 'én', latin: 'N', pronuncia: 'n', dica: 'Parece H, mas soa N.', grupo: 'consoante', falsaAmiga: true, exemplo: 'нос (nos) — nariz', leitura: 'nos', traducao: 'nariz' },
  { maiuscula: 'О', minuscula: 'о', nome: 'ó', latin: 'O', pronuncia: 'ó', dica: 'Tônico soa ó; sem acento, vira um A curto: окно = aknó.', grupo: 'vogal-dura', falsaAmiga: false, exemplo: 'окно (aknó) — janela', leitura: 'aknó', traducao: 'janela' },
  { maiuscula: 'П', minuscula: 'п', nome: 'pê', latin: 'P', pronuncia: 'p', dica: 'Forma nova, som de P. Não confundir com Р, que é R.', grupo: 'consoante', falsaAmiga: false, exemplo: 'папа (pápa) — pai', leitura: 'pápa', traducao: 'pai' },
  { maiuscula: 'Р', minuscula: 'р', nome: 'ér', latin: 'R', pronuncia: 'r', dica: 'Parece P, mas soa R vibrante: Россия = Rússia.', grupo: 'consoante', falsaAmiga: true, exemplo: 'рука (ruká) — mão, braço', leitura: 'ruká', traducao: 'mão, braço' },
  { maiuscula: 'С', minuscula: 'с', nome: 'és', latin: 'S', pronuncia: 's', dica: 'Parece C, mas soa S.', grupo: 'consoante', falsaAmiga: true, exemplo: 'спасибо (spasíba) — obrigado', leitura: 'spasíba', traducao: 'obrigado' },
  { maiuscula: 'Т', minuscula: 'т', nome: 'tê', latin: 'T', pronuncia: 't', dica: 'Igual ao T.', grupo: 'consoante', falsaAmiga: false, exemplo: 'телефон (telefôn) — telefone', leitura: 'telefôn', traducao: 'telefone' },
  { maiuscula: 'У', minuscula: 'у', nome: 'u', latin: 'U', pronuncia: 'u', dica: 'Parece Y, mas soa U.', grupo: 'vogal-dura', falsaAmiga: true, exemplo: 'улица (úlitsa) — rua', leitura: 'úlitsa', traducao: 'rua' },
  { maiuscula: 'Ф', minuscula: 'ф', nome: 'éf', latin: 'F', pronuncia: 'f', dica: 'Forma nova, som de F.', grupo: 'consoante', falsaAmiga: false, exemplo: 'фото (fóta) — foto', leitura: 'fóta', traducao: 'foto' },
  { maiuscula: 'Х', minuscula: 'х', nome: 'rrá', latin: 'Rr', pronuncia: 'rr', dica: 'Parece X, mas soa RR aspirado, do fundo da garganta.', grupo: 'consoante', falsaAmiga: true, exemplo: 'хлеб (rrliép) — pão', leitura: 'rrliép', traducao: 'pão' },
  { maiuscula: 'Ц', minuscula: 'ц', nome: 'tsé', latin: 'Ts', pronuncia: 'ts', dica: 'T e S juntos, num som só: центр = tsentr.', grupo: 'consoante', falsaAmiga: false, exemplo: 'центр (tsentr) — centro', leitura: 'tsentr', traducao: 'centro' },
  { maiuscula: 'Ч', minuscula: 'ч', nome: 'tchê', latin: 'Tch', pronuncia: 'tch', dica: 'Som de TCH, como em tchau.', grupo: 'consoante', falsaAmiga: false, exemplo: 'чай (tchai) — chá', leitura: 'tchai', traducao: 'chá' },
  { maiuscula: 'Ш', minuscula: 'ш', nome: 'chá', latin: 'Ch', pronuncia: 'ch', dica: 'CH de chave, bem duro.', grupo: 'consoante', falsaAmiga: false, exemplo: 'машина (machína) — carro', leitura: 'machína', traducao: 'carro' },
  { maiuscula: 'Щ', minuscula: 'щ', nome: 'chá longo', latin: 'Ch longo', pronuncia: 'ch longo', dica: 'CH longo e suave, diferente do Ш duro.', grupo: 'consoante', falsaAmiga: false, exemplo: 'ещё (ischó) — ainda, mais', leitura: 'ischó', traducao: 'ainda, mais' },
  { maiuscula: 'Ъ', minuscula: 'ъ', nome: 'sinal duro', latin: '', pronuncia: 'sinal duro', dica: 'Sem som: separa a consoante da vogal seguinte, sem amolecer.', grupo: 'sinal', falsaAmiga: false, exemplo: 'подъезд (padiést) — entrada do prédio', leitura: 'padiést', traducao: 'entrada do prédio' },
  { maiuscula: 'Ы', minuscula: 'ы', nome: 'y', latin: 'Y', pronuncia: 'entre i e u', dica: 'Som entre I e U curto, na garganta. Não existe em português.', grupo: 'vogal-dura', falsaAmiga: false, exemplo: 'сыр (syr) — queijo', leitura: 'syr', traducao: 'queijo' },
  { maiuscula: 'Ь', minuscula: 'ь', nome: 'sinal suave', latin: '', pronuncia: 'sinal suave', dica: 'Sem som: amolece a consoante anterior, como o NH/NY curto em день.', grupo: 'sinal', falsaAmiga: false, exemplo: 'день (dién) — dia', leitura: 'dién', traducao: 'dia' },
  { maiuscula: 'Э', minuscula: 'э', nome: 'é', latin: 'É', pronuncia: 'é', dica: 'É aberto, sem I antes. Diferente do Е, que é ié.', grupo: 'vogal-dura', falsaAmiga: false, exemplo: 'это (éta) — isto, é', leitura: 'éta', traducao: 'isto, é' },
  { maiuscula: 'Ю', minuscula: 'ю', nome: 'iú', latin: 'Iú', pronuncia: 'iú', dica: 'No início soa iú; depois de consoante, amolece ela e soa u.', grupo: 'vogal-mole', falsaAmiga: false, exemplo: 'юбка (iúpka) — saia', leitura: 'iúpka', traducao: 'saia' },
  { maiuscula: 'Я', minuscula: 'я', nome: 'iá', latin: 'Iá', pronuncia: 'iá', dica: 'No início soa iá; depois de consoante, amolece ela e soa a. Parece R ao contrário.', grupo: 'vogal-mole', falsaAmiga: false, exemplo: 'язык (iazýk) — língua, idioma', leitura: 'iazýk', traducao: 'língua, idioma' },
]

export default alphabetData
