# PegaBus

Aplicativo mobile em React Native (Expo) que mostra, em tempo real, quanto falta para o seu
ônibus chegar ao ponto que você escolher em São Paulo — usando a API Olho Vivo da SPTrans, o GPS
do celular e notificações locais.

Projeto da Global Solution 2026.2 — Cross-Platform Application Development (FIAP).
Desafio: Citizen Intelligence & Predictive Analytics.

> O app foi feito para rodar no celular (Android/iOS) pelo Expo Go. No navegador ele abre, mas as
> chamadas à API Olho Vivo são bloqueadas por CORS — a API não envia cabeçalhos de CORS. Use o
> celular para testar o fluxo completo.

---

## O que o app faz

**1. Buscar a linha**
Digite o número (ex.: `875A`) ou o nome de um bairro/terminal (ex.: `Paulista`) e veja as linhas
que a SPTrans retorna, com origem, destino e sentido.

**2. Ver o ponto mais próximo**
O app carrega todos os pontos da linha escolhida, usa o GPS do celular para calcular a distância
até cada um e destaca o mais próximo — com distância e tempo estimado a pé (80 m/min).
Se a permissão de localização for negada, a lista continua funcionando em ordem alfabética e o app
oferece um atalho para as configurações.

**3. Acompanhar o ônibus (previsões reais)**
A tela de acompanhamento consulta `GET /Previsao` a cada 25 segundos e mostra:
- os próximos veículos, com minutos restantes e horário previsto;
- destaque do próximo ônibus;
- selo "Acessível" nos veículos adaptados;
- horário da consulta na SPTrans e hora da última atualização.

**4. Aviso de chegada**
Ative o aviso e escolha a antecedência (3, 5 ou 10 minutos). Quando o próximo veículo alcançar o
limite, o app dispara uma **notificação local**, vibra e mostra um alerta em tela.
Há um botão "Enviar aviso de teste" para conferir a permissão de notificações.

**5. Modo viagem**
Escolha o ponto de descida e ative o modo viagem. O app passa a acompanhar sua posição com
`watchPositionAsync` e, quando você estiver a 400 m do destino, vibra, notifica e avisa:
"Faltam X m até o ponto. Desça no próximo ponto." A distância restante aparece em tempo real.

**6. Sobre e configurações**
Explica o app, mostra o token da SPTrans em uso (mascarado), permite colar um novo token (validado
na hora com o login da API), exibe o status das permissões de GPS e notificação e traz os créditos.

---

## Como rodar

### Requisitos

- Node.js 20 ou superior e npm
- Celular com o aplicativo **Expo Go** instalado ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Token da API Olho Vivo (veja abaixo)
- Celular e computador na mesma rede Wi-Fi

### Passo a passo

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie o arquivo `.env` na raiz do projeto com o seu token:

   ```env
   EXPO_PUBLIC_SPTRANS_TOKEN=cole_seu_token_aqui
   ```

   O `.env.example` serve de modelo. O arquivo `.env` está no `.gitignore`.

3. Inicie o servidor de desenvolvimento:

   ```bash
   npx expo start
   ```

4. Abra o Expo Go no celular e leia o QR Code que aparece no terminal (no iPhone, use a câmera).

5. Se o celular não encontrar o computador na rede, rode:

   ```bash
   npx expo start --tunnel
   ```

Ao abrir uma linha, o app pede permissão de localização; ao ativar o aviso ou o modo viagem, pede
permissão de notificações. Sem o token no `.env`, também é possível colar o token em
**Sobre → Token da SPTrans** — ele fica salvo no aparelho e é testado antes de ser aceito.

### Comandos úteis

| Comando | O que faz |
| --- | --- |
| `npm start` | Inicia o Expo (`expo start`) |
| `npm run start:tunnel` | Inicia com túnel, para redes que bloqueiam a conexão direta |
| `npm run typecheck` | Verifica os tipos com TypeScript |
| `npm run lint` | Roda o ESLint (config do Expo) |

---

## Como gerar o token da SPTrans

