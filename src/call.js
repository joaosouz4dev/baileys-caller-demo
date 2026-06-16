/**
 * baileys-caller-demo / src/call.js
 *
 * EXEMPLO ILUSTRATIVO de como iniciar uma chamada de voz no WhatsApp usando
 * Baileys + a ideia do projeto baileys-caller (NAO oficial).
 *
 * >>> LEIA ISTO <<<
 * - Este arquivo NAO foi pensado para rodar perfeitamente em producao.
 * - Baileys e baileys-caller sao projetos NAO oficiais (engenharia reversa do
 *   WhatsApp Web). Nao sao a Cloud API oficial da Meta.
 * - Automatizar uma conta pessoal viola os Termos do WhatsApp e pode resultar
 *   em BANIMENTO do numero. Use apenas para fins educativos e por sua conta e risco.
 * - A assinatura exata da funcao de "iniciar chamada" depende da versao/fork do
 *   baileys-caller e PODE MUDAR. Os pontos marcados com [ILUSTRATIVO] abaixo sao
 *   onde voce precisa adaptar a chamada real.
 *
 * Upstream: https://github.com/SheIITear/baileys-caller
 */

import makeWASocket, {
  useMultiFileAuthState,
  DisconnectReason,
} from '@whiskeysockets/baileys';
import { Boom } from '@hapi/boom';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

// -----------------------------------------------------------------------------
// Configuracao via variaveis de ambiente (veja .env.example)
// -----------------------------------------------------------------------------
const PHONE_NUMBER = process.env.PHONE_NUMBER; // numero a chamar, somente digitos
const SESSION_DIR = process.env.SESSION_DIR || 'auth_info';

if (!PHONE_NUMBER) {
  console.error('Defina PHONE_NUMBER no .env (formato internacional, somente digitos).');
  process.exit(1);
}

// Converte um numero (somente digitos) no JID de usuario do WhatsApp.
const toJid = (number) => `${number.replace(/\D/g, '')}@s.whatsapp.net`;

/**
 * [ILUSTRATIVO] Tenta iniciar uma chamada de voz para um JID.
 *
 * No baileys-caller, espera-se que o socket exponha algo como `offerCall` ou
 * `placeCall`. O NOME e a ASSINATURA exatos dependem do fork/versao e podem mudar.
 * Aqui detectamos qual metodo existe e o chamamos de forma defensiva.
 */
async function startCall(sock, jid) {
  // No baileys-caller a fabrica do socket (equivalente ao makeWASocket) deve
  // expor um destes metodos. Trocar conforme a API real do projeto.
  const offer =
    sock.offerCall?.bind(sock) ||
    sock.placeCall?.bind(sock) ||
    sock.call?.bind(sock);

  if (typeof offer !== 'function') {
    console.warn(
      '[ILUSTRATIVO] Nenhum metodo de chamada (offerCall/placeCall/call) foi encontrado neste socket.\n' +
        '              Com Baileys puro isto NAO existe. Use o baileys-caller e troque\n' +
        '              o makeWASocket pela fabrica dele que expoe o metodo de chamada.'
    );
    return;
  }

  console.log(`Iniciando chamada de voz para ${jid} ...`);
  // [ILUSTRATIVO] A forma de passar parametros (audio/video, opcoes) pode variar.
  // Exemplos possiveis: offer(jid), offer(jid, { isVideo: false }), offer([jid]).
  await offer(jid, { isVideo: false });
}

/**
 * Registra os eventos de chamada e reage a cada estado.
 * [ILUSTRATIVO] O payload do evento 'call' varia entre versoes; os campos
 * `status`/`state` podem ter outros nomes. Tratamos os estados tipicos.
 */
function wireCallEvents(sock) {
  sock.ev.on('call', (calls) => {
    for (const call of calls) {
      const state = call.status || call.state || 'unknown';
      switch (state) {
        case 'ringing':
        case 'offer':
          console.log(`[call] tocando (ringing) -> de/para ${call.from || call.chatId}`);
          break;
        case 'accept':
        case 'accepted':
          console.log('[call] chamada aceita pelo destinatario.');
          break;
        case 'reject':
        case 'rejected':
          console.log('[call] chamada rejeitada.');
          break;
        case 'timeout':
          console.log('[call] chamada expirou (timeout / sem resposta).');
          break;
        case 'terminate':
        case 'ended':
          console.log('[call] chamada encerrada.');
          break;
        default:
          console.log(`[call] estado: ${state}`, call);
      }
    }
  });
}

async function connectAndCall() {
  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);

  const sock = makeWASocket({
    auth: state,
    printQRInTerminal: false, // usamos pairing code, nao QR
  });

  sock.ev.on('creds.update', saveCreds);
  wireCallEvents(sock);

  // Pairing code: se ainda nao estamos registrados, pedimos o codigo de pareamento.
  if (!sock.authState.creds.registered) {
    const rl = readline.createInterface({ input, output });
    const number = (await rl.question(
      `Numero DESTE aparelho (o que vai discar), somente digitos [${PHONE_NUMBER}]: `
    )) || PHONE_NUMBER;
    rl.close();

    try {
      const code = await sock.requestPairingCode(number.replace(/\D/g, ''));
      console.log('\n==============================================');
      console.log(`  Pairing code: ${code}`);
      console.log('  WhatsApp > Aparelhos conectados > Conectar um aparelho');
      console.log('  > Conectar com numero de telefone > digite o codigo acima.');
      console.log('==============================================\n');
    } catch (err) {
      console.error('Falha ao solicitar pairing code:', err);
    }
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      console.log('Conectado ao WhatsApp.');

      // Pequena espera para a sessao estabilizar antes de discar.
      const jid = toJid(PHONE_NUMBER);
      try {
        await startCall(sock, jid);
      } catch (err) {
        console.error('Erro ao iniciar a chamada:', err);
      }
    }

    if (connection === 'close') {
      const statusCode = new Boom(lastDisconnect?.error)?.output?.statusCode;
      const shouldReconnect = statusCode !== DisconnectReason.loggedOut;
      console.log(
        `Conexao fechada (status ${statusCode}).`,
        shouldReconnect ? 'Tentando reconectar...' : 'Sessao deslogada, nao vou reconectar.'
      );

      // Reconexao basica: recria o socket se nao foi logout.
      if (shouldReconnect) {
        setTimeout(() => {
          connectAndCall().catch((e) => console.error('Falha na reconexao:', e));
        }, 2000);
      }
    }
  });
}

connectAndCall().catch((err) => {
  console.error('Erro fatal:', err);
  process.exit(1);
});
