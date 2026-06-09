# Documentación de Implementación de Modo Oscuro

Este documento detalla la implementación técnica del cambio de tema (Light/Dark) en la aplicación `iz-management-global`.

## Resumen de la Arquitectura

El sistema de temas se basa en dos pilares principales:
1.  **Variables CSS (Custom Properties)**: Definidas en `app/globals.css` para manejar los colores de manera dinámica.
2.  **React Context**: Un `ThemeContext` que gestiona el estado del tema y actualiza el atributo `data-theme` en el elemento raíz del documento HTML.

---

## 1. Estilos Globales (`app/globals.css`)

Hemos implementado una paleta de colores estricta que invierte sus valores dependiendo del tema activo.

### Definición de Variables

Las variables se definen en el pseudo-selector `:root` para el tema claro (por defecto) y se sobrescriben bajo el selector de atributo `[data-theme="dark"]` para el tema oscuro.

```css
/* PALETA DE COLORES ESTRICTA:
 * Light: #FDFBFF, #F0F0F7, #E2E2E9, #75777D, #252525, #111111, #070707, #D6FF01
 * Dark: Versión invertida de lo anterior
 */

/* Base CSS Variables - Tema Claro (Default) */
:root {
  --color-background: #FDFBFF;      /* Fondo principal */
  --color-surface-1: #FDFBFF;       /* Superficie primaria */
  --color-surface-2: #F0F0F7;       /* Superficie secundaria */
  --color-surface-3: #E2E2E9;       /* Superficie terciaria (bordes suaves) */
  --color-text-secondary: #75777D;  /* Texto secundario */
  --color-text-main: #070707;       /* Texto principal */
  --color-border: #252525;          /* Bordes fuertes */
  --color-footer-bg: #111111;       /* Fondo del footer */
  --color-footer-bar: #070707;      /* Barra inferior del footer */
  --color-skopos: #D6FF01;          /* Color de acento (Skopos) */
}

/* Override para Tema Oscuro - Invertido */
[data-theme="dark"] {
  --color-background: #070707;      /* Fondo invertido */
  --color-surface-1: #111111;
  --color-surface-2: #252525;
  --color-surface-3: #75777D;
  --color-text-secondary: #E2E2E9;
  --color-text-main: #FDFBFF;       /* Texto blanco sobre fondo oscuro */
  --color-border: #252525;
  --color-footer-bg: #111111;       /* Se mantiene oscuro en ambos temas */
  --color-footer-bar: #070707;
  --color-skopos: #D6FF01;
}
```

### Integración con Tailwind v4

Utilizamos la directiva `@theme` de Tailwind CSS v4 para mapear estas variables CSS a utilidades de Tailwind, permitiendo usar clases como `bg-background`, `text-text-main`, etc.

```css
@theme {
  --color-background: var(--color-background);
  --color-surface-1: var(--color-surface-1);
  /* ... resto de mapeos ... */
  --color-skopos: var(--color-skopos);
}
```

---

## 2. Gestión del Estado (`context/ThemeContext.tsx`)

El `ThemeProvider` envuelve la aplicación y controla la lógica de cambio de tema.

### Características Clave:

1.  **Persistencia**: Guarda la preferencia del usuario en `localStorage`.
2.  **Detección del Sistema**: Si no hay preferencia guardada, respeta la preferencia del sistema operativo (`prefers-color-scheme`).
3.  **Atributo HTML**: Actualiza dinámicamente el atributo `data-theme` en la etiqueta `<html>` (accedida vía `document.documentElement`).
4.  **Prevención de Flash**: Un pequeño chequeo de `mounted` evita el "flash of incorrect theme" durante la hidratación.

### Código Relevante:

```tsx
useEffect(() => {
    // Aplicar tema al documento
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
}, [theme, mounted]);
```

---

## Cómo se ve `globals` en este sentido

El archivo `globals.css` actúa como la **fuente de la verdad** para los colores. En lugar de definir colores hexadecimales directamente en los componentes (ej. `bg-[#FDFBFF]`), confiamos en las abstracciones semánticas (`bg-background`).

Esto significa que:
*   El **Light Mode** usa colores claros para fondos y oscuros para texto.
*   El **Dark Mode** invierte esta lógica automáticamente simplemente cambiando los valores de las variables, sin necesidad de cambiar las clases en el HTML.
