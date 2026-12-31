// Tudo o que muda de campanha para campanha fica aqui. O resto da sala não precisa ser mexido.
window.SALA = {
  titulo: '[AO VIVO 🔴] Como Ativar o Seu Caixa Eletrônico Pessoal no Mercado Financeiro',

  // Não há horário de início: cada pessoa vê o vídeo do zero quando entra na sala.

  // Vídeo: link direto de um .mp4 ou de um .m3u8 (HLS). PENDENTE: o Junior ainda vai hospedar o arquivo.
  video: 'teste/video-teste.mp4',
  duracao: null, // em segundos; null = lê do próprio vídeo

  // Ajuste fino do chat: se o vídeo começar alguns segundos antes da live original, ponha a diferença aqui.
  chatAtraso: 0,

  // Replay (mensagem de quinta 16h): a mesma sala com ?replay no link, liberada até este horário.
  replayAte: '2027-01-14T23:50:00-03:00',

  // Oferta: a partir de que segundo do vídeo o botão de compra aparece (a turma pediu o link por volta de 1h09).
  ofertaEm: 1 * 3600 + 9 * 60 + 25,
  oferta: {
    titulo: 'Programa Caixa Preta do Mercado Financeiro',
    de: 'R$ 4.450,00',
    parcela: '12x R$ 59,70',
    avista: 'ou R$ 597 à vista',
    botao: 'QUERO GARANTIR MINHA VAGA',
    checkout: 'https://pay.cakto.com.br/3cfx258_1598959', // Cakto, recebido em 2026-12-31
    vagasDe: 72, // barra "vagas preenchidas" sobe de 72% ...
    vagasAte: 96, // ... até 96% em 20 minutos
  },

  // Contador "assistindo agora"
  publico: { inicial: 180, pico: 1450, minutosAtePico: 14 },

  // Opcional: endereço que recebe as mensagens que o público digita (ex.: Apps Script de uma planilha).
  receberMensagens: '',
};
