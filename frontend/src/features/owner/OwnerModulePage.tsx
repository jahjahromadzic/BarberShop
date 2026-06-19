import { useEffect, useState } from 'react'
import {
  getOwnerPortalAppointments,
  type AppointmentStatus,
  type OwnerAppointmentListItemDto,
} from '../../api/appointmentsApi'
import { getOwnerInventory, type OwnerInventoryItemDto } from '../../api/inventoryApi'
import { getOwnerReviews, type ReviewDto } from '../../api/reviewsApi'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import StatusBadge from '../../components/common/StatusBadge'

type OwnerModule = 'appointments' | 'inventory' | 'payments' | 'reviews'

interface OwnerModulePageProps {
  module: OwnerModule
}

const moduleCopy: Record<OwnerModule, { title: string; subtitle: string }> = {
  appointments: {
    title: 'Termini',
    subtitle: 'Pregled i organizacija termina u salonu.',
  },
  inventory: {
    title: 'Inventar',
    subtitle: 'Praćenje artikala, potrošnje i stanja zaliha.',
  },
  payments: {
    title: 'Plaćanja',
    subtitle: 'Pregled transakcija i dnevnih uplata.',
  },
  reviews: {
    title: 'Recenzije salona',
    subtitle: 'Komentari klijenata i kvalitet usluge.',
  },
}

function translateAppointmentStatus(status: AppointmentStatus) {
  const labels: Record<AppointmentStatus, string> = {
    PENDING: 'Na čekanju',
    CONFIRMED: 'Potvrđen',
    COMPLETED: 'Završen',
    CANCELLED: 'Otkazan',
    NO_SHOW: 'Nije se pojavio',
  }

  return labels[status]
}

function getAppointmentTone(status: AppointmentStatus) {
  if (status === 'CONFIRMED' || status === 'COMPLETED') return 'success'
  if (status === 'PENDING') return 'warning'
  if (status === 'CANCELLED' || status === 'NO_SHOW') return 'danger'
  return 'neutral'
}

function formatDate(value: string) {
  const [year, month, day] = value.split('-')

  return year && month && day ? `${day}.${month}.${year}` : value
}

function formatDateTime(value: string) {
  const date = new Date(value)

  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleString('bs-BA', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      })
}

function formatTime(value: string) {
  return value.slice(0, 5)
}

function translateInventoryStatus(status: string) {
  const labels: Record<string, string> = {
    OK: 'Dovoljno',
    LOW_STOCK: 'Pri kraju',
    OUT_OF_STOCK: 'Nema na stanju',
  }

  return labels[status] ?? status
}

function getInventoryTone(status: string) {
  if (status === 'OK') return 'success'
  if (status === 'LOW_STOCK') return 'warning'
  if (status === 'OUT_OF_STOCK') return 'danger'
  return 'neutral'
}

