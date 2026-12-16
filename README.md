<div align="center">
  <img src="assets/logo.png" alt="RepLog Logo" width="96" height="96" />
  <h1>RepLog</h1>
  <p>
    <strong>Aplicação móvel offline-first para registo de treinos de musculação</strong><br />
    Organizada por divisão <strong>Push / Pull / Legs / Upper Body</strong>, com sincronização na nuvem, recordes pessoais e evolução por máquina.
  </p>

  <p>
    <img src="https://img.shields.io/badge/Expo-~58.1-000020?style=for-the-badge&logo=expo" alt="Expo" />
    <img src="https://img.shields.io/badge/React_Native-0.88-61DAFB?style=for-the-badge&logo=react" alt="React Native" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Offline--First-AsyncStorage-16A34A?style=for-the-badge" alt="Offline-First" />
  </p>
</div>

---

## Sobre o Projeto

O **RepLog** foi desenhado para tornar o registo de séries no ginásio rápido, limpo e fiável — mesmo sem ligação à internet. Os dados são guardados localmente em primeiro lugar (`AsyncStorage`) e sincronizados em segundo plano com a **Cloud Firestore** por utilizador, mantendo a cache local sincronizada com o mínimo de leituras e gravações.

---

## Funcionalidades Principais

- **Divisão Push / Pull / Legs / Upper Body:** 4 painéis dedicados com pesquisa global de exercícios e suporte para exercícios partilhados entre dias (como *Lateral Pulldown*, *Bicep Curl*, *Rear Delt Fly*, *Incline Dumbbell Press* e *Tricep Pushdown*).
- **Arquitetura Offline-First:**
  - Adicionar, repetir, editar e apagar séries funciona totalmente offline através de filas locais persistidas.
  - Sincronização automática ao abrir a app, ao voltar ao primeiro plano ou manualmente no banner de pendências.
  - Cache local por máquina (`atualizadoEm`) para evitar releituras desnecessárias da Firestore.
- **Registo Rápido & Último Treino:**
  - Controlos `+` / `-` para repetições e carga (kg) e campo opcional de nota.
  - Pré-visualização das **últimas 3 séries** do último treino para copiar com um toque.
  - Confirmação flutuante não intrusiva e bloqueio contra toques duplicados.
- **Recorde Pessoal (PR) & Evolução por Máquina:**
  - Destaque automático do PR (*Recorde Pessoal*) da máquina.
  - Gráfico histórico *all-time* com o maior peso registado por dia de treino.
- **Histórico Completo:** consulta cronológica agrupada por dia, filtrável por treino (`Todos`, `Push`, `Pull`, `Legs`, `Upper Body`) e por exercício, com edição e remoção direta.
- **Ilustrações de Exercícios (RepDB):** catálogo visual integrado com cache local.
- **Modo Claro e Modo Escuro:** alternância persistida entre sessões.
- **Autenticação & Updates OTA:** login com E-mail/Palavra-passe ou Google Sign-In nativo, e verificação manual de atualizações via **EAS Updates**.

---

## Capturas de Ecrã

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/login.jpg" alt="Ecrã de Login" width="220" /><br />
      <sub><strong>Autenticação</strong><br />E-mail ou Google Sign-In</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/home.jpg" alt="Ecrã Principal" width="220" /><br />
      <sub><strong>Menu Principal</strong><br />Divisão PPL + Upper, pesquisa e dark mode</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/push-exercises.jpg" alt="Lista de Exercícios Push" width="220" /><br />
      <sub><strong>Treino Push</strong><br />Lista de exercícios com ilustrações RepDB</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/legs-exercises.jpg" alt="Lista de Exercícios Legs" width="220" /><br />
      <sub><strong>Treino Legs</strong><br />Contagem de séries feitas no dia</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/register-set.jpg" alt="Registo de Série" width="220" /><br />
      <sub><strong>Registar Série</strong><br />PR, últimas 3 séries, steppers e séries de hoje</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/history.jpg" alt="Histórico Completo" width="220" /><br />
      <sub><strong>Histórico</strong><br />Filtros por treino, edição e remoção</sub>
    </td>
  </tr>
</table>

---

## Stack Tecnológica

| Camada | Tecnologia |
| :--- | :--- |
| **Framework** | Expo `~58.1.1` + React Native `0.88.1` + React `^19.3.1` |
| **Navegação** | Expo Router `~58.0.34` (file-based routing) |
| **Base de Dados & Auth** | Firebase `^13.4.0` (Cloud Firestore & Firebase Auth) |
| **Login Google** | `@react-native-google-signin/google-signin` `^17.0.0` |
| **Persistência Local** | `@react-native-async-storage/async-storage` `2.2.0` |
| **Atualizações OTA** | `expo-updates` `~58.0.23` (EAS Update) |
| **Ilustrações** | RepDB Exercise Dataset (com cache em AsyncStorage) |

---

## Estrutura do Projeto

```text
RepLog/
├── assets/                     # Ícone e logótipo da aplicação
├── docs/screenshots/           # Capturas de ecrã usadas no README
└── src/
    ├── app/                    # Rotas Expo Router (_layout, index, login, registo, historico, registarSerie, listaExercicios/[categoria])
    ├── components/             # Componentes reutilizáveis (Botao, Cabecalho, Input, modais, BannerSyncNuvem, ErrorBoundary)
    ├── constants/              # Paleta de temas (tema.js) e catálogo de treinos/exercícios (treinos.js)
    ├── context/                # Contextos globais (AuthContext, SeriesContext, TemaContext)
    ├── features/               # Ecrãs e hooks separados por funcionalidade (ecraInicial, listaExercicios, registarSerie, historico, login, registo)
    ├── services/               # Firebase, autenticação, motor offline-first (treinoService) e catálogo RepDB
    └── utils/                  # Formatação de datas e timestamps
```

---

## Configuração e Execução Local

### 1. Instalar dependências

```bash
npm install
```

### 2. Configurar variáveis de ambiente (`.env`)

Cria um ficheiro `.env` na raiz do projeto com as credenciais do teu projeto Firebase e Google OAuth:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=
EXPO_PUBLIC_FIREBASE_PROJECT_ID=
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
EXPO_PUBLIC_FIREBASE_APP_ID=
EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID=
EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID=
```

### 3. Iniciar o servidor de desenvolvimento

```bash
npx expo start
```

### 4. Publicar atualização OTA (EAS Preview)

No Windows PowerShell:

```powershell
$env:EXPO_NO_TELEMETRY=1; npx eas-cli update --branch preview --environment preview --message "Mensagem da atualização"
```
