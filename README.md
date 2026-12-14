# Academic Weather

**Aluna:** Polyana Fernanda da Silva Alves  
**Matrícula:** 01809854

## 1. Descrição e objetivo
Academic Weather é uma aplicação web full stack para pesquisar uma cidade e consultar condições meteorológicas reais. O frontend permite pesquisar e escolher uma cidade; o backend consulta a API de geocodificação e a API de previsão da Open-Meteo, organiza os dados e os entrega ao navegador em JSON.

## 2. Tecnologias utilizadas
- JavaScript (Node.js)
- Express.js
- HTML5, CSS3 e JavaScript no frontend
- Fetch API para comunicação HTTP
- Open-Meteo Geocoding API e Forecast API
- Git e GitHub

## 3. Requisitos para execução
- Windows, Linux ou macOS
- Node.js 18 ou superior (inclui `fetch` nativo)
- npm (instalado junto com Node.js)
- Git (para clonar/versionar o repositório)
- Conexão com a internet para consultar a Open-Meteo

## 4. Estrutura do projeto
```text
academicWheater/
├── README.md
├── LICENSE
├── backend/
│   ├── .gitignore
│   ├── package.json
│   └── server.js
└── frontend/
    ├── .gitignore
    ├── index.html
    ├── styles.css
    └── app.js
```

## 5. Instalação e execução

### 5.1. Obter o projeto
Clone o repositório público (depois de publicá-lo no GitHub):
```bash
git clone https://github.com/SEU-USUARIO/academicWheater.git
cd academicWheater
```
Ou baixe o ZIP e extraia a pasta `academicWheater`.

### 5.2. Configurar e executar o backend
Abra um terminal na pasta `backend`:
```bash
cd backend
npm install
npm start
```
O servidor ficará disponível em `http://localhost:3000`.

Para executar em modo de desenvolvimento:
```bash
npm run dev
```

### 5.3. Executar o frontend
Com o backend em execução, abra outro terminal na pasta `frontend` e inicie um servidor estático:
```bash
npx --yes http-server -p 5500
```
Acesse `http://localhost:5500`.

Também é possível utilizar a extensão Live Server do VS Code, configurando a porta 5500. O frontend já está configurado para consumir o backend em `http://localhost:3000`.

## 6. Endpoints da API própria
### `GET /api/clima?cidade=Recife`
Recebe o nome da cidade, realiza a geocodificação quando necessário e retorna o clima atual. O frontend envia as coordenadas da opção escolhida para preservar a seleção correta quando existem cidades homônimas.

Exemplo:
```bash
curl "http://localhost:3000/api/clima?cidade=Recife"
```

### `GET /api/cidades?nome=Recife`
Retorna opções de cidades encontradas, permitindo diferenciar cidades com o mesmo nome.

### `GET /api/health`
Verifica se o backend está ativo.

## 7. Exemplo de resposta
```json
{
  "cidade": "Recife",
  "pais": "Brasil",
  "temperatura": 29.5,
  "sensacao_termica": 32.1,
  "umidade": 75,
  "vento": 18.4,
  "condicao": "Parcialmente nublado",
  "horario": "2026-12-13T12:00"
}
```
Os valores acima são apenas ilustrativos. A aplicação retorna os valores reais recebidos da Open-Meteo.

## 8. API externa utilizada
- Open-Meteo: https://open-meteo.com/
- Geocoding API: https://open-meteo.com/en/docs/geocoding-api
- Weather Forecast API: https://open-meteo.com/en/docs

O backend faz as duas consultas externas. O frontend **não** acessa a Open-Meteo diretamente.

## 9. Tratamento de erros
A API valida parâmetros ausentes, informa quando nenhuma cidade é encontrada e trata falhas ou respostas inválidas do serviço externo com mensagens e códigos HTTP apropriados.

## 10. Publicação no GitHub
Crie um repositório **público** com o nome exato `academicWheater`. Na pasta raiz do projeto:
```bash
git init
git add .
git commit -m "Projeto Academic Weather"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/academicWheater.git
git push -u origin main
```
Substitua `SEU-USUARIO` pelo seu usuário do GitHub. Confira se `README.md`, `LICENSE`, `backend/` e `frontend/` aparecem na raiz do repositório.

## 11. Observação de validação
Antes da entrega, execute o projeto em uma instalação limpa seguindo exatamente este README. Confirme a conexão com a internet, a resposta de `/api/health`, a pesquisa de cidades e a consulta climática.
