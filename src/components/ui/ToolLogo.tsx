'use client'

import {
  siNotion,
  siFigma,
  siJira,
  siLinear,
  siHubspot,
  siZoom,
  siAsana,
  siGithub,
  siGoogle,
  siStripe,
  siIntercom,
  siGitlab,
  siTrello,
  siClickup,
  siMiro,
  siAirtable,
  siLoom,
  siVercel,
  siDatadog,
  siMixpanel,
  siDropbox,
  siZendesk,
  siWebflow,
} from 'simple-icons'

type SimpleIcon = { path: string; hex: string }

// Hardcoded icons not available in the installed simple-icons version
const SLACK_PATH = 'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zM6.313 15.165a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zM8.834 6.313a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zM18.956 8.834a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zM17.688 8.834a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zM15.165 18.956a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zM15.165 17.688a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z'

// Microsoft 365: four colored squares (Microsoft logo)
function Microsoft365Logo({ size }: { size: 'sm' | 'md' | 'lg' }) {
  const dim = size === 'lg' ? 'w-12 h-12' : size === 'md' ? 'w-10 h-10' : 'w-8 h-8'
  const px  = size === 'lg' ? 24 : size === 'md' ? 20 : 16
  return (
    <div className={`${dim} rounded-lg flex items-center justify-center flex-shrink-0 border border-gray-100`} style={{ backgroundColor: '#F8F8F8' }}>
      <svg viewBox="0 0 24 24" width={px} height={px} aria-label="Microsoft 365">
        <path d="M0 0v11.408h11.408V0z"      fill="#F25022" />
        <path d="M12.594 0v11.408H24V0z"     fill="#7FBA00" />
        <path d="M0 12.594V24h11.408V12.594z" fill="#00A4EF" />
        <path d="M12.594 12.594V24H24V12.594z" fill="#FFB900" />
      </svg>
    </div>
  )
}

const ICON_MAP: Record<string, SimpleIcon> = {
  'slack':             { path: SLACK_PATH, hex: '4A154B' },
  'notion':            siNotion,
  'figma':             siFigma,
  'jira':              siJira,
  'linear':            siLinear,
  'hubspot':           siHubspot,
  'zoom':              siZoom,
  'asana':             siAsana,
  'github':            siGithub,
  'google workspace':  siGoogle,
  'google':            siGoogle,
  'stripe':            siStripe,
  'intercom':          siIntercom,
  'gitlab':            siGitlab,
  'trello':            siTrello,
  'clickup':           siClickup,
  'miro':              siMiro,
  'airtable':          siAirtable,
  'loom':              siLoom,
  'vercel':            siVercel,
  'datadog':           siDatadog,
  'mixpanel':          siMixpanel,
  'dropbox':           siDropbox,
  'zendesk':           siZendesk,
  'webflow':           siWebflow,
}

type Props = {
  name: string
  size?: 'sm' | 'md' | 'lg'  // sm=32px  md=40px  lg=48px
}

export default function ToolLogo({ name, size = 'sm' }: Props) {
  const key = name.toLowerCase().trim()

  if (key === 'microsoft 365') return <Microsoft365Logo size={size} />

  const icon = ICON_MAP[key]

  const dim    = size === 'lg' ? 'w-12 h-12' : size === 'md' ? 'w-10 h-10' : 'w-8 h-8'
  const svgPx  = size === 'lg' ? 24 : size === 'md' ? 20 : 16
  const textSz = size === 'lg' ? 'text-base' : size === 'md' ? 'text-sm' : 'text-xs'

  const isLg = size === 'lg'
  const containerRadius = isLg ? '12px' : '8px'

  if (icon) {
    // Brighten very dark brand colors for the bg tint
    const hex    = icon.hex
    const r      = parseInt(hex.slice(0, 2), 16)
    const g      = parseInt(hex.slice(2, 4), 16)
    const b      = parseInt(hex.slice(4, 6), 16)
    const bright = (r * 299 + g * 587 + b * 114) / 1000
    // Very light icons get a neutral bg; lg always uses white
    const bgColor = isLg ? '#FFFFFF' : bright > 200 ? '#F3F3F1' : '#F8F8F8'
    const borderColor = isLg ? '#F3F4F6' : '#E5E7EB'

    return (
      <div
        className={`${dim} flex items-center justify-center flex-shrink-0`}
        style={{ backgroundColor: bgColor, border: `1px solid ${borderColor}`, borderRadius: containerRadius }}
      >
        <svg
          viewBox="0 0 24 24"
          width={svgPx}
          height={svgPx}
          fill={`#${hex}`}
          aria-label={name}
        >
          <path d={icon.path} />
        </svg>
      </div>
    )
  }

  // Fallback: orange circle with initial
  return (
    <div
      className={`${dim} bg-[#F05A28] flex items-center justify-center flex-shrink-0`}
      style={{ borderRadius: isLg ? containerRadius : '9999px' }}
    >
      <span className={`text-white ${textSz} font-bold leading-none`}>
        {name.charAt(0).toUpperCase()}
      </span>
    </div>
  )
}
