# baileys-caller-demo

Exemplo **minimo e educativo** de como iniciar chamadas de voz no WhatsApp usando
o [**baileys-caller**](https://github.com/SheIITear/baileys-caller), que funciona sobre o
[Baileys](https://github.com/WhiskeySockets/Baileys).

> Acompanha o artigo: **Chamadas de voz no WhatsApp com baileys-caller**
> https://joaovictorsouza.dev/blog/chamadas-voz-whatsapp-baileys-caller

> [!WARNING]
> O codigo usa a API documentada no README do `baileys-caller`, em um commit fixado no
> `package.json`. O objetivo e ensinar o conceito, **nao** entregar algo pronto para
> producao. Leia o [DISCLAIMER.md](./DISCLAIMER.md) antes de rodar.

---

## O que e isto

A **Cloud API oficial** da Meta permite **iniciar e receber chamadas de voz**
por meio da **WhatsApp Business Calling API**. Para iniciar chamadas, o numero
comercial deve ser elegivel e ter o recurso habilitado. No fluxo padrao, e preciso
obter permissao do cliente antes de ligar. O recurso esta disponivel para numeros
comerciais do Brasil, sujeito aos requisitos e limites da Meta.

Um retorno de atendimento pode, portanto, usar a API oficial quando esses requisitos
forem atendidos; esse caso de uso nao exige Baileys.

Este demo explora, para fins educativos, uma abordagem **NAO oficial** baseada em
**Baileys**, que fala com o WhatsApp Web via WebSocket (engenharia reversa do
protocolo). O `baileys-caller` usa essa sessao para originar chamadas de voz
individuais. Ele nao faz video, nao liga para grupos e nao recebe chamadas. O exemplo
nao tem garantia de funcionamento e nao e recomendado para producao.

Consulte os requisitos atuais na documentacao oficial:

- [Calling API: requisitos e disponibilidade](https://developers.facebook.com/documentation/business-messaging/whatsapp/calling)
- [Chamadas iniciadas pela empresa e permissoes](https://developers.facebook.com/documentation/business-messaging/whatsapp/calling/business-initiated-calls)

## Cloud API oficial e abordagem nao oficial

| Recurso | Cloud API oficial (Meta) | Baileys / baileys-caller (nao oficial) |
| --- | --- | --- |
| Enviar mensagens | Sim | Sim |
| **Originar (iniciar) chamada de voz** | **Sim**, com numero elegivel, Calling API habilitada e permissao do cliente no fluxo padrao | Sim, so voz e individual, sem garantia |
| Estabilidade / suporte | API oficial, com documentacao da Meta | Sem garantias; depende do protocolo nao oficial |
| Conformidade com ToS | Requer cumprir as politicas e os limites da Meta | Risco de violacao dos Termos do WhatsApp |
| Risco de ban do numero | Sujeito ao cumprimento das politicas da Meta | **Alto** |
| Autenticacao | Token oficial + numero comercial registrado na Cloud API | Pareamento de uma conta WhatsApp |

### Trade-off resumido

- **Oficial (Cloud API):** permite chamadas iniciadas pela empresa, inclusive no
  Brasil, com elegibilidade, habilitacao, permissoes e limites. Para producao,
  avalie primeiro a Calling API oficial.
- **Nao oficial (Baileys / baileys-caller):** abordagem de estudo que tenta iniciar
  chamadas, mas com **alto risco de banimento**, instabilidade e possibilidade de
  quebra quando o WhatsApp muda o protocolo.

## Aviso de risco (leia antes)

> [!CAUTION]
> - `Baileys` e `baileys-caller` sao projetos **nao oficiais**, baseados em engenharia
>   reversa. **Nao sao** a Cloud API da Meta.
> - Automatizar uma conta pessoal do WhatsApp **viola os Termos de Servico** e pode
>   levar ao **banimento** do numero (temporario ou permanente).
> - A funcionalidade pode **parar de funcionar a qualquer momento** quando o WhatsApp
>   muda o protocolo.
> - Iniciar chamadas automaticas pode ser intrusivo. **Respeite o consentimento** de
>   quem recebe e nunca use para spam.
>
> Use por sua conta e risco, apenas para fins educativos. Veja o
> [DISCLAIMER.md](./DISCLAIMER.md).

## Como rodar

### 1. Pre-requisitos

- Node.js 20.6 ou superior. O `baileys-caller` pede Node 20, e o `npm start` usa
  `--env-file`, que chegou na versao 20.6.
- `ffmpeg` no `PATH`, usado para decodificar o audio.
- `git`, porque o `baileys-caller` nao esta publicado no npm e e instalado do GitHub.
- Um numero de WhatsApp **dedicado para teste** (nunca use o seu numero principal).
- Autorizacao de quem vai receber a chamada.

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variaveis de ambiente

Copie o exemplo e edite:

```bash
cp .env.example .env
```

- `PHONE_NUMBER`: numero a chamar, em formato internacional **somente digitos**
  (ex.: `5511999999999`).
- `SESSION_DIR`: pasta onde as credenciais da sessao ficam salvas (ex.: `auth_info`).
  Trate essa pasta como uma senha: quem tiver acesso a ela usa a sua sessao.
- `AUDIO_SOURCE`: caminho de um arquivo MP3 ou WAV, ou `silence`.
- `CALL_DURATION_MS`: tempo maximo da chamada, em milissegundos.

### 4. Parear e ligar

```bash
npm start
```

Na primeira execucao, o terminal mostra um **QR code**. No celular, abra
**WhatsApp > Dispositivos conectados > Conectar dispositivo** e leia o codigo. A sessao
fica salva em `SESSION_DIR`.

Em seguida, o script **liga de verdade** para `PHONE_NUMBER` e registra os eventos
`ringing`, `connected`, `ended` e `error`.

## Limitacoes conhecidas do baileys-caller

- `call.end()` e `durationMs` desligam sem emitir `ended`, e `waitForEnd()` nunca
  termina. Por isso o demo tem um limite de tempo proprio.
- Ha relato de erro 405 ao parear uma conta nova.

As duas falhas tem correcao proposta no
[PR 5 do projeto](https://github.com/SheIITear/baileys-caller/pull/5).

## Estrutura

```
baileys-caller-demo/
├── src/call.js        # conexao, QR code e chamada
├── package.json
├── .env.example
├── .gitignore
├── DISCLAIMER.md
├── LICENSE
└── README.md
```

## Projeto upstream

- **baileys-caller:** https://github.com/SheIITear/baileys-caller
- **Baileys:** https://github.com/WhiskeySockets/Baileys

## Licenca

MIT. Veja [LICENSE](./LICENSE).
