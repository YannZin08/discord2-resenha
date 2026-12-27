# Resenha para Android

App Android feito com [Capacitor](https://capacitorjs.com). Ele abre o site publicado
(https://resenha.yannzinfelipe.workers.dev), então **tudo o que for publicado com `npm run deploy`
já aparece no app**, sem gerar um APK novo. Só é preciso um APK novo quando mudar algo daqui:
ícone, nome, permissões ou o código nativo em `android/app/src/main/java`.

O que o app faz além do site:

- Pede microfone e câmera do jeito do Android.
- Mantém a call viva com a tela apagada ou em outro app (serviço `CallService`, com a notificação
  "Na call"). O site liga e desliga pelo plugin `ResenhaCall` (`web/src/app/core/native.ts`).
- Botão voltar do Android fecha menus, janelas e gavetas antes de sair; na tela inicial minimiza.
- "Baixar" nos anexos salva em Downloads.
- Sem internet, mostra `www/offline.html`.

## Gerar o APK

Precisa de Node 24, JDK 21 e o Android SDK (plataforma 37 e build-tools 37).

```bash
cd mobile
npm install
echo "sdk.dir=/caminho/do/android-sdk" > android/local.properties
npm run apk
```

O APK sai em `android/app/build/outputs/apk/release/app-release.apk`.

### Chave de assinatura

Todo APK do Resenha precisa ser assinado com **a mesma chave**, senão o celular não instala por
cima do anterior (a pessoa teria que desinstalar e perder o login). A chave fica fora do git:
`android/resenha-release.jks` e `android/keystore.properties` (com a senha). Guarde uma cópia
desses dois arquivos em lugar seguro e coloque de volta em `android/` antes de gerar um APK.
