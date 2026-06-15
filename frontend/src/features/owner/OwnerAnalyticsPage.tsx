import { useEffect, useMemo, useState } from 'react'

import {
  getOwnerAnalytics,
  type OwnerAnalyticsDto,
} from '../../api/ownerAnalyticsApi'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import StatCard from '../../components/common/StatCard'

function formatCurrency(value: number) {
  return `${value.toLocaleString('bs-BA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} KM`
}

function formatPercent(value: number) {
  return `${value.toLocaleString('bs-BA', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}%`
}

export default function OwnerAnalyticsPage() {
  const [analytics, setAnalytics] = useState<OwnerAnalyticsDto | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  useEffect(() => {
    let isMounted = true

    async function loadAnalytics() {
      try {
        setIsLoading(true)
        setErrorMessage(null)
        const data = await getOwnerAnalytics()

        if (isMounted) {
          setAnalytics(data)
        }
      } catch (error) {
        if (isMounted) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : 'Analitika trenutno nije dostupna.',
          )
        }
      } finally {
        if (isMounted) {
          setIsLoading(false)
        }
      }
    }

    void loadAnalytics()

    return () => {
      isMounted = false
    }
  }, [])

  const hasAnalyticsData = useMemo(() => {
    if (!analytics) {
      return false
    }

    return (
      analytics.totalAppointmentsCount > 0 ||
      analytics.activeEmployeesCount > 0 ||
      analytics.activeServicesCount > 0 ||
      analytics.topServices.length > 0 ||
      analytics.mostActiveEmployees.length > 0
    )
  }, [analytics])

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Vlasnički prostor"
        title="Analitika"
        subtitle="Stvarni pregled termina, prihoda i aktivnosti salona na osnovu podataka iz baze."
      />

      {isLoading && (
        <SectionCard>
          <p className="text-sm text-stone-300">Učitavanje analitike...</p>
        </SectionCard>
      )}

      {!isLoading && errorMessage && (
        <SectionCard>
          <p className="text-sm font-semibold text-red-200">Greška</p>
          <p className="mt-2 text-sm text-stone-300">{errorMessage}</p>
        </SectionCard>
      )}

      {!isLoading && !errorMessage && analytics && (
        <>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Ukupno termina"
              value={String(analytics.totalAppointmentsCount)}
              detail="Svi termini salona"
            />
            <StatCard
              label="Termini danas"
              value={String(analytics.todayAppointmentsCount)}
              detail="Prema današnjem datumu"
            />
            <StatCard
              label="Aktivni frizeri"
              value={String(analytics.activeEmployeesCount)}
              detail="Frizeri dostupni u salonu"
            />
            <StatCard
              label="Aktivne usluge"
              value={String(analytics.activeServicesCount)}
              detail="Usluge vidljive klijentima"
            />
          </div>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Na čekanju"
              value={String(analytics.pendingAppointmentsCount)}
              detail="Termini koji čekaju potvrdu"
            />
            <StatCard
              label="Potvrđeni"
              value={String(analytics.confirmedAppointmentsCount)}
              detail="Aktivno zakazani termini"
            />
            <StatCard
              label="Završeni"
              value={String(analytics.completedAppointmentsCount)}
              detail="Usluge koje su obavljene"
            />
            <StatCard
              label="Otkazani / no-show"
              value={String(analytics.cancelledAppointmentsCount)}
              detail="Termini koji nisu realizovani"
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                    Prihod
                  </p>
                  <h3 className="mt-3 text-2xl font-black text-stone-50">
                    Stvarni promet
                  </h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-stone-400">
                    Prihod se računa iz završenih termina, bez procjene i bez
                    demo vrijednosti.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-amber-200/10 bg-black/25 p-4">
                  <p className="text-sm text-stone-400">Danas</p>
                  <p className="mt-2 text-3xl font-black text-amber-100">
                    {formatCurrency(analytics.todayRevenue)}
                  </p>
                </div>
                <div className="rounded-2xl border border-amber-200/10 bg-black/25 p-4">
                  <p className="text-sm text-stone-400">Ovaj mjesec</p>
                  <p className="mt-2 text-3xl font-black text-amber-100">
                    {formatCurrency(analytics.monthRevenue)}
                  </p>
                </div>
              </div>
            </SectionCard>

            <SectionCard>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                Pokazatelji
              </p>
              <h3 className="mt-3 text-2xl font-black text-stone-50">
                Aktivnost salona
              </h3>

              <div className="mt-6 space-y-4">
                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-300">Popunjenost termina</span>
                    <span className="font-semibold text-amber-100">
                      {formatPercent(analytics.occupancyRate)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-amber-300/70"
                      style={{
                        width: `${Math.min(analytics.occupancyRate, 100)}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-stone-300">Povratni klijenti</span>
                    <span className="font-semibold text-amber-100">
                      {formatPercent(analytics.returningClientsRate)}
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-emerald-300/70"
                      style={{
                        width: `${Math.min(
                          analytics.returningClientsRate,
                          100,
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </SectionCard>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <SectionCard>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                    Usluge
                  </p>
                  <h3 className="mt-3 text-2xl font-black text-stone-50">
                    Top usluge
                  </h3>
                </div>
                {analytics.mostPopularService && (
                  <span className="rounded-full border border-amber-200/15 bg-amber-200/10 px-3 py-1 text-xs font-semibold text-amber-100">
                    {analytics.mostPopularService}
                  </span>
                )}
              </div>

              {analytics.topServices.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {analytics.topServices.map((service) => (
                    <div
                      key={service.serviceId}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200/10 bg-black/20 p-4"
                    >
                      <p className="min-w-0 truncate font-semibold text-stone-100">
                        {service.name}
                      </p>
                      <span className="shrink-0 text-sm text-stone-300">
                        {service.appointmentsCount} termina
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Nema usluga za prikaz."
                  description="Top usluge će se prikazati kada salon bude imao termine."
                />
              )}
            </SectionCard>

            <SectionCard>
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                Frizeri
              </p>
              <h3 className="mt-3 text-2xl font-black text-stone-50">
                Najaktivniji frizeri
              </h3>

              {analytics.mostActiveEmployees.length > 0 ? (
                <div className="mt-6 space-y-3">
                  {analytics.mostActiveEmployees.map((employee) => (
                    <div
                      key={employee.employeeId}
                      className="flex items-center justify-between gap-4 rounded-2xl border border-amber-200/10 bg-black/20 p-4"
                    >
                      <p className="min-w-0 truncate font-semibold text-stone-100">
                        {employee.fullName}
                      </p>
                      <span className="shrink-0 text-sm text-stone-300">
                        {employee.appointmentsCount} termina
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="Nema aktivnih frizera za analitiku."
                  description="Lista će se popuniti kada frizeri dobiju termine."
                />
              )}
            </SectionCard>
          </div>

          {!hasAnalyticsData && (
            <EmptyState
              title="Nema dovoljno podataka za analitiku."
              description="Kada salon bude imao termine, frizere i usluge, ovdje će se prikazati stvarni poslovni pregled."
            />
          )}
        </>
      )}
    </div>
  )
}
