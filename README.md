###Projeto React-Native criado com o objetivo de estudar atualização over-the-air (OTA)

- Gerar history:

  ```sh
  npx code-push create-history --platform android --binary-version 1.0.0 --identifier staging
  ```

- Gerar release:

  ```sh
  npx code-push release --platform android --identifier staging --binary-version 1.0.0 --app-version 1.0.1 --entry-file index.js
  ```
