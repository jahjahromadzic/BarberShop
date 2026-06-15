import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  getFavoriteServices,
  removeFavoriteService,
  type FavoriteServiceDto,
} from '../../api/clientApi'
import AppCard from '../../components/common/AppCard'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import { buttonStyles } from '../../components/common/buttonStyles'

function formatPrice(price: number) {
  return `${price.toFixed(price % 1 === 0 ? 0 : 2)} KM`
}

function FavoriteServicesPage() {
  const [favoriteServices, setFavoriteServices] = useState<FavoriteServiceDto[]>(
    [],
  )
  const [isLoading, setIsLoading] = useState(true)
  const [removingServiceId, setRemovingServiceId] = useState<number | null>(null)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadFavoriteServices() {
      setIsLoading(true)
      setError('')

      try {
        const services = await getFavoriteServices()
        if (isMounted) {
          setFavoriteServices(services)
        }
      } catch (requestError) {
        if (isMounted) {
          setFavoriteServices([])
          setError(
            requestError instanceof Error
              ? requestError.message
              : 'Omiljene usluge trenutno nisu dostupne.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    loadFavoriteServices()

    return () => {
      isMounted = false
    }
  }, [])

  async function handleRemoveFavorite(serviceId: number) {
    try {
      setRemovingServiceId(serviceId)
      setError('')
      setSuccessMessage('')

      await removeFavoriteService(serviceId)
      setFavoriteServices((currentServices) =>
        currentServices.filter((service) => service.serviceId !== serviceId),
      )
      setSuccessMessage('Usluga je uklonjena iz omiljenih.')
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Omiljenu uslugu trenutno nije moguće ukloniti.',
      )
    } finally {
      setRemovingServiceId(null)
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Omiljene usluge"
        subtitle="Sačuvajte usluge koje najčešće birate."
      />

      <SectionCard>
        {error && (
          <div className="mb-5 rounded-2xl border border-red-300/20 bg-red-400/10 p-4 text-sm font-semibold text-red-100">
            {error}
          </div>
        )}

        {successMessage && (
          <div className="mb-5 rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-semibold text-emerald-100">
            {successMessage}
          </div>
        )}

        {isLoading ? (
          <div className="rounded-2xl border border-amber-200/10 bg-white/[0.035] p-5 text-sm text-stone-300">
            Učitavanje omiljenih usluga...
          </div>
        ) : favoriteServices.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {favoriteServices.map((service) => (
              <AppCard
                key={service.serviceId}
                className="flex min-h-[320px] flex-col"
                variant="interactive"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                      {service.categoryName || 'Usluga'}
                    </p>
                    <h3 className="mt-3 text-xl font-black text-stone-50">
                      {service.name}
                    </h3>
                  </div>
                  <span
                    aria-label="Omiljena usluga"
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-amber-200/20 bg-amber-100/10 text-amber-100"
                  >
                    ♡
                  </span>
                </div>

                <p className="mt-4 flex-1 text-sm leading-6 text-stone-400">
                  {service.description || 'Opis usluge nije unesen.'}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-amber-200/10 bg-white/[0.035] px-4 py-3 text-sm">
                  <span className="text-stone-300">
                    {service.durationMinutes} min
                  </span>
                  <span className="font-semibold text-stone-100">
                    {formatPrice(service.price)}
                  </span>
                </div>

                <div className="mt-5 grid gap-3">
                  <button
                    type="button"
                    disabled={removingServiceId === service.serviceId}
                    onClick={() => handleRemoveFavorite(service.serviceId)}
                    className={buttonStyles.secondary}
                  >
                    {removingServiceId === service.serviceId
                      ? 'Uklanjanje...'
                      : 'Ukloni iz omiljenih'}
                  </button>

                  <Link
                    to="/app/book-appointment"
                    state={{ selectedServiceId: String(service.serviceId) }}
                    className={buttonStyles.primary}
                  >
                    Zakaži
                  </Link>
                </div>
              </AppCard>
            ))}
          </div>
        ) : (
          <EmptyState
            title="Nemate omiljenih usluga."
            description="Kada sačuvate usluge koje često birate, bit će prikazane ovdje."
            actionLabel="Pregledaj usluge"
            actionTo="/app/services"
          />
        )}
      </SectionCard>
    </div>
  )
}

export default FavoriteServicesPage
