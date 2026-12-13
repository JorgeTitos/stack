# MyStack · control del gasto en software

**Saber qué pagas en software, qué no se usa y dónde ahorrar.** MyStack es una herramienta para pymes que reúne todas las herramientas SaaS de la empresa en un solo panel, detecta las licencias infrautilizadas y calcula el ahorro potencial.

🔗 **Landing:** [getstack.framer.website](https://getstack.framer.website/) · Estado: beta

![Dashboard de MyStack](docs/capturas/dashboard.webp)

## El problema

En una pyme nadie controla bien el software: cada equipo contrata sus herramientas, se pagan licencias que nadie usa y las renovaciones llegan sin avisar. Las herramientas de *SaaS management* que existen están pensadas para grandes empresas con departamento de IT, con integraciones complejas y precios altos.

MyStack está pensado para quien lleva el día a día del gasto en una empresa pequeña: **se configura en unos minutos, sin integraciones**, y responde a una pregunta muy simple: ¿dónde estoy perdiendo dinero?

## Qué hace

- **Dashboard de gasto**: gasto mensual y anual, evolución por meses y reparto por categoría (comunicación, CRM, desarrollo, diseño…).
- **Salud de cada herramienta**: compara licencias compradas con usuarios activos y clasifica cada herramienta como *Crítica* (menos del 40 % de uso), *A revisar* (menos del 70 %) u *Optimizada*.
- **Insights de ahorro**: calcula el ahorro potencial y propone una acción concreta por herramienta, del tipo "reduce a 44 asientos y ahorra 65 € al mes".
- **Avisos de renovación**: marca las herramientas que se renuevan en los próximos 30 días.
- **Onboarding guiado**: eliges tus herramientas de una lista de las más habituales y rellenas sus datos.
- **Modelo freemium**: plan Free hasta 5 herramientas y plan Pro con herramientas ilimitadas y analítica avanzada.

![Insights de ahorro](docs/capturas/insights.png)

## Qué hice

Es un producto propio, de la idea al código:

- **Producto**: definí el problema, el público (pymes sin equipo de IT), la propuesta de valor y el modelo freemium.
- **Diseño**: diseñé la experiencia completa en Figma (onboarding, dashboard, insights, estados vacíos y configuración) y la landing en Framer.
- **Desarrollo**: construí la aplicación con Next.js y Supabase, con autenticación, base de datos protegida con Row Level Security y gráficos con Recharts.

**Stack:** Next.js 14 (App Router) · React · TypeScript · Tailwind CSS · Supabase (Auth + PostgreSQL + RLS) · Recharts · Vercel · Figma · Framer

## Arrancar en local

Necesitas Node.js 18+ y una cuenta de [Supabase](https://supabase.com).

```bash
git clone https://github.com/JorgeTitos/stack.git
cd stack
npm install
cp .env.local.example .env.local   # y rellena la URL y la anon key de tu proyecto de Supabase
npm run dev                        # http://localhost:3000
```

Para crear las tablas (`companies` y `tools`) y sus políticas de seguridad, sigue [`SETUP.md`](./SETUP.md).

## Estructura

```
src/
├── app/
│   ├── auth/          # Login y registro
│   ├── onboarding/    # Alta guiada (empresa + herramientas)
│   ├── dashboard/     # Métricas principales y gráficos
│   ├── stack/         # Listado de herramientas
│   ├── insights/      # Oportunidades de ahorro y comparativa
│   ├── resumen/       # Resumen mensual
│   ├── analytics/     # Analítica avanzada (Pro)
│   ├── settings/      # Perfil de usuario
│   └── company/       # Datos de la empresa
├── components/        # Layout, tablas, gráficos, modales y UI
├── lib/
│   ├── supabase.ts    # Cliente de Supabase
│   └── utils.ts       # Cálculo de métricas, salud y renovaciones
└── types/             # Tipos compartidos
```
