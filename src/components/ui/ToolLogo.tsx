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

const ICON_MAP: Record<string, SimpleIcon> = {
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
  size?: 'sm' | 'md'  // sm=32px  md=40px
}

export default function ToolLogo({ name, size = 'sm' }: Props) {
  const key = name.toLowerCase().trim()
  const icon = ICON_MAP[key]

  const dim    = size === 'md' ? 'w-10 h-10' : 'w-8 h-8'
  const svgPx  = size === 'md' ? 20 : 16
  const textSz = size === 'md' ? 'text-sm' : 'text-xs'

  if (icon) {
    // Brighten very dark brand colors for the bg tint
    const hex    = icon.hex
    const r      = parseInt(hex.slice(0, 2), 16)
    const g      = parseInt(hex.slice(2, 4), 16)
    const b      = parseInt(hex.slice(4, 6), 16)
    const bright = (r * 299 + g * 587 + b * 114) / 1000
    // Very light icons (e.g. Intercom cyan) get a neutral bg
    const bgColor = bright > 200 ? '#F3F3F1' : '#F8F8F8'

    return (
      <div
        className={`${dim} rounded-lg flex items-center justify-center flex-shrink-0 border border-gray-100`}
        style={{ backgroundColor: bgColor }}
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
    <div className={`${dim} rounded-full bg-[#F05A28] flex items-center justify-center flex-shrink-0`}>
      <span className={`text-white ${textSz} font-bold leading-none`}>
        {name.charAt(0).toUpperCase()}
      </span>
    </div>
  )
}
