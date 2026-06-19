import { Link } from 'react-router-dom'
import { buttonStyles } from './buttonStyles'

interface QuickActionCardProps {
  title: string
  description: string
  to: string
  label: string
}

function QuickActionCard({ title, description, to, label }: QuickActionCardProps) {
  return (
    <section className="min-w-0 rounded-2xl border border-amber-200/15 bg-amber-100/10 p-4 shadow-[0_0_45px_rgba(245,213,145,0.08)] sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/75">
        Quick action
      </p>
      <h2 className="mt-4 break-words text-xl font-black leading-tight text-stone-50 sm:text-2xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-stone-300">
        {description}
      </p>
      <Link
        to={to}
        className={`mt-6 ${buttonStyles.primary}`}
      >
        {label}
      </Link>
    </section>
  )
}

export default QuickActionCard
