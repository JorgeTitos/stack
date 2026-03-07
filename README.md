# MyStack

Control de gastos en software para equipos. Gestiona tus herramientas SaaS, detecta licencias infrautilizadas y optimiza el gasto mensual de tu empresa.

## Stack técnico

- **Next.js 14** — App Router, `src/` directory
- **Supabase** — autenticación y base de datos (PostgreSQL + RLS)
- **Tailwind CSS** — estilos
- **Recharts** — gráficos
- **TypeScript**

## Requisitos previos

- Node.js 18+
- Una cuenta en [Supabase](https://supabase.com)

## Instalación

```bash
git clone <repo-url>
cd stack
npm install
```

## Variables de entorno

Copia el archivo de ejemplo y rellena tus credenciales de Supabase (Settings → API):

```bash
cp .env.local.example .env.local
```

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key-aqui
```

## Configuración de la base de datos

Sigue las instrucciones en [`SETUP.md`](./SETUP.md) para:

1. Crear las tablas `companies` y `tools` en Supabase
2. Configurar las políticas de Row Level Security (RLS)
3. Desactivar confirmación de email (desarrollo)

## Ejecutar en local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Estructura del proyecto

```
src/
├── app/
│   ├── auth/          # Login y registro
│   ├── onboarding/    # Flujo de alta (empresa + herramientas)
│   ├── dashboard/     # Vista principal con métricas
│   ├── insights/      # Oportunidades de ahorro
│   ├── resumen/       # Resumen mensual
│   ├── analytics/     # (Pro) análisis avanzado
│   ├── settings/      # Perfil de usuario
│   └── company/       # Datos de empresa
├── components/
│   ├── layout/        # Sidebar
│   ├── tools/         # ToolTable, ToolPanel
│   ├── dashboard/     # SpendChart
│   ├── modals/        # UpgradeModal
│   └── ui/            # Badge, MetricCard, Tooltip
├── lib/
│   ├── supabase.ts    # Cliente Supabase
│   └── utils.ts       # Helpers y cálculos
└── types/             # Tipos TypeScript compartidos
```

## Funcionalidades

- Registro e inicio de sesión con email/contraseña
- Onboarding guiado: selección de herramientas populares + datos de cada una
- Dashboard con gasto mensual/anual, asientos y gráfico por categoría
- Sistema de salud por herramienta: Crítica / A revisar / Optimizada
- Insights con ahorro potencial calculado automáticamente
- Resumen mensual de actividad
- Edición y eliminación de herramientas desde panel lateral
- Plan FREE (máx. 5 herramientas) / PRO
