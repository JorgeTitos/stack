# MyStack — Configuración de Supabase

## 1. Crear proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta o inicia sesión
2. Crea un nuevo proyecto y guarda tus credenciales:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **Anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

   Las encuentras en: **Settings → API**

---

## 2. Crear las tablas

En el **SQL Editor** de tu proyecto Supabase, ejecuta el siguiente SQL:

```sql
-- Habilitar extensión UUID
create extension if not exists "uuid-ossp";

-- Tabla: companies
create table companies (
  id uuid default uuid_generate_v4() primary key,
  name text not null,
  total_employees integer not null default 1,
  owner_user_id uuid references auth.users(id) on delete cascade not null,
  plan text not null default 'free' check (plan in ('free', 'pro')),
  created_at timestamp with time zone default now() not null
);

-- Tabla: tools
create table tools (
  id uuid default uuid_generate_v4() primary key,
  company_id uuid references companies(id) on delete cascade not null,
  name text not null,
  category text not null check (category in ('Diseño', 'Comunicación', 'Productividad', 'CRM', 'Desarrollo', 'Otros')),
  monthly_cost numeric not null default 0,
  billing_period text not null default 'monthly' check (billing_period in ('monthly', 'annual')),
  total_licenses integer not null default 1,
  active_users integer not null default 0,
  renewal_date date not null,
  created_at timestamp with time zone default now() not null
);
```

---

## 3. Activar Row Level Security (RLS)

En el mismo **SQL Editor**, ejecuta:

```sql
-- Activar RLS en ambas tablas
alter table companies enable row level security;
alter table tools enable row level security;

-- Políticas para companies
create policy "Ver empresa propia" on companies
  for select using (owner_user_id = auth.uid());

create policy "Crear empresa propia" on companies
  for insert with check (owner_user_id = auth.uid());

create policy "Editar empresa propia" on companies
  for update using (owner_user_id = auth.uid());

-- Políticas para tools
create policy "Ver tools de mi empresa" on tools
  for select using (
    company_id in (
      select id from companies where owner_user_id = auth.uid()
    )
  );

create policy "Crear tools en mi empresa" on tools
  for insert with check (
    company_id in (
      select id from companies where owner_user_id = auth.uid()
    )
  );

create policy "Editar tools de mi empresa" on tools
  for update using (
    company_id in (
      select id from companies where owner_user_id = auth.uid()
    )
  );

create policy "Eliminar tools de mi empresa" on tools
  for delete using (
    company_id in (
      select id from companies where owner_user_id = auth.uid()
    )
  );
```

---

## 4. Deshabilitar confirmación de email (desarrollo)

Para que el registro funcione sin confirmar el email:

1. Ve a **Authentication → Providers → Email**
2. Desactiva **"Confirm email"**
3. Guarda los cambios

> En producción, vuelve a activarlo.

---

## 5. Configurar variables de entorno

```bash
cp .env.local.example .env.local
```

Edita `.env.local` con tus credenciales de Supabase (Settings → API).

---

## 6. Arrancar el proyecto

```bash
npm install
npm run dev
```

La app estará disponible en [http://localhost:3000](http://localhost:3000)

---

## Estructura de la base de datos

```
auth.users (Supabase managed)
    │
    └── companies (1 por usuario)
            │
            └── tools (N por empresa)
```

Cada usuario solo puede ver y editar sus propios datos gracias a las políticas RLS.
