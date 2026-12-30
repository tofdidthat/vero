# Vero

Aplicativo web mobile-first (PWA) para rotina **Animal-Based** e **Carnívora**, pensado para uso diário no celular com o mínimo de toques.

## Recursos

- **Hoje:** Resumo diário de calorias, proteína, gordura, carboidrato e custo real calculado a partir das suas notas fiscais, com registro por foto ou catálogo TACO embutido e aprendizado automático das suas porções habituais.
- **Semana:** Média por dia, calorias de segunda a domingo contra a meta, macros, custo e comparação com a semana anterior.
- **Refeições de exemplo:** Opcionais, em **Perfis** ou pelo link `/?exemplos=1`. Preenchem 3 semanas sem mexer nos dias já registrados e saem com 1 toque.
- **Notas:** Registro de notas fiscais com foto, histórico de preços pagos por alimento, variação de preço e lista de reposição copiável para o WhatsApp.
- **Evolução:** Peso atual com gráfico dinâmico e projeção até a meta, registro rápido por digitação ou foto da balança, galeria visual **Antes x Agora** (Frente, Perfil e Costas) e modo privado em 1 toque.
- **Perfis:** Múltiplos perfis, cálculo metabólico pela média de 3 equações (Mifflin-St Jeor, Harris-Benedict e Owen), memória de porções aprendidas e backup em JSON.

## Instalar no celular

- **iPhone (Safari):** Abra o link da Vercel, toque em **Compartilhar** e escolha **Adicionar à Tela de Início**.
- **Android (Chrome):** Abra o link e toque em **Instalar aplicativo** ou **Adicionar à tela inicial**.

## Análise automática por foto (opcional)

O app funciona completo offline/manualmente com o catálogo TACO embutido. Para leitura automática de fotos (refeição, nota fiscal e visor da balança), configure uma chave em **Perfis > IA por Foto** no próprio celular ou adicione `GEMINI_API_KEY` (ou `OPENAI_API_KEY`) nas Environment Variables do projeto na Vercel.
