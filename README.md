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

WhatsApp nao oferece, na **Cloud API oficial** da Meta, uma forma de **originar**
(iniciar) chamadas de voz a partir do seu sistema. A Cloud API e voltada a mensagens
(texto, midia, templates) e, mais recentemente, a **receber** algumas chamadas em
cenarios especificos, mas **nao a discar para um numero** de forma programatica como
um softphone faria.

Para preencher esse gap, surgem projetos **NAO oficiais** baseados em **Baileys**, que
fala com o WhatsApp Web via WebSocket (engenharia reversa do protocolo). O
`baileys-caller` e um deles: ele tenta expor a capacidade de **iniciar uma chamada de
voz** para um numero ja conhecido pela sua conta.

## O gap da Cloud API oficial

| Recurso | Cloud API oficial (Meta) | Baileys / baileys-caller (nao oficial) |
| --- | --- | --- |
| Enviar mensagens | Sim | Sim |
| **Originar (iniciar) chamada de voz** | **Nao** | Tenta oferecer (ilustrativo) |
| Estabilidade / suporte | Alta, com SLA | Baixa, sem garantias |
| Conformidade com ToS | Em conformidade | **Viola** os Termos do WhatsApp |
| Risco de ban do numero | Baixo | **Alto** |
| Autenticacao | Token oficial + numero verificado | Pareamento de um numero pessoal |

### Trade-off resumido

- **Oficial (Cloud API):** seguro, estavel, suportado, mas **nao origina chamadas**.
- **Nao oficial (Baileys / baileys-caller):** consegue tentar iniciar chamadas, mas
  com **alto risco de banimento**, instabilidade e quebra a qualquer atualizacao do
  WhatsApp.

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
