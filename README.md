<div align="center">

# 🚌 PegaBus

<hr />

### Previsão de chegada de ônibus em São Paulo com a API Olho Vivo, GPS e notificações locais

<img alt="React Native" src="https://img.shields.io/badge/React%20Native-0.88-61DAFB?style=flat-square&labelColor=20232A&logo=react&logoColor=61DAFB" />
<img alt="Expo" src="https://img.shields.io/badge/Expo-SDK%2058-4630EB?style=flat-square&labelColor=181818&logo=expo&logoColor=white" />
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-6.0-3178C6?style=flat-square&labelColor=20232A&logo=typescript&logoColor=white" />
<img alt="API Olho Vivo" src="https://img.shields.io/badge/API-Olho%20Vivo%20%C2%B7%20SPTrans-0F766E?style=flat-square&labelColor=20232A" />
<img alt="Testado no Expo Go" src="https://img.shields.io/badge/testado-Expo%20Go-F59E0B?style=flat-square&labelColor=20232A" />
<img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-2EA44F?style=flat-square&labelColor=20232A" />

**Global Solution · Cross-Platform Application Development · FIAP**

</div>

> **Rode no celular.** O app foi feito para o Expo Go (Android/iOS). No navegador ele abre, mas a
> API Olho Vivo não envia cabeçalhos de CORS e as requisições são bloqueadas — nesse caso o app
> avisa que é preciso abrir no celular.

