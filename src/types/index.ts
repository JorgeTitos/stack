export type Company = {
  id: string
  name: string
  total_employees: number
  owner_user_id: string
  plan: 'free' | 'pro'
  created_at: string
}

export type ToolCategory =
  | 'Diseño'
  | 'Comunicación'
  | 'Productividad'
  | 'CRM'
  | 'Desarrollo'
  | 'Otros'

export type Tool = {
  id: string
  company_id: string
  name: string
  category: ToolCategory
  monthly_cost: number
  total_licenses: number
  active_users: number
  renewal_date: string
  billing_period?: 'monthly' | 'annual'
  created_at: string
}

export type HealthLabel = 'Crítica' | 'A revisar' | 'Optimizada'

export type ToolStatus = 'Renueva pronto' | 'Al día'

export type Metrics = {
  monthlySpend: number
  annualSpend: number
  activeApps: number
  totalSeats: number
}
