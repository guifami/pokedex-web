# Pokédex

Os Pokémon da PokéAPI em cartões coloridos pelo tipo, com busca e ficha completa.

**[Abrir o site](https://guifami.github.io/pokedex-web/)**

![Lista de Pokémon em cartões verdes, vermelhos e azuis, no computador e no celular](docs/screen.jpg)

- Busca por nome ou número.
- A lista carrega mais Pokémon conforme a página rola.
- A ficha mostra os dados gerais e os atributos em barras de cada Pokémon.
- Uma chave troca as imagens paradas pelas animadas.

## Arquitetura

```mermaid
flowchart LR
    Tela[App e features] --> Estado[state/Pokedex]
    Estado --> Porta[["ports/PokemonGateway"]]
    Porta -.implementada por.-> Adaptador[infrastructure/PokeApiGateway]
    Adaptador -->|HTTPS| API[(PokéAPI)]
    Estado --> Dominio[domain/Pokemon]
    Adaptador --> Dominio
```

A tela e o estado só conhecem o contrato `PokemonGateway`. Os testes usam uma implementação em memória no lugar da API.

| Pasta | Conteúdo |
|---|---|
| `domain` | O Pokémon, seus tipos e atributos |
| `ports` | `PokemonGateway`, o contrato com a fonte dos dados |
| `infrastructure` | Implementação com a PokéAPI |
| `state` | Lista, busca e seleção, em signals |
| `features` | Cartão, ficha e barra de atributo |

## Tecnologias

| Tecnologia | Uso |
|---|---|
| Angular 21 | Componentes standalone, signals e detecção de mudanças sem Zone.js |
| Angular Material | Campos, abas, painel e chave |
| RxJS | Chamadas à PokéAPI |
| Vitest | Testes de unidade e de tela |
| Docker e nginx | Build e entrega da página |
| GitHub Actions | Testes, build e publicação |

## Rodar

Com Docker:

```bash
docker compose up --build
```

Abra http://localhost:8080.

Sem Docker, com Node 24:

```bash
npm ci
npm start
```

Abra http://localhost:4200.

## Testes

```bash
npm run test:ci
```

O comando falha se a cobertura ficar abaixo de 100% em instruções, ramos, funções ou linhas.