1. Acesse a [área de desenvolvedores da SPTrans](https://www.sptrans.com.br/desenvolvedores/).
2. Crie uma conta e entre em **Meus Aplicativos**.
3. Adicione um novo aplicativo e copie o token gerado.
4. Cole o token no `.env` (ou na tela Sobre do app).

O app autentica com `POST /Login/Autenticar?token=...`. A SPTrans responde `true` e envia um cookie
de sessão, que o React Native guarda e reenvia sozinho nas chamadas seguintes. Se a sessão expirar
(HTTP 401), o app faz o login de novo e repete a requisição uma vez.

---

## Estrutura do projeto

```
pega-bus/
├── src/
│   ├── app/                    # Rotas (Expo Router)
│   │   ├── _layout.tsx         # Stack principal e cabeçalho
│   │   ├── index.tsx           # Busca de linha
│   │   ├── linha/[codigo].tsx  # Pontos da linha + ponto mais próximo
│   │   ├── acompanhar.tsx      # Previsões, aviso de chegada e modo viagem
│   │   └── sobre.tsx           # Token, permissões e créditos
│   ├── api/olhovivo.ts         # Cliente da API (login por cookie, endpoints, erros)
│   ├── hooks/
│   │   ├── useForecast.ts      # Previsão com atualização automática
│   │   ├── useLocation.ts      # GPS pontual e contínuo
│   │   ├── useArrivalAlert.ts  # Aviso quando o ônibus está perto
│   │   └── useTripMode.ts      # Modo viagem e aviso a 400 m do destino
│   ├── lib/
│   │   ├── geo.ts              # Haversine, distância e tempo a pé
│   │   ├── time.ts             # Cálculo de minutos até a chegada
│   │   ├── notifications.ts    # Permissão, canal Android e notificação local
│   │   └── token.ts            # Token no .env / AsyncStorage e máscara
│   ├── components/             # Componentes de UI reutilizáveis
│   ├── types/olhovivo.ts       # Tipos das respostas da API
│   └── theme.ts                # Cores, espaçamentos e tipografia
├── app.json                    # Configuração do Expo (plugins de GPS e notificação)
└── integrantes.txt             # Integrantes e divisão do trabalho
```

### Decisões técnicas

- **Sessão da API**: o cookie `apiCredentials` é `HttpOnly`; quem o envia de volta é o cookie jar
  nativo do React Native. O cliente guarda o token autenticado em memória e refaz o login se o
  token mudar ou a API responder 401.
- **Minutos até a chegada**: calculados comparando `t` (horário previsto) com `hr` (horário da
  consulta), ambos no fuso do servidor. Isso evita erro se o relógio do celular estiver errado;
  previsões que viram o dia (00:03 com consulta às 23:58) são tratadas, e horários já passados
  viram "agora".
- **Nada de biblioteca de mapa**: a posição do usuário já resolvia o problema do app; as distâncias
  usam Haversine em `src/lib/geo.ts`.
- **Atualização automática**: `useForecast` usa intervalo de 25 s e limpa o intervalo ao desmontar;
  a tela também oferece atualizar puxando para baixo e um botão "Atualizar".
- **Notificações**: `expo-notifications` com canal Android `avisos` (prioridade alta, vibração,
  som) e handler para exibir o aviso com o app aberto. A vibração usa `Vibration.vibrate`.
- **Permissões**: GPS e notificação são pedidos no momento em que passam a ser necessários; se a
  permissão for negada sem chance de perguntar de novo, o app oferece `Linking.openSettings()`.

---

## Endpoints da API usados

| Método e rota | Uso no app |
| --- | --- |
| `POST /Login/Autenticar?token=...` | Cria a sessão (cookie) com o token da SPTrans |
| `GET /Linha/Buscar?termosBusca=...` | Busca de linhas por número, bairro ou terminal |
| `GET /Parada/BuscarParadasPorLinha?codigoLinha=...` | Pontos da linha, para achar o mais próximo e escolher o destino |
| `GET /Previsao?codigoParada=...&codigoLinha=...` | Previsão de chegada da linha no ponto escolhido |

Base: `https://api.olhovivo.sptrans.com.br/v2.1`

---

## Limitações conhecidas

- **Navegador**: a API Olho Vivo não devolve cabeçalhos de CORS, então o preview web não consegue
  consultar dados. Nesse caso o app avisa que as chamadas foram bloqueadas pelo navegador e pede para
  abrir no celular. O app é pensado para o celular.
- **Notificações**: são locais, geradas pelo próprio app enquanto ele está aberto, e funcionam no
  Expo Go. Não há envio de push pelo servidor.
- **Modo viagem**: usa localização em primeiro plano (permissão do Expo Go). Ao mudar de app, o
  acompanhamento pode ser pausado pelo sistema.
- **API pública**: sujeita a limites de requisição da SPTrans. O intervalo de 25 s mantém o consumo
  baixo.
- O app não é oficial da SPTrans e não usa os dados para fins comerciais.

---

## Créditos

- Dados de transporte público: **SPTrans — API Olho Vivo**
  ([portal de desenvolvedores](https://www.sptrans.com.br/desenvolvedores/)).
- [Documentação do Expo](https://docs.expo.dev/), [Expo Location](https://docs.expo.dev/versions/latest/sdk/location/)
  e [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/).
- Projeto acadêmico da FIAP — Global Solution 2026.2.

## Entrega

- Código-fonte: este repositório
- Integrantes e divisão do trabalho: `integrantes.txt`
- Vídeo de demonstração: _adicionar o link do YouTube aqui_
