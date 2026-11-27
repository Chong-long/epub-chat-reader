# 📖 EPUB Twitch Chat Reader

Leitor de EPUB que exibe o texto do livro **linha a linha**, simulando a experiência de um chat da Twitch. Ideal para leitura em stream, acompanhamento passivo ou para dar vida a um livro em uma live.

![Screenshot do aplicativo](example.png)
<!-- Substitua pelo caminho de uma captura de tela real -->

## ✨ Funcionalidades

- 📚 **Carregamento de EPUB**: extrai o texto de todos os capítulos na ordem de leitura.
- 💬 **Exibição em formato de chat**: cada linha aparece como uma mensagem, com a "primeira palavra" colorida aleatoriamente (estilo chat da Twitch).
- 🎨 **Coloração inteligente**: se a primeira palavra for curta (≤ 5 caracteres), a segunda também é colorida; se a segunda for muito curta (≤ 2 caracteres), a terceira entra junto.
- ✂️ **Segmentação configurável**: você define o **máximo** e o **mínimo** de caracteres por linha, e o algoritmo quebra preferencialmente em pontuação — evitando linhas soltas como "1." ou "Yes.".
- ⏱️ **Timing adaptativo**: o tempo que cada linha fica na tela é proporcional ao seu tamanho. Linhas cheias esperam o intervalo configurado; linhas curtas passam mais rápido.
- 🔍 **Busca com salto**: pesquise uma palavra e pule direto para a linha correspondente.
- 🌗 **Tema claro/escuro**: alternância com um clique.

## 🛠️ Tecnologias

- **Frontend**: HTML, CSS e JavaScript puro (ES Modules, sem bundler)
- **Empacotamento**: [Tauri v2](https://v2.tauri.app/) (Rust + WebView nativa)
- **Bibliotecas**:
  - [`epub.js`](https://github.com/futurepress/epub.js) — parsing do EPUB
  - [`JSZip`](https://stuk.github.io/jszip/) — leitura do arquivo `.epub` (que é um ZIP)