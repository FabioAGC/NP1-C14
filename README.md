# Oracclum - Portal de Conhecimento sobre The Legend of Zelda

Oracclum é um portal web interativo dedicado à série The Legend of Zelda, permitindo que fãs façam perguntas sobre o universo do jogo e visualizem respostas criadas por administradores. O projeto foi desenvolvido com React.js no frontend e Node.js/Express no backend, com MongoDB para persistência de dados.

## Visão Geral

O projeto possui um tema visual inspirado na franquia The Legend of Zelda e oferece diferentes funcionalidades para usuários comuns e administradores. Inclui testes automatizados (unitários e E2E) e pipelines de CI/CD com Jenkins e GitHub Actions.

### Funcionalidades

- **Sistema de autenticação** com diferentes tipos de usuário (admin e usuário comum)
- **Página inicial** com informações sobre a franquia e imagens temáticas
- **Formulário de perguntas** para usuários enviarem suas dúvidas
- **Visualização de perguntas respondidas** para todos os usuários
- **Painel administrativo** para responder às perguntas dos usuários
- **Testes E2E** com Playwright cobrindo fluxos principais da aplicação
- **Testes unitários** para componentes React
- **CI/CD automatizado** com Jenkins e GitHub Actions

## Pré-requisitos

### Com Docker (recomendado)
- Docker
- Docker Compose

### Sem Docker
- Node.js (versão 20.0.0 ou superior)
- npm (normalmente instalado com o Node.js)
- MongoDB (necessário para armazenamento das perguntas)

## Como executar o projeto

### Com Docker (recomendado)

Na raiz do projeto, execute:

```bash
docker-compose up --build
```

Isso sobe três containers:
- **mongodb** — banco de dados na porta `27017`
- **backend** — API Node.js na porta `5000`
- **frontend** — React servido via nginx na porta `80`

Acesse a aplicação em: http://localhost

> O nginx do frontend faz proxy automático das chamadas `/api` para o container backend usando a rede interna do Docker.

Para parar:
```bash
docker-compose down
```

---

### Sem Docker

#### Backend (servidor MongoDB e API)

1. Navegue até a pasta do backend:
   ```
   cd Back
   ```

2. Instale as dependências do backend:
   ```
   npm install
   ```

3. Inicie o servidor backend:
   ```
   npm start
   ```
   O servidor backend estará rodando na porta 5000: http://localhost:5000

#### Frontend (aplicação React)

1. Em outra janela do terminal, navegue até a pasta do frontend:
   ```
   cd Front
   ```

2. Instale as dependências do frontend:
   ```
   npm install
   ```

3. Inicie o servidor de desenvolvimento React:
   ```
   npm start
   ```

4. Abra seu navegador e acesse: http://localhost:3000

## Executar Testes

### Testes Unitários

```bash
cd Front
npm test -- --watchAll=false --coverage
```

### Testes E2E (Playwright)

```bash
cd Front
npm run test:e2e
```

Para executar com interface visual:
```bash
npm run test:e2e:ui
```

A suíte de testes E2E cobre:
- Login com usuário comum e administrador
- Validação de login inválido
- Envio de perguntas
- Navegação entre páginas
- Filtro de busca
- Painel de administração
- Logout

## Acesso ao sistema

O sistema possui contas pré-configuradas para teste:

### Acesso como Administrador:
- **Usuário**: admin
- **Senha**: admin

### Acesso como Usuário Comum:
- **Usuário**: user
- **Senha**: user

## Arquitetura do Projeto

### Frontend (pasta Front)
- **public/**: Contém arquivos estáticos, incluindo o HTML principal e imagens
- **src/**: Código-fonte da aplicação
  - **components/**: Componentes reutilizáveis React
  - **pages/**: Páginas da aplicação React (Home, Login, Questions, SeeQuestions)
  - **utils/**: Utilitários, incluindo serviços de API e integração com o backend
- **tests/e2e/**: Testes E2E com Playwright

### Backend (pasta Back)
- **config/**: Configurações do banco de dados
- **models/**: Modelos de dados MongoDB
- **routes/**: Rotas da API
- **server.js**: Ponto de entrada do servidor

## Armazenamento de Dados

O projeto utiliza MongoDB como principal mecanismo de armazenamento:

1. **MongoDB**:
   - Armazena perguntas e respostas em um banco de dados
   - O servidor backend se conecta ao MongoDB local na porta 27017
   - Endpoints da API:
     - GET `http://localhost:5000/api/questions`: Obter todas as perguntas
     - POST `http://localhost:5000/api/questions`: Criar nova pergunta
     - PUT `http://localhost:5000/api/questions/:id/answer`: Responder a uma pergunta

2. **LocalStorage (Fallback)**:
   - Usado apenas quando o backend não está disponível
   - Persistência limitada ao navegador do usuário

## Tecnologias Utilizadas

- **Frontend**:
  - React.js
  - React Router para navegação
  - CSS para estilização
  - Fetch API para comunicação com o backend
  - Playwright para testes E2E
  - Jest e React Testing Library para testes unitários

- **Backend**:
  - Node.js
  - Express.js
  - MongoDB para armazenamento de dados
  - Mongoose para modelagem de dados
  - API RESTful para gerenciamento de perguntas e respostas

## CI/CD Pipeline

O projeto utiliza dois pipelines de automação:

### GitHub Actions (.github/workflows/ci-artifacts.yml)
- **Tests**: Testes unitários do frontend e verificação de sintaxe do backend
- **E2E Tests**: Testes funcionais com Playwright
- **Build**: Construção do frontend e empacotamento da release
- **Deploy**: Implantação automática (se testes passarem)
- **Notify**: Notificação de status por email

### Jenkins (Jenkinsfile)
- Pipeline paralelo com testes frontend e backend
- Testes E2E com Playwright
- Construção e empacotamento
- Implantação
- Notificação de status

**Variáveis de Ambiente Necessárias (GitHub Actions):**
- `SMTP_HOST`: Host do servidor SMTP
- `SMTP_PORT`: Porta do SMTP (ex: 587)
- `SMTP_USER`: Usuário SMTP
- `SMTP_PASS`: Senha do SMTP (use app password se for Gmail)
- `EMAIL_FROM`: Email remetente
- `EMAIL_TO`: Email destinatário

---

Projeto desenvolvido como demonstração de habilidades em desenvolvimento web full-stack com testes automatizados e CI/CD.
