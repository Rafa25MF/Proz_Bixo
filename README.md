<div align="center">
  <img src="./logo.png" alt="Logo Proz Bixos" width="180">

  # Proz Bixos

  **Plataforma web de apresentação e gestão para pet shops**

  Uma experiência completa em front-end para divulgar serviços, cadastrar pets,
  organizar atendimentos e gerar comprovantes diretamente no navegador.

  <p>
    <img src="https://img.shields.io/badge/status-projeto%20educacional-7c3aed?style=for-the-badge" alt="Status do projeto">
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
    <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111827" alt="JavaScript">
  </p>

  [Visão geral](#-visão-geral) •
  [Funcionalidades](#-funcionalidades) •
  [Como executar](#-como-executar) •
  [Arquitetura](#-arquitetura) •
  [Roadmap](#-roadmap)
</div>

---

## 📌 Visão geral

O **Proz Bixos** é um protótipo de sistema para pet shops construído somente com
tecnologias web nativas. O projeto reúne uma landing page comercial e um painel
operacional no qual é possível cadastrar animais e tutores, controlar serviços e
agendamentos, editar registros e emitir comprovantes para impressão.

Todos os dados do protótipo permanecem no navegador por meio da Web Storage API.
Por isso, o projeto pode ser executado sem servidor de aplicação, banco de dados
ou instalação de dependências.

## ✨ Funcionalidades

### Site institucional

- Apresentação do pet shop e de seus principais serviços.
- Catálogo visual com banho e tosa, transporte, consultas, vacinação,
  hospedagem, adestramento e cuidados preventivos.
- Área de localização com mapa incorporado.
- Formulário de contato com validação e feedback visual.
- Navegação responsiva para desktop, tablet e celular.

### Painel de gestão

- Login demonstrativo com sessão mantida no navegador.
- Área operacional com navegação lateral.
- Cadastro completo de pet, tutor e contato de emergência.
- Seleção de espécie, raça, idade, sexo e serviços solicitados.
- Agendamento por data e horário.
- Inclusão de observações de atendimento.
- CRUD de pets: criação, visualização, edição e exclusão.
- Histórico local dos registros cadastrados.
- Geração, visualização e impressão de comprovantes.
- Atualização automática das telas após alterações.

## 🔄 Fluxo da aplicação

```mermaid
flowchart LR
    A[Landing page] --> B[Login]
    B --> C{Sessão válida?}
    C -- Não --> B
    C -- Sim --> D[Painel operacional]
    D --> E[Cadastro do pet e tutor]
    E --> F[(LocalStorage)]
    F --> G[Pets cadastrados]
    G --> H[Editar ou excluir]
    F --> I[Comprovante]
    I --> J[Visualizar e imprimir]
```

## 🧰 Tecnologias utilizadas

| Tecnologia | Aplicação no projeto |
| --- | --- |
| HTML5 | Estrutura semântica das páginas e formulários |
| CSS3 | Identidade visual, responsividade, grid, animações e impressão |
| JavaScript | Regras de negócio, validações, CRUD e renderização dinâmica |
| LocalStorage | Persistência dos pets, agendamentos e comprovantes |
| SessionStorage | Controle da sessão demonstrativa do painel |
| Google Maps Embed | Exibição da localização na landing page |

O projeto não utiliza frameworks, gerenciadores de pacotes ou bibliotecas de
interface. Toda a experiência foi implementada com recursos nativos do navegador.

## 🚀 Como executar

### Pré-requisitos

- Git instalado, caso deseje clonar o projeto.
- Um navegador moderno, como Chrome, Edge, Firefox ou Safari.
- Opcionalmente, VS Code com a extensão **Live Server**.

### Clonando o repositório

```bash
git clone https://github.com/Rafa25MF/Proz_Bixo.git
cd Proz_Bixo
```

### Opção 1 — Live Server

Abra a pasta no VS Code, clique com o botão direito em `index.html` e selecione
**Open with Live Server**.

### Opção 2 — servidor local com Python

```bash
python -m http.server 5500
```

Depois acesse:

```text
http://localhost:5500
```

Não é necessário executar `npm install` nem configurar variáveis de ambiente.

## 🔐 Acesso demonstrativo

Use as credenciais abaixo na página de login:

```text
Usuário: admin
Senha: 123456
```

> [!IMPORTANT]
> O login é apenas uma demonstração front-end. As credenciais e a validação estão
> no navegador e não devem ser utilizadas como mecanismo de autenticação em produção.

## 🗂️ Arquitetura

```text
Proz_Bixo/
├── index.html                 # Landing page institucional
├── login.html                 # Entrada no painel demonstrativo
├── sistema.html               # Estrutura e navegação do painel
├── cadastro_animais.html      # Cadastro detalhado de pets e tutores
├── animais_cadastrados.html   # CRUD e listagem dos registros
├── comprovante.html           # Visualização do comprovante
├── script.js                  # Persistência, validações, CRUD e impressão
├── style.css                  # Design, responsividade e estilos de impressão
├── logo.png                   # Identidade visual da aplicação
├── dogg.png                   # Imagem principal da landing page
└── cachorro-principal.svg     # Ícone e elemento visual do projeto
```

### Organização interna

O painel utiliza um `iframe` nomeado para alternar entre cadastro, listagem e
comprovantes sem abandonar a estrutura principal. O arquivo `script.js` detecta
qual página está aberta e inicializa apenas os componentes presentes nela.

## 💾 Persistência dos dados

Os dados ficam armazenados localmente no navegador:

| Chave | Finalidade |
| --- | --- |
| `proz_animais_pets` | Lista dos pets, tutores, serviços e agendamentos |
| `proz_animais_last_id` | Identificador do registro utilizado mais recentemente |
| `proz_animais_receipt_current` | Comprovante selecionado para visualização |
| `proz_auth` | Estado da sessão demonstrativa no `sessionStorage` |

Como não existe banco de dados, abrir o sistema em outro navegador ou dispositivo
não transfere os registros. A limpeza dos dados do navegador também remove os
cadastros locais.

## 🖨️ Comprovantes

Cada cadastro pode gerar um comprovante com:

- identificação do pet e do tutor;
- telefone de contato;
- serviços selecionados;
- data e horário do agendamento;
- observações do atendimento;
- data de criação do registro.

O projeto possui estilos específicos para impressão, permitindo salvar o
comprovante como PDF usando a caixa de diálogo do navegador.

## 📱 Responsividade e experiência

A interface adapta grades, formulários, cards, navegação e tabelas para diferentes
tamanhos de tela. O projeto também utiliza mensagens com `aria-live`, textos
alternativos em imagens, foco em campos de formulário e estilos específicos para
impressão.

## 🌐 Publicação com GitHub Pages

Como o projeto é totalmente estático, ele pode ser hospedado pelo GitHub Pages:

1. Abra **Settings** no repositório.
2. Entre em **Pages**.
3. Em **Build and deployment**, selecione **Deploy from a branch**.
4. Escolha a branch `main` e a pasta `/ (root)`.
5. Salve e aguarde a publicação.

O endereço será semelhante a:

```text
https://rafa25mf.github.io/Proz_Bixo/
```

## ⚠️ Limitações atuais

- Os dados existem somente no navegador em que foram cadastrados.
- A autenticação é demonstrativa e executada no cliente.
- O formulário de contato apresenta feedback visual, mas não envia mensagens.
- Não há backend, API, banco de dados, recuperação de senha ou controle de usuários.
- O sistema não deve armazenar dados pessoais reais em ambiente de produção.

## 🛣️ Roadmap

- [ ] Criar API e persistência em banco de dados.
- [ ] Implementar autenticação segura no servidor.
- [ ] Adicionar perfis e permissões para funcionários.
- [ ] Criar busca, filtros e paginação de pets.
- [ ] Exportar relatórios em PDF ou planilha.
- [ ] Enviar confirmações de agendamento por e-mail ou WhatsApp.
- [ ] Integrar o formulário de contato a um serviço real.
- [ ] Adicionar testes automatizados e pipeline de integração contínua.
- [ ] Criar capturas de tela e uma demonstração em vídeo.

## 🤝 Contribuição

Contribuições são bem-vindas. Para propor uma melhoria:

1. Faça um fork do repositório.
2. Crie uma branch: `git checkout -b feature/minha-melhoria`.
3. Registre suas alterações: `git commit -m "feat: descreva a melhoria"`.
4. Envie a branch: `git push origin feature/minha-melhoria`.
5. Abra um Pull Request.

## 📄 Licença

Este repositório ainda não possui uma licença definida. Até que um arquivo de
licença seja adicionado, o código permanece protegido pelos direitos autorais de
seus autores e não deve ser redistribuído sem autorização.

## 👤 Responsável pelo repositório

<div align="center">
  <a href="https://github.com/Rafa25MF">
    <img src="https://img.shields.io/badge/GitHub-Rafa25MF-181717?style=for-the-badge&logo=github" alt="Perfil de Rafa25MF">
  </a>
</div>

---

<div align="center">
  Desenvolvido como projeto educacional para demonstrar uma experiência completa
  de gestão de pet shop com tecnologias web nativas.
</div>
