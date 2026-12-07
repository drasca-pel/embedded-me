# Learn Embedded Systems with INCOG — Complete Academy V6

A public, account-free embedded engineering learning platform built with Next.js 15, React 19 and TypeScript. The interface is designed around a warm ivory / graphite visual system, clear course hierarchy, readable textbook chapters and restrained technical colour.


## Appearance themes (V7)

The academy includes a persistent appearance toggle in the top navigation. Select **Dark mode** to switch to the midnight graphite theme, or use **Settings → Appearance** to choose between Premium light and Midnight dark. The selection is saved in this browser using `localStorage` and is independent of lesson progress.

## Curriculum inventory

- **17 learning paths** — 11 General Academy courses and 6 independent board academies.
- **124 modules** organised into a course → module → lesson hierarchy.
- **308 lessons** with objectives, concept, intuition, theory, worked examples, engineering applications and checkpoints.
- **Arduino Academy:** 15 modules and 43 lessons, from board variants and safe prototyping through peripherals, AVR registers, non-blocking firmware, diagnostics and integration testing.
- **ESP32 Academy:** 11 modules and 27 lessons, including ESP-IDF, FreeRTOS, ADC/PWM/RMT, storage, OTA, provisioning, security and power.
- **STM32 Academy:** 11 modules and 27 lessons, including HAL/LL/register access, clock trees, timers, ADC/DMA, cache coherency, boot and production lifecycle.
- **Raspberry Pi Pico Academy:** 11 modules and 26 lessons, including RP2040, PIO, DMA, USB, serial buses, boot and SWD debugging.
- **Raspberry Pi Computer & Embedded Linux Academy:** 11 modules and 26 lessons, including Linux hardware interfaces, device tree, processes, event-driven I/O, networking, systemd and updates.
- **Nordic nRF Academy:** 11 modules and 26 lessons, including BLE/GATT, Zephyr, radio performance, low-power design, security and product qualification.

The General Academy contains **133 lessons** across electrical/electronic foundations, digital logic, computer architecture and instruction reading, C, C++, memory and registers, MCU peripherals, communication, real-time systems, verification, and a dedicated Signals, Sensors & Control Systems course. Its expanded topics include circuit theorems, AC impedance, logic thresholds, assembly reading, cache/DMA, defensive C, embedded C++ patterns, CAN, USB/Ethernet, RTOS synchronisation, response-time analysis, EMC and production release engineering.

## Learning experience

- Course catalogue with filters and search across courses, modules and lesson titles.
- Each course opens into a module grid; each module opens into a lesson grid; each lesson opens as a separate textbook chapter.
- Navigation resets the scroll position when entering a new course, module or lesson.
- Chapter reader includes learning objectives, conceptual explanation, intuition, theory, equations and assumptions where relevant, worked examples, engineering application, failure analysis, practical investigation and active-recall questions with revealable worked reasoning.
- Inline SVG engineering illustrations include signal paths, GPIO pull-up circuits, PWM timing, ADC quantisation, UART framing, memory maps, interrupt timing, bus architecture, processor datapaths, transistor switching, sensor chains and state machines. Other topics receive a functional system diagram.
- A searchable Reference Desk provides a technical glossary and equation sheet.
- Lesson completion and course progress are stored in the current browser using localStorage. No learner account, database or external API is required.
- Responsive layout for desktop and mobile screens.

## Run locally

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

Useful commands:

```bash
npm run lint    # TypeScript check
npm run build   # Next.js production build
npm start       # Run the production build
```

## Deploy to GitHub and Vercel

1. Create a GitHub repository.
2. Extract this project and push the contents of this folder to the repository root.
3. In Vercel, import the repository.
4. Keep the detected Next.js framework settings and deploy.
5. No environment variables are required for the public account-free version.

## Project structure

- `app/` — App Router entry points, metadata, loading and error states.
- `components/academy.tsx` — catalogue, course/module/lesson navigation, reader, diagrams, progress and Reference Desk.
- `lib/curriculum.ts` — all course, module and lesson records.
- `lib/lesson-enrichment.ts` — detailed assumptions, equation notes, reasoning steps, pitfalls, practice solutions and lab guidance for key topics, plus structured chapter guidance for every lesson.
- `lib/reference.ts` — glossary and equation sheet.
- `app/globals.css` — responsive premium ivory/graphite design system.

## Important technical limits

This is a substantial teaching platform, not an exhaustive reference for every microcontroller, compiler or embedded product. Board-specific values must be verified against the exact MCU datasheet, reference manual, board schematic, SDK version and errata. In particular, Arduino Uno R3/ATmega328P material does not automatically apply to Uno R4 or every Arduino-compatible board; ESP32, STM32, RP2040, Raspberry Pi and Nordic families also differ by exact part and board revision.

Progress is local to one browser/device. It does not synchronise between devices. The current release does not include learner accounts, a remote database, automated grading, downloadable certificates or an administrator content editor.

All practical investigations are intended for documented, low-voltage development-board setups. Never connect unknown signals or loads, exceed a pin's recommended operating limits, or treat absolute-maximum ratings as normal operating targets.


## V9 theme system

Six independent appearance palettes are available: Premium Ivory, Midnight Blue, Midnight Green, Obsidian Gold, Royal Plum, and Arctic Slate. The selected palette is saved locally in the current browser. The V9 release is built on the complete V7 curriculum and textbook experience; the V8 archive was used only as the source for the palette design and theme tokens.
