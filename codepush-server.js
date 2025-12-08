const express = require('express');
const path = require('path');

const app = express();

// Utilizar esse se o servidor for dentro do projeto
const SERVER_ROOT = path.join(process.cwd(), 'codepush-server');

// Utilizar esse se o servidor for externo
// const SERVER_ROOT = path.join(
//   '/Users/victor/Documents/Prog/otaServer',
//   'codepush-server',
// );

app.use(express.static(SERVER_ROOT));

app.listen(3000, () => {
  console.log('CodePush server rodando!');
});
