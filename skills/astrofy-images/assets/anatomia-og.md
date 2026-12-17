# Modelo de Open Graph por área

Preencha uma tabela por área do site. O modelo é editado no construtor do
Studio; este arquivo registra o que cada área usa, para conferência.

## Área: {nome da área, como blog}

- Rotas: `{/blog/[...id]/}`
- Fundo: {cor do tema, gradiente do tema ou imagem com perfil `og`}
- Logo: `{brand/logo/... com papel og}`, posição {canto superior esquerdo}
- Fontes: {família do título} e {família do texto}, do tema

| Elemento | Origem do texto | Limite | Regra |
| --- | --- | --- | --- |
| Rótulo da área | fixo do modelo, por idioma | 24 caracteres | caixa alta opcional, contraste 4.5:1 |
| Título | `title` do conteúdo ou da entrada | 3 linhas | quebra entre palavras, sem cortar no meio |
| Descrição | `description` do conteúdo ou da entrada | 2 linhas | some quando o título ocupa 3 linhas |
| Data ou autor | campo da entrada, quando a área for coleção | 1 linha | opcional |

## Arquivo gerado

- Medidas: 1200 por 630 px.
- Formato: PNG (card) ou JPEG (foto).
- Zona segura: 60 px de margem; texto principal no centro horizontal da
  metade esquerda quando o logo fica à direita.
- `og:image:alt`: {frase com o título da página}.

## Conferido em

- Página comum: `{rota}`
- Entrada de coleção: `{rota}`
- Página sem capa própria: `{rota}`
