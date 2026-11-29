# baileys-caller-demo

Exemplo **MINIMO e ILUSTRATIVO** de como iniciar chamadas de voz no WhatsApp usando
[Baileys](https://github.com/WhiskeySockets/Baileys) com a ideia do projeto
[**baileys-caller**](https://github.com/SheIITear/baileys-caller).

> Acompanha o artigo: **Chamadas de voz no WhatsApp com baileys-caller**
> https://joaovictorsouza.dev/blog/chamadas-voz-whatsapp-baileys-caller

> [!WARNING]
> Este codigo e **ILUSTRATIVO**. A API real do `baileys-caller` pode diferir do que
> esta mostrado aqui. O objetivo e ensinar o conceito, **nao** entregar algo pronto
> para producao. Leia o [DISCLAIMER.md](./DISCLAIMER.md) antes de rodar.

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
protocolo). O `baileys-caller` tenta expor a capacidade de iniciar chamadas nessa
sessao. O exemplo continua **ilustrativo**, sem garantia de funcionamento e sem ser
uma alternativa recomendada para producao.

Consulte os requisitos atuais na documentacao oficial:

- [Calling API: requisitos e disponibilidade](https://developers.facebook.com/documentation/business-messaging/whatsapp/calling)
- [Chamadas iniciadas pela empresa e permissoes](https://developers.facebook.com/documentation/business-messaging/whatsapp/calling/business-initiated-calls)

## Cloud API oficial e abordagem nao oficial

| Recurso | Cloud API oficial (Meta) | Baileys / baileys-caller (nao oficial) |
| --- | --- | --- |
| Enviar mensagens | Sim | Sim |
| **Originar (iniciar) chamada de voz** | **Sim**, com numero elegivel, Calling API habilitada e permissao do cliente no fluxo padrao | Tenta oferecer (ilustrativo) |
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

- Node.js 18+ (o projeto usa ESM, `"type": "module"`).
- Um numero de WhatsApp **dedicado para teste** (nunca use o seu numero principal).

### 2. Instalar dependencias

```bash
npm install
```

> [!NOTE]
> Este demo declara `@whiskeysockets/baileys` e `qrcode-terminal` como dependencias
> apenas para a parte de conexao/autenticacao. O **`baileys-caller`** em si e um
> fork/lib especifica (veja o upstream) e a integracao real pode exigir ajuste:
> instalar o pacote/fork dele e trocar a chamada `makeWASocket` pela fabrica
> equivalente que expoe o metodo de iniciar chamada. O `src/call.js` marca exatamente
> onde isso muda.

### 3. Configurar variaveis de ambiente

Copie o exemplo e edite:

```bash
cp .env.example .env
```

- `PHONE_NUMBER`: numero a chamar, em formato internacional **somente digitos**
  (ex.: `5511999999999`).
- `SESSION_DIR`: pasta onde as credenciais da sessao ficam salvas (ex.: `auth_info`).

### 4. Parear o numero (pairing code)

Na primeira execucao, o script pede o **codigo de pareamento** (pairing code). No seu
celular, abra **WhatsApp > Aparelhos conectados > Conectar um aparelho > Conectar com
numero de telefone** e digite o codigo que aparecer no terminal.

```bash
npm start
```

Apos parear, a sessao fica salva em `SESSION_DIR` e o script tenta **iniciar a chamada**
para `PHONE_NUMBER`, registrando os eventos de chamada (`ringing`, `accept`, `reject`,
`timeout`).

## Estrutura

```
baileys-caller-demo/
├── src/call.js        # exemplo ILUSTRATIVO (conexao + pairing + tentativa de chamada)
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