function AppointmentsContent() {
  const [appointments, setAppointments] = useState<OwnerAppointmentListItemDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadAppointments() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getOwnerPortalAppointments()
        if (isMounted) setAppointments(response.items)
      } catch (requestError) {
        if (isMounted) {
          setAppointments([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Termini trenutno nisu dostupni.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadAppointments()

    return () => {
      isMounted = false
    }
  }, [])

  if (isLoading) {
    return <p className="text-sm text-stone-300">Učitavanje termina...</p>
  }

  if (error) {
    return <p className="text-sm font-semibold text-red-100">{error}</p>
  }

  if (!appointments.length) {
    return (
      <EmptyState
        title="Nema termina."
        description="Termini će biti prikazani kada postoje u bazi."
      />
    )
  }

  return (
    <div className="grid gap-3">
      {appointments.map((appointment) => (
        <article
          key={appointment.appointmentId}
          className="grid min-w-0 gap-4 rounded-2xl border border-amber-200/10 bg-black/25 p-4 lg:grid-cols-[minmax(120px,150px)_minmax(0,1fr)_minmax(0,1fr)_auto] lg:items-center"
        >
          <div>
            <span className="block font-semibold text-amber-100">
              {formatTime(appointment.time)}
            </span>
            <span className="mt-1 block text-xs text-stone-500">
              {formatDate(appointment.date)}
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-semibold text-stone-100">
              {appointment.serviceName || 'Usluga nije dostupna'}
            </p>
            <p className="mt-1 text-sm text-stone-400">
              Klijent: {appointment.clientName || 'Nije naveden'}
            </p>
          </div>
          <p className="text-sm text-stone-300">
            Frizer: {appointment.employeeName || 'Nije naveden'}
          </p>
          <StatusBadge
            label={translateAppointmentStatus(appointment.status)}
            tone={getAppointmentTone(appointment.status)}
          />
        </article>
      ))}
    </div>
  )
}

function InventoryContent() {
  const [items, setItems] = useState<OwnerInventoryItemDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadInventory() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getOwnerInventory()
        if (isMounted) setItems(response.items)
      } catch (requestError) {
        if (isMounted) {
          setItems([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Inventar trenutno nije dostupan.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadInventory()

    return () => {
      isMounted = false
    }
  }, [])

  if (isLoading) {
    return <p className="text-sm text-stone-300">Učitavanje inventara...</p>
  }

  if (error) {
    return <p className="text-sm font-semibold text-red-100">{error}</p>
  }

  if (!items.length) {
    return (
      <EmptyState
        title="Nema prijavljenih artikala."
        description="Artikli će biti prikazani kada ih frizeri prijave."
      />
    )
  }

  return (
    <div className="grid gap-4">
      {items.map((item) => (
        <article
          key={item.itemId}
          className="grid min-w-0 gap-4 rounded-2xl border border-amber-200/10 bg-black/25 p-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,170px)_minmax(0,170px)_auto] lg:items-center"
        >
          <div className="min-w-0">
            <h3 className="truncate text-lg font-black text-stone-50">
              {item.name}
            </h3>
            <p className="mt-1 text-sm text-stone-400">
              {item.reportNote || 'Bez dodatne napomene.'}
            </p>
          </div>
          <p className="text-sm font-semibold text-stone-200">
            Količina: {item.quantity} / min. {item.minimumQuantity}
          </p>
          <p className="text-sm text-stone-400">
            Prijavio:{' '}
            <span className="text-stone-200">
              {item.reportedByEmployeeName || 'Nije dostupno'}
            </span>
          </p>
          <div className="flex flex-col gap-2 lg:items-end">
            <StatusBadge
              label={translateInventoryStatus(item.status)}
              tone={getInventoryTone(item.status)}
            />
            <span className="text-xs text-stone-500">
              {formatDateTime(item.reportedAt || item.updatedAt)}
            </span>
          </div>
        </article>
      ))}
    </div>
  )
}

function ReviewsContent() {
  const [reviews, setReviews] = useState<ReviewDto[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadReviews() {
      setIsLoading(true)
      setError('')

      try {
        const response = await getOwnerReviews()
        if (isMounted) setReviews(response.items)
      } catch (requestError) {
        if (isMounted) {
          setReviews([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Recenzije trenutno nisu dostupne.',
          )
        }
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadReviews()

    return () => {
      isMounted = false
    }
  }, [])

  if (isLoading) {
    return <p className="text-sm text-stone-300">Učitavanje recenzija...</p>
  }

  if (error) {
    return <p className="text-sm font-semibold text-red-100">{error}</p>
  }

  if (!reviews.length) {
    return (
      <EmptyState
        title="Nema recenzija."
        description="Recenzije će biti prikazane kada ih klijenti objave."
      />
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {reviews.map((review) => (
        <article
          key={review.id}
          className="rounded-2xl border border-amber-200/10 bg-black/25 p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h3 className="text-xl font-black text-stone-50">
                {review.serviceName}
              </h3>
              <p className="mt-2 text-sm text-stone-400">
                {review.clientName} · {review.employeeName}
              </p>
            </div>
            <StatusBadge label={`${review.rating}/5`} tone="success" />
          </div>
          {review.comment && (
            <p className="mt-4 text-sm leading-7 text-stone-300">
              {review.comment}
            </p>
          )}
        </article>
      ))}
    </div>
  )
}

function OwnerModulePage({ module }: OwnerModulePageProps) {
  const copy = moduleCopy[module]

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Vlasnički prostor"
        title={copy.title}
        subtitle={copy.subtitle}
      />

      <SectionCard>
        {module === 'appointments' && <AppointmentsContent />}
        {module === 'reviews' && <ReviewsContent />}
        {module === 'inventory' && <InventoryContent />}
        {module === 'payments' && (
          <EmptyState
            title="Plaćanja još nisu dostupna."
            description="Ova stranica čeka stvarni backend pregled transakcija."
          />
        )}
      </SectionCard>
    </div>
  )
}

export default OwnerModulePage
