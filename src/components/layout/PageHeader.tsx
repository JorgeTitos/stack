'use client'

type Props = {
  title: string
  action?: React.ReactNode
}

export default function PageHeader({ title, action }: Props) {
  return (
    <header
      className="flex items-center justify-between px-8 shrink-0 bg-white"
      style={{ height: '72px', borderBottom: '1px solid #F8F7F4' }}
    >
      <span
        className="text-sm font-medium text-[#0C0C0A]"
        style={{ fontFamily: 'var(--font-dm-sans)' }}
      >
        {title}
      </span>
      {action}
    </header>
  )
}
