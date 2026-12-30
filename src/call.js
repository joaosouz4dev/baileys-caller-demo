/**
 * baileys-caller-demo / src/call.js
 *
 * Exemplo educativo: origina uma chamada de voz no WhatsApp com o baileys-caller
 * (NAO oficial). Leia o DISCLAIMER.md antes de rodar.
 *
 * API usada: https://github.com/SheIITear/baileys-caller#api
 */

import { existsSync } from 'node:fs';
import { VoipClient } from 'baileys-caller';

// Configuracao via variaveis de ambiente (veja .env.example)
const phoneNumber = (process.env.PHONE_NUMBER ?? '').replace(/\D/g, '');
const authDir = process.env.SESSION_DIR || 'auth_info';
const audioSource = process.env.AUDIO_SOURCE || 'silence';
const durationMs = Number(process.env.CALL_DURATION_MS || 45_000);

function validateConfig() {
  if (!phoneNumber) {
    throw new Error('Defina PHONE_NUMBER no .env (formato internacional, somente digitos).');
  }
  if (audioSource !== 'silence' && !existsSync(audioSource)) {
    throw new Error(`Arquivo de audio nao encontrado: ${audioSource}`);
  }
  if (!Number.isFinite(durationMs) || durationMs <= 0) {
    throw new Error('CALL_DURATION_MS deve ser um numero maior que zero.');
  }
}

async function main() {
  validateConfig();

  const client = new VoipClient({ authDir });

  // Na primeira execucao, mostra um QR code no terminal.
  // Depois, a sessao salva em authDir e reutilizada.
  console.log('Conectando ao WhatsApp...');
  await client.connect();
  console.log('Conectado.');

  try {
    const call = await client.call(phoneNumber, { audioSource, durationMs });
    let answered = false;

    call.on('ringing', () => console.log('[call] tocando no destino.'));
    call.on('connected', () => {
      answered = true;
      console.log('[call] atendida.');
    });
    // call.on('audio', (pcm) => {}) entrega o audio do destinatario
    // em Float32Array, 16 kHz, mono.
    call.on('ended', (reason) => console.log(`[call] encerrada: ${reason}`));
    call.on('error', (err) => console.error('[call] erro:', err));

    // Limite proprio: na versao fixada no package.json, call.end() e durationMs
    // desligam sem emitir 'ended', e waitForEnd() nunca termina.
    // Correcao proposta: https://github.com/SheIITear/baileys-caller/pull/5
    const limit = new Promise((resolve) => setTimeout(resolve, durationMs + 2_000));
    await Promise.race([call.waitForEnd(), limit]);

    console.log(answered ? 'A chamada foi atendida.' : 'A chamada nao foi atendida.');
  } finally {
    client.disconnect();
  }
}

main().then(
  () => process.exit(0),
  (err) => {
    console.error('Erro:', err?.message ?? err);
    process.exit(1);
  }
);
