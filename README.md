# Wanderplan ✈️

App para criar roteiros de viagem dia a dia.

## Tecnologias
- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS
- Zustand (estado persistido em localStorage)

## Como rodar

```bash
# Instalar dependências
npm install

# Rodar em desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000)

## Funcionalidades MVP
- ✅ Criar múltiplos roteiros por destino
- ✅ Dias gerados automaticamente pelo intervalo de datas
- ✅ Adicionar atividades por dia (horário, título, descrição, categoria, custo)
- ✅ Nomear cada dia do roteiro
- ✅ Excluir atividades
- ✅ Estado persistido localmente no navegador

## Estrutura
```
src/
  app/           → Rotas Next.js
  components/    → Componentes React
  lib/           → Store Zustand + utilitários
  types/         → TypeScript types
```
