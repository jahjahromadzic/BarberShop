import { useEffect, useState } from 'react'
import {
  createReview,
  getMyReviews,
  getPendingReviews,
  type PendingReviewDto,
  type ReviewDto,
} from '../../api/reviewsApi'
import EmptyState from '../../components/common/EmptyState'
import PageHeader from '../../components/common/PageHeader'
import SectionCard from '../../components/common/SectionCard'
import StatusBadge from '../../components/common/StatusBadge'
import { buttonStyles } from '../../components/common/buttonStyles'

function Stars({ rating }: { rating: number }) {
  return (
    <span className="text-sm tracking-[0.18em] text-amber-100">
      {'★'.repeat(rating)}
      <span className="text-stone-600">{'★'.repeat(5 - rating)}</span>
    </span>
  )
}

function formatDate(value: string) {
  const date = new Date(value)

  if (Number.isNaN(date.getTime())) {
    return value
  }

  return date.toLocaleDateString('bs-BA')
}

function ReviewsPage() {
  const [reviews, setReviews] = useState<ReviewDto[]>([])
  const [pendingReviews, setPendingReviews] = useState<PendingReviewDto[]>([])
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    number | null
  >(null)
  const [selectedRating, setSelectedRating] = useState(5)
  const [comment, setComment] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const selectedPendingReview = pendingReviews.find(
    (review) => review.appointmentId === selectedAppointmentId,
  )

  const loadReviews = async () => {
    setIsLoading(true)
    setError('')

    try {
      const [reviewsResponse, pendingResponse] = await Promise.all([
        getMyReviews(),
        getPendingReviews(),
      ])

      setReviews(reviewsResponse.items)
      setPendingReviews(pendingResponse)
      setSelectedAppointmentId((currentId) => {
        if (currentId && pendingResponse.some((item) => item.appointmentId === currentId)) {
          return currentId
        }

        return pendingResponse[0]?.appointmentId ?? null
      })
    } catch (requestError) {
      setReviews([])
      setPendingReviews([])
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Recenzije trenutno nisu dostupne.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadReviews()
  }, [])

  const handleSubmitReview = async () => {
    if (!selectedAppointmentId) {
      return
    }

    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      await createReview({
        appointmentId: selectedAppointmentId,
        rating: selectedRating,
        comment: comment.trim() || null,
      })
      setComment('')
      setSelectedRating(5)
      setSuccess('Recenzija je uspješno poslana.')
      await loadReviews()
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'Recenziju nije moguće poslati.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Recenzije"
        subtitle="Pregledajte svoje recenzije i iskustva nakon termina."
      />

      {error && (
        <div className="rounded-2xl border border-red-300/20 bg-red-400/10 p-4 text-sm font-semibold text-red-100">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/10 p-4 text-sm font-semibold text-emerald-100">
          {success}
        </div>
      )}

      <SectionCard>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
              Moje recenzije
            </p>
            <h2 className="mt-3 text-2xl font-black text-stone-50">
              Objavljena iskustva
            </h2>
          </div>
          <StatusBadge label={`${reviews.length} objavljeno`} tone="neutral" />
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="rounded-2xl border border-amber-200/10 bg-white/[0.035] p-5 text-sm text-stone-300">
              Učitavanje recenzija...
            </div>
          ) : reviews.length > 0 ? (
            <div className="grid gap-4 lg:grid-cols-2">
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
                        {review.employeeName} ·{' '}
                        {formatDate(review.appointmentStartTime)}
                      </p>
                    </div>
                    <StatusBadge label="Objavljeno" tone="success" />
                  </div>
                  <div className="mt-4">
                    <Stars rating={review.rating} />
                  </div>
                  {review.comment && (
                    <p className="mt-4 text-sm leading-7 text-stone-300">
                      {review.comment}
                    </p>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <EmptyState
              title="Još nemate objavljenih recenzija."
              description="Nakon završene posjete možete ostaviti recenziju ako postoji termin koji čeka ocjenu."
            />
          )}
        </div>
      </SectionCard>

      <section className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)]">
        <SectionCard>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
            Čeka recenziju
          </p>
          {isLoading ? (
            <p className="mt-4 text-sm text-stone-400">Učitavanje...</p>
          ) : pendingReviews.length > 0 ? (
            <div className="mt-5 grid gap-3">
              {pendingReviews.map((review) => (
                <button
                  key={review.appointmentId}
                  type="button"
                  onClick={() => setSelectedAppointmentId(review.appointmentId)}
                  className={`min-h-11 w-full rounded-2xl border p-4 text-left transition ${
                    selectedAppointmentId === review.appointmentId
                      ? 'border-amber-200/40 bg-amber-100/10'
                      : 'border-amber-200/10 bg-black/25 hover:border-amber-200/25'
                  }`}
                >
                  <h3 className="font-bold text-stone-50">
                    {review.serviceName}
                  </h3>
                  <p className="mt-2 text-sm text-stone-400">
                    {review.employeeName} · {formatDate(review.appointmentDate)}
                  </p>
                </button>
              ))}
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-stone-400">
              Trenutno nema termina koji čekaju recenziju.
            </p>
          )}
        </SectionCard>

        <SectionCard>
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
            Nova recenzija
          </p>
          <h2 className="mt-3 text-2xl font-black text-stone-50">
            Podijelite svoje iskustvo
          </h2>

          {selectedPendingReview ? (
            <>
              <p className="mt-3 text-sm leading-6 text-stone-400">
                Recenzija za: {selectedPendingReview.serviceName} ·{' '}
                {selectedPendingReview.employeeName}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <button
                    key={rating}
                    type="button"
                    onClick={() => setSelectedRating(rating)}
                    className={`min-h-11 rounded-2xl border px-4 py-2 text-sm font-semibold transition ${
                      selectedRating === rating
                        ? 'border-amber-200/45 bg-amber-100/10 text-amber-100'
                        : 'border-amber-200/10 bg-black/25 text-stone-300 hover:border-amber-200/25'
                    }`}
                  >
                    {rating} ★
                  </button>
                ))}
              </div>

              <label className="mt-5 grid gap-2 text-sm text-stone-300">
                Komentar
                <textarea
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                  placeholder="Podijelite svoje iskustvo..."
                  rows={5}
                  className="w-full min-w-0 resize-none rounded-2xl border border-amber-200/10 bg-black/25 px-4 py-3 text-stone-100 outline-none placeholder:text-stone-500 focus:border-amber-200/35"
                />
              </label>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitReview}
                className={`mt-5 ${buttonStyles.primary}`}
              >
                {isSubmitting ? 'Slanje...' : 'Pošalji recenziju'}
              </button>
            </>
          ) : (
            <EmptyState
              title="Nema termina za recenziju."
              description="Forma će biti dostupna nakon završenog termina koji još nije ocijenjen."
            />
          )}
        </SectionCard>
      </section>
    </div>
  )
}

export default ReviewsPage
