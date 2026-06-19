import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  getEmployeeInventory,
  reportEmployeeInventory,
  type EmployeeInventoryItemDto,
  type EmployeeInventoryReportRequest,
} from '../../api/employeeApi'
import AppButton from '../../components/common/AppButton'
import AppCard from '../../components/common/AppCard'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import StatusBadge from '../../components/common/StatusBadge'

interface InventoryFormState {
  name: string
  quantity: string
  minimumQuantity: string
  unit: string
  note: string
  status: string
}

const initialFormState: InventoryFormState = {
  name: '',
  quantity: '',
  minimumQuantity: '',
  unit: 'kom',
  note: '',
  status: 'OK',
}

function translateInventoryStatus(status: string) {
  const labels: Record<string, string> = {
    OK: 'Dovoljno',
    LOW_STOCK: 'Pri kraju',
    OUT_OF_STOCK: 'Nedostaje',
  }

  return labels[status] ?? status
}

function getInventoryTone(status: string) {
  if (status === 'OK') return 'success'
  if (status === 'LOW_STOCK') return 'warning'
  if (status === 'OUT_OF_STOCK') return 'danger'
  return 'neutral'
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

function EmployeeInventoryPage() {
  const [items, setItems] = useState<EmployeeInventoryItemDto[]>([])
  const [form, setForm] = useState<InventoryFormState>(initialFormState)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  async function loadInventory(isMounted = true) {
    try {
      setIsLoading(true)
      setError('')

      const data = await getEmployeeInventory()
      if (isMounted) setItems(data)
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

  useEffect(() => {
    let isMounted = true
    loadInventory(isMounted)

    return () => {
      isMounted = false
    }
  }, [])

  function updateForm(field: keyof InventoryFormState, value: string) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }))
    setError('')
    setSuccessMessage('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const quantity = Number(form.quantity)
    const minimumQuantity = Number(form.minimumQuantity)

    if (!form.name.trim()) {
      setError('Unesite naziv artikla.')
      return
    }

    if (!Number.isInteger(quantity) || quantity < 0) {
      setError('Trenutna količina mora biti nula ili veća.')
      return
    }

    if (!Number.isInteger(minimumQuantity) || minimumQuantity < 0) {
      setError('Minimalna količina mora biti nula ili veća.')
      return
    }

    const payload: EmployeeInventoryReportRequest = {
      name: form.name.trim(),
      quantity,
      minimumQuantity,
      unit: form.unit.trim() || 'kom',
      status: form.status,
      note: form.note.trim() || null,
    }

    try {
      setIsSubmitting(true)
      setError('')
      setSuccessMessage('')

      await reportEmployeeInventory(payload)
      setForm(initialFormState)
      setSuccessMessage('Stanje artikla je prijavljeno.')
      await loadInventory()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Stanje artikla nije moguće prijaviti.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        eyebrow="Frizerski prostor"
        title="Inventar"
        subtitle="Prijavite stanje artikala koje koristite tokom rada."
      />

      <SectionCard>
        <div className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <AppCard variant="subtle">
            <h2 className="text-2xl font-black text-stone-50">
              Prijavi stanje artikla
            </h2>
            <form onSubmit={handleSubmit} className="mt-5 grid min-w-0 gap-4">
              <label className="grid gap-2 text-sm font-semibold text-stone-300">
                Naziv artikla
                <input
                  value={form.name}
                  onChange={(event) => updateForm('name', event.target.value)}
                  className="min-h-11 w-full min-w-0 rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  placeholder="Npr. vosak za kosu"
                />
              </label>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-stone-300">
                  Trenutna količina
                  <input
                    type="number"
                    min="0"
                    value={form.quantity}
                    onChange={(event) =>
                      updateForm('quantity', event.target.value)
                    }
                    className="min-h-11 w-full min-w-0 appearance-none rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  />
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-stone-300">
                  Minimalna količina
                  <input
                    type="number"
                    min="0"
                    value={form.minimumQuantity}
                    onChange={(event) =>
                      updateForm('minimumQuantity', event.target.value)
                    }
                    className="min-h-11 w-full min-w-0 rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-stone-300">
                  Jedinica
                  <input
                    value={form.unit}
                    onChange={(event) => updateForm('unit', event.target.value)}
                    className="min-h-11 w-full min-w-0 rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  />
                </label>
                <label className="grid min-w-0 gap-2 text-sm font-semibold text-stone-300">
                  Status
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateForm('status', event.target.value)
                    }
                    className="min-h-11 w-full min-w-0 rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  >
                    <option value="OK">Dovoljno</option>
                    <option value="LOW_STOCK">Pri kraju</option>
                    <option value="OUT_OF_STOCK">Nedostaje</option>
                  </select>
                </label>
              </div>

              <label className="grid gap-2 text-sm font-semibold text-stone-300">
                Napomena
                <textarea
                  rows={3}
                  value={form.note}
                  onChange={(event) => updateForm('note', event.target.value)}
                  className="w-full min-w-0 resize-none rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none transition focus:border-amber-200/35"
                  placeholder="Kratka napomena za vlasnika."
                />
              </label>

              {error && (
                <p className="rounded-2xl border border-red-300/20 bg-red-400/10 px-4 py-3 text-sm font-semibold text-red-100">
                  {error}
                </p>
              )}

              {successMessage && (
                <p className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 px-4 py-3 text-sm font-semibold text-emerald-100">
                  {successMessage}
                </p>
              )}

              <AppButton type="submit" disabled={isSubmitting} variant="secondary">
                {isSubmitting ? 'Spremanje...' : 'Prijavi stanje'}
              </AppButton>
            </form>
          </AppCard>

          <div className="grid gap-4">
            {isLoading ? (
              <p className="text-sm text-stone-300">Učitavanje inventara...</p>
            ) : items.length ? (
              items.map((item) => (
                <AppCard key={item.itemId} variant="subtle">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-black text-stone-50">
                        {item.name}
                      </h3>
                      <p className="mt-2 text-sm text-stone-400">
                        Količina: {item.quantity} {item.unit} / min.{' '}
                        {item.minimumQuantity} {item.unit}
                      </p>
                      {item.reportNote && (
                        <p className="mt-2 text-sm text-stone-500">
                          Napomena: {item.reportNote}
                        </p>
                      )}
                      <p className="mt-2 text-xs text-stone-500">
                        Zadnja izmjena: {formatDateTime(item.lastUpdated)}
                      </p>
                    </div>
                    <StatusBadge
                      label={translateInventoryStatus(item.status)}
                      tone={getInventoryTone(item.status)}
                    />
                  </div>
                </AppCard>
              ))
            ) : (
              <EmptyState
                title="Nema prijavljenih artikala."
                description="Kada prijavite stanje artikla, bit će prikazano ovdje."
              />
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  )
}

export default EmployeeInventoryPage