## Sumário

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Jornada do usuário](#jornada-do-usuário)
- [Como rodar](#como-rodar)
- [Token da SPTrans](#token-da-sptrans)
- [Estrutura do projeto](#estrutura-do-projeto)
- [Decisões técnicas](#decisões-técnicas)
- [API Olho Vivo](#api-olho-vivo)
- [Permissões do aparelho](#permissões-do-aparelho)
- [Qualidade e validação](#qualidade-e-validação)
- [Limitações conhecidas](#limitações-conhecidas)
- [Stack](#stack)
- [Créditos](#créditos)
- [Entrega](#entrega)

---

## Visão geral

Quem espera ônibus em São Paulo costuma fazer duas perguntas: *"quanto falta?"* e *"onde eu
desço?"*. Os aplicativos de mapa respondem a primeira, mas exigem trocar de app, procurar o ponto
e interpretar o mapa — no sol, na correria ou com o celular na mão.

O **PegaBus** resolve as duas de uma vez, com uma interface de letras grandes e alto contraste:

| O problema | Como o PegaBus resolve |
| --- | --- |
| Não sei quanto falta para o ônibus | Previsão real da SPTrans, atualizada a cada 25 segundos, com minutos e horário previsto |
| Não sei qual é o ponto mais perto | O GPS calcula a distância até cada ponto da linha e destaca o mais próximo, com tempo a pé |
| Me distraio e perco o ônibus | Aviso de chegada por notificação local, vibração e alerta em tela, com antecedência de 3, 5 ou 10 minutos |
| Durmo no trajeto e passo do ponto | Modo viagem acompanha o trajeto e avisa a 400 m do ponto de descida |
| Esqueci se o ônibus é acessível | Selo "Acessível" nos veículos adaptados |

Tema do desafio: **Citizen Intelligence & Predictive Analytics** — dados públicos de mobilidade
transformados em decisões simples no dia a dia do cidadão.

---

## Funcionalidades

### 1. Busca de linha
- Busca por número (`875A`) ou por bairro/terminal (`Paulista`, `Terminal Lapa`).
- Atalhos de busca rápida em um toque.
- Retorna origem, destino e sentido de cada linha.

### 2. Pontos da linha e ponto mais próximo
- Carrega todos os pontos da linha escolhida.
- Usa o GPS para calcular a distância até cada ponto (fórmula de Haversine).
- Destaca o ponto mais próximo com distância e tempo estimado a pé (80 m/min).
- Sem permissão de GPS, a lista continua funcionando em ordem alfabética e o app oferece um
  atalho direto para as configurações do aparelho.

### 3. Acompanhamento em tempo real
- Consulta `GET /Previsao` a cada **25 segundos** e ao puxar a lista para baixo.
- Próximos veículos ordenados por tempo, com destaque para o primeiro.
- Minutos restantes e horário previsto calculados com o relógio do servidor da SPTrans.
- Selo **Acessível** nos veículos adaptados e horário da última atualização visível.

### 4. Aviso de chegada
- Liga/desliga por um switch; antecedência de **3, 5 ou 10 minutos**.
- Quando um veículo entra no limite, dispara notificação local, vibração e alerta em tela.
- Um veículo avisa **uma única vez** (sem repetição a cada atualização).
- Botão "Enviar aviso de teste" para conferir permissão e canal de notificação.

### 5. Modo viagem
- Escolha o ponto de descida em uma lista com os demais pontos da linha.
- Acompanhamento contínuo do GPS (`watchPositionAsync`), com distância restante em tempo real.
- A **400 m** do destino: vibração, notificação e aviso "Faltam X m até o ponto. Desça no próximo
  ponto."

### 6. Sobre e configurações
- Explica o app e mostra a versão.
- Token da SPTrans em uso, mascarado, com origem (`app` ou `.env`).
- Colar um novo token: é validado na hora com o login real antes de ser salvo; também é possível
  remover o token salvo e voltar ao `.env`.
- Status das permissões de localização e notificação, com atalho para as configurações.
- Créditos da SPTrans e aviso de que o app não é oficial.

---

## Jornada do usuário

```
Buscar linha  ──▶  Pontos da linha  ──▶  Acompanhar
  (index)           (linha/[codigo])        │
                                            ├──▶  Aviso de chegada · notifica + vibra
                                            └──▶  Modo viagem · GPS contínuo + aviso a 400 m
```

A tela **Sobre** é acessível pelo cabeçalho em qualquer momento.

---

## Como rodar

### Requisitos

| Requisito | Detalhe |
| --- | --- |
| Node.js | 20 ou superior, com npm |
| Celular | Android ou iOS com o **Expo Go** instalado ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) · [iOS](https://apps.apple.com/app/expo-go/id982107779)) |
| Rede | Celular e computador no mesmo Wi-Fi (ou uso do túnel) |
| Token | Token da API Olho Vivo — veja [Token da SPTrans](#token-da-sptrans) |

### Passo a passo

```bash
# 1. Clone o repositório e entre na pasta
git clone <url-do-repositorio>
cd pega-bus

# 2. Instale as dependências
npm install
```

3. Crie o arquivo `.env` na raiz do projeto:

   ```env
   EXPO_PUBLIC_SPTRANS_TOKEN=cole_seu_token_aqui
   ```

   O `.env.example` serve de modelo. O `.env` está no `.gitignore`.

4. Inicie o servidor de desenvolvimento:

   ```bash
   npx expo start
   ```

5. Abra o **Expo Go** e leia o QR Code do terminal (no iPhone, use a câmera).
6. Se o celular não encontrar o computador na rede:

   ```bash
   npx expo start --tunnel
   ```

Ao abrir uma linha, o app pede permissão de localização; ao ativar o aviso ou o modo viagem, pede
permissão de notificações. Sem token no `.env`, também é possível colar o token em
**Sobre → Token da SPTrans** — ele fica salvo no aparelho e é testado antes de ser aceito.

> O valor de `EXPO_PUBLIC_*` é embutido no bundle durante o `expo start`. Se você editar o `.env`,
> reinicie o servidor para o novo token valer.

### Scripts

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o Expo (`expo start`) |
| `npm run start:tunnel` | Inicia com túnel, para redes que bloqueiam a conexão direta |
| `npm run android` / `npm run ios` | Abre direto no emulador/simulador |
| `npm run typecheck` | Verifica os tipos com `tsc --noEmit` |
| `npm run lint` | Roda o ESLint com a configuração do Expo |

---

## Token da SPTrans

1. Acesse a [área de desenvolvedores da SPTrans](https://www.sptrans.com.br/desenvolvedores/).
2. Crie uma conta e entre em **Meus Aplicativos**.
3. Adicione um novo aplicativo e copie o token gerado.
4. Cole no `.env` ou em **Sobre → Token da SPTrans** dentro do app.

O `POST /Login/Autenticar?token=...` responde `true` e envia o cookie de sessão `apiCredentials`
(`HttpOnly`). Quem reenvia esse cookie nas chamadas seguintes é o cookie jar nativo do React
Native — o app não precisa manipular o valor. Se a sessão expirar (`401`/`403`), o cliente limpa o
estado, autentica de novo e repete a requisição **uma única vez**.

> **Segurança:** o token é uma credencial. O `.env` está no `.gitignore` e nunca deve ser
> commitado, enviado em prints ou incluído em arquivos públicos. Se ele vazar, gere outro em
> *Meus Aplicativos*.

---

## Estrutura do projeto

```
pega-bus/
├── src/
│   ├── app/                      # Rotas do Expo Router (cada arquivo é uma tela)
│   │   ├── _layout.tsx           # Stack, cabeçalho e status bar
│   │   ├── index.tsx             # Busca de linha
│   │   ├── linha/[codigo].tsx    # Pontos da linha + ponto mais próximo
│   │   ├── acompanhar.tsx        # Previsões, aviso de chegada e modo viagem
│   │   └── sobre.tsx             # Token, permissões e créditos
│   ├── api/
│   │   └── olhovivo.ts           # Login por cookie, endpoints, retry e erros
│   ├── hooks/
│   │   ├── useForecast.ts        # Previsão + atualização a cada 25 s
│   │   ├── useLocation.ts        # GPS pontual e contínuo (watch)
│   │   ├── useArrivalAlert.ts    # Aviso quando o ônibus está perto
│   │   └── useTripMode.ts        # Modo viagem e aviso a 400 m
│   ├── lib/
│   │   ├── geo.ts                # Haversine, distância e tempo a pé
│   │   ├── time.ts               # Minutos até a chegada e formatação
│   │   ├── notifications.ts      # Permissão, canal Android, notificação e vibração
│   │   └── token.ts              # Token no .env / AsyncStorage e máscara
│   ├── components/               # UI reutilizável
│   │   ├── Button.tsx            # Variantes, loading e estado pressionado
│   │   ├── Card.tsx              # Superfície padrão
│   │   ├── Screen.tsx            # Safe area, scroll e fundo
│   │   ├── Feedback.tsx          # Loading, erro, vazio e aviso
│   │   ├── LineCard.tsx          # Resultado de busca
│   │   ├── StopRow.tsx           # Ponto da linha
│   │   ├── VehicleList.tsx       # Próximos veículos
│   │   ├── ToggleRow.tsx         # Switch com rótulo e descrição
│   │   ├── SegmentedControl.tsx  # Escolha de antecedência (3/5/10 min)
│   │   ├── StopPickerModal.tsx   # Escolha do ponto de descida
│   │   └── CreditFooter.tsx      # Crédito à SPTrans
│   ├── types/olhovivo.ts         # Tipos das respostas da API
│   └── theme.ts                  # Cores, espaçamentos, raios e tipografia
├── app.json                      # Configuração do Expo (plugins, permissões)
├── eslint.config.js              # ESLint (config do Expo)
├── tsconfig.json                 # TypeScript estrito
├── integrantes.txt               # Integrantes e divisão do trabalho
└── README.md
```

Camadas: **app** (telas e navegação) → **hooks** (estado e ciclo de vida) → **api/lib**
(regras e integrações) → **components/theme** (apresentação). Nenhuma tela chama `fetch`
diretamente.

---

## Decisões técnicas

<details>
<summary><strong>Sessão por cookie, sem gerenciar o token da sessão</strong></summary>

O login devolve um cookie `HttpOnly` que não pode ser lido por JavaScript — o que é bom. Em vez de
tentar extrair e reenviar o valor, o app usa `credentials: 'include'` e deixa o cookie jar nativo do
React Native cuidar do transporte. O token da SPTrans fica em memória apenas para saber se é
preciso refazer o login (token trocado, `401`/`403` ou primeiro acesso).

</details>

<details>
<summary><strong>Minutos calculados com o relógio do servidor</strong></summary>

A resposta de `/Previsao` traz `hr` (horário da consulta) e, por veículo, `t` (horário previsto).
Os minutos vêm da diferença entre os dois, não do relógio do celular — assim o app continua correto
com a hora do aparelho errada. Previsões que viram o dia (`00:03` consultado às `23:58`) são
tratadas e horários já passados aparecem como "agora".

</details>

<details>
<summary><strong>Sem biblioteca de mapas</strong></summary>

O problema era "qual ponto é o mais perto", não "desenhe o trajeto". Haversine em `src/lib/geo.ts`
resolve distância e tempo a pé, sem mapa, sem chave de API e sem pacote extra — menos peso, menos
permissões e uma interface mais legível no sol.

</details>

<details>
<summary><strong>Atualização a cada 25 segundos</strong></summary>

É o intervalo que mantém a previsão útil sem castigar a API pública da SPTrans. O hook cria o
intervalo ao montar e limpa ao desmontar; a tela ainda oferece "Atualizar" e *pull to refresh*.

</details>

<details>
<summary><strong>Notificações locais, não push</strong></summary>

O aviso precisa funcionar mesmo sem servidor próprio. `expo-notifications` agenda a notificação
local com `trigger: null`, em um canal Android de prioridade alta (`avisos`) com vibração e som, e o
handler exibe o banner mesmo com o app aberto. `Vibration.vibrate` garante o toque mesmo com o
celular no silencioso.

</details>

<details>
<summary><strong>Permissões pedidas no momento do uso</strong></summary>

GPS é pedido ao abrir os pontos da linha; notificações, ao ativar um aviso. Se a permissão for
negada sem chance de perguntar novamente, o app explica o efeito e oferece
`Linking.openSettings()` — o fluxo nunca trava por falta de permissão.

</details>

<details>
<summary><strong>Acessibilidade desde o começo</strong></summary>

Letras grandes, alto contraste e alvos de toque amplos. Componentes interativos trazem
`accessibilityRole`, `accessibilityLabel` e `accessibilityState`; o switch é o nativo, para manter
o comportamento esperado por leitores de tela.

</details>

---

## API Olho Vivo

Base: `https://api.olhovivo.sptrans.com.br/v2.1`

| Método e rota | Uso no app |
| --- | --- |
| `POST /Login/Autenticar?token=...` | Cria a sessão (cookie) com o token da SPTrans |
| `GET /Linha/Buscar?termosBusca=...` | Busca de linhas por número, bairro ou terminal |
| `GET /Parada/BuscarParadasPorLinha?codigoLinha=...` | Pontos da linha, para achar o mais próximo e escolher o destino |
| `GET /Previsao?codigoParada=...&codigoLinha=...` | Previsão de chegada da linha no ponto escolhido |

Tratamento de erros em `src/api/olhovivo.ts`:

- **Timeout de 15 s** com `AbortController`, com mensagem própria.
- **`401`/`403`**: refaz o login e repete a requisição uma vez.
- **Outros `HTTP`**: mensagem com o código, sem quebrar a tela.
- **Sem rede / CORS**: mensagem específica para celular (sem conexão) e para navegador (bloqueio
  por CORS, use o Expo Go).

---

## Permissões do aparelho

| Permissão | Quando é pedida | Se for negada |
| --- | --- | --- |
| Localização (`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION`) | Ao abrir os pontos de uma linha | Lista em ordem alfabética + atalho para as configurações |
| Notificações | Ao ativar o aviso de chegada ou o modo viagem | Explicação + atalho para as configurações; o resto do app continua funcionando |

As permissões são declaradas em `app.json` via `expo-location` e `expo-notifications`, o que mantém
o projeto sem pastas `ios/` e `android/` geradas à mão.

---

## Qualidade e validação

| Verificação | Resultado |
| --- | --- |
| `npm run typecheck` (`tsc --noEmit`) | Sem erros |
| `npm run lint` (`expo lint`) | Sem avisos |
| `npx expo-doctor` | 20/20 verificações aprovadas |
| `npx expo export --platform android` | Bundle gerado com sucesso |
| Fluxo real da API (login, busca, pontos, previsão) | Validado com dados da SPTrans |

O fluxo completo de GPS e notificações é validado no celular pelo Expo Go — é o ambiente em que o
app é usado.

---

## Limitações conhecidas

- **Navegador**: a API Olho Vivo não devolve cabeçalhos de CORS. O app abre no navegador, mas avisa
  que as chamadas foram bloqueadas e pede para abrir no celular.
- **Notificações locais**: são geradas pelo próprio app enquanto ele está aberto; não há push por
  servidor.
- **Modo viagem**: usa localização em primeiro plano (limite do Expo Go). Ao trocar de app, o
  sistema pode pausar o acompanhamento.
- **API pública**: sujeita a limites de requisição da SPTrans; o intervalo de 25 s mantém o
  consumo baixo.
- **Sem histórico**: o app mostra o agora, não guarda trajetos nem previsões antigas.

---

## Stack

| Camada | Tecnologia |
| --- | --- |
| Runtime | Expo SDK 58 · React Native 0.88 · React 19 |
| Linguagem | TypeScript 6 (modo estrito) |
| Navegação | Expo Router (rotas por arquivo em `src/app/`) |
| Localização | expo-location (`getCurrentPositionAsync`, `watchPositionAsync`) |
| Notificações | expo-notifications + Vibration |
| Persistência | AsyncStorage (token salvo no aparelho) |
| Qualidade | ESLint (config do Expo) · `tsc --noEmit` · expo-doctor |
| Dados | API Olho Vivo v2.1 — SPTrans |

---

## Créditos

- Dados de transporte público: **SPTrans — API Olho Vivo**
  ([portal de desenvolvedores](https://www.sptrans.com.br/desenvolvedores/)).
- [Documentação do Expo](https://docs.expo.dev/),
  [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/) e
  [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/).
- Projeto acadêmico da FIAP — Global Solution 2026.2.
- O PegaBus não é oficial da SPTrans e não usa os dados para fins comerciais.

---

## Entrega

| Item | Onde está |
| --- | --- |
| Código-fonte | Este repositório |
| Integrantes e divisão do trabalho | [`integrantes.txt`](integrantes.txt) |
| Vídeo de demonstração (até 3 min, celular real) | _adicionar o link do YouTube aqui_ |
| Documentação e decisões técnicas | Este README |

**Integrantes**

| Nome | RM |
| --- | --- |
| Gabriel Lima da Silva | 568436 |
| Nicolas Araujo de Oliveira | 566780 |
