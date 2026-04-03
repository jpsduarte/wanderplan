# Wanderplan — guia para Claude Code

## O que é este projeto
App web para criar roteiros de viagem por destino, adicionando atividades dia a dia.
Construído com Next.js 15 App Router, TypeScript, Tailwind CSS e Zustand.

## Stack
- **Framework**: Next.js 15 (App Router)
- **UI**: Tailwind CSS (sem component library externa)
- **Estado**: Zustand com persistência em localStorage
- **Ícones**: lucide-react
- **Datas**: date-fns
- **IDs**: uuid

## Estrutura de pastas
```
src/
  app/              → layout.tsx, page.tsx, globals.css
  components/
    layout/         → AppShell.tsx, Sidebar.tsx
    trip/           → TripMain.tsx, DayView.tsx, AddActivityModal.tsx, NewTripModal.tsx
  lib/
    store.ts        → Zustand store (toda a lógica de estado)
    utils.ts        → cn(), CATEGORY_CONFIG, formatDate(), totalActivities()
  types/
    index.ts        → Trip, Day, Activity, ActivityCategory
```

## Modelos de dados (types/index.ts)
- **Trip** → id, name, destination, emoji, startDate, endDate, cities[], budget, currency, days[]
- **Day** → id, date (YYYY-MM-DD), label?, activities[]
- **Activity** → id, time (HH:mm), title, description?, category, cost?, currency?, notes?
- **ActivityCategory** → "transport" | "accommodation" | "sightseeing" | "food" | "other"

## Store (lib/store.ts)
Principais ações disponíveis:
- `createTrip(data)` → gera os dias automaticamente entre startDate e endDate
- `deleteTrip(id)`
- `setActiveTrip(id)` / `setActiveDay(id)`
- `addActivity(tripId, dayId, data)` → ordena por horário automaticamente
- `updateActivity(tripId, dayId, activityId, data)`
- `deleteActivity(tripId, dayId, activityId)`
- `updateDayLabel(tripId, dayId, label)`
- `getActiveTrip()` / `getActiveDay()` → selectors

## Paleta de cores usada
- Principal: teal-700 (#0F6E56) para ações primárias e elementos ativos
- Fundo sidebar: gray-50
- Bordas: gray-100 / gray-200
- Texto principal: gray-900, secundário: gray-400/500

## Próximas features sugeridas (peça ao Claude Code para implementar)
1. Editar atividade (modal de edição com campos pré-preenchidos)
2. Drag-and-drop para reordenar atividades no dia
3. Visão geral do roteiro (mapa de todos os dias em grid)
4. Exportar roteiro como PDF
5. Notas por dia (textarea livre)
6. Mapa integrado com Google Maps / Leaflet
7. Upload de foto por atividade
8. Compartilhar roteiro via link (backend necessário)
9. Modo mobile / PWA
10. Tema escuro

## Como rodar localmente
```bash
npm install
npm run dev
# Acesse http://localhost:3000
```

## Convenções
- Componentes sempre com `"use client"` quando usam hooks
- Sem `<form>` tags puras — usar `onSubmit` no form element normalmente está OK aqui
- Classes Tailwind sempre, sem CSS inline quando possível
- Funções utilitárias em `lib/utils.ts`
- Novos tipos em `types/index.ts`
