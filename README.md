# AI Interview Prep Frontend Demo

Proyecto de portfolio para practicar entrevistas con experiencia tipo IA, pero ejecutado 100% en frontend.

## Objetivo

- Mostrar UX y arquitectura de una app SaaS sin requerir backend para correrla.
- Simular flujo de entrevista, feedback en streaming y dashboard de progreso.

## Stack

- Next.js App Router
- React + TypeScript estricto
- Tailwind CSS
- Shadcn UI
- LocalStorage para persistencia demo

## Como levantarlo

1. Instala dependencias:

	npm install

2. Inicia el servidor de desarrollo:

	npm run dev

3. Abre http://localhost:3000

## Notas de la demo

- No requiere base de datos ni variables de entorno.
- Las sesiones se guardan en el navegador (localStorage).
- El feedback se genera de forma simulada para mostrar el comportamiento en tiempo real.