import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import {
  deleteNotification,
  deleteReadNotifications,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  type NotificationDto,
} from '../../api/notificationsApi'
import type { AppUser } from '../../types/auth'
import type { PageMetadata } from '../../types/navigation'
import { buttonStyles } from '../common/buttonStyles'

interface TopbarProps {
  isSidebarOpen: boolean
  metadata: PageMetadata
  onMenuClick: () => void
  onLogout: () => void
  user: AppUser | null
}

function getInitials(user: AppUser | null) {
  if (!user) {
    return 'CC'
  }

  return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase()
}

function getNotificationTitle(type: string) {
  const titles: Record<string, string> = {
    APPOINTMENT_BOOKED: 'Novi zahtjev za termin',
    APPOINTMENT_CONFIRMED: 'Termin je potvrđen',
    APPOINTMENT_CANCELLED: 'Termin je odbijen',
    APPOINTMENT_COMPLETED: 'Termin je završen',
    APPOINTMENT_NO_SHOW: 'Termin nije realizovan',
    TIME_OFF_REQUESTED: 'Novi zahtjev za odsustvo',
    TIME_OFF_APPROVED: 'Odsustvo je odobreno',
    TIME_OFF_REJECTED: 'Odsustvo je odbijeno',
  }

  return titles[type] ?? 'Notifikacija'
}

function formatNotificationTime(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  return date.toLocaleString('bs-BA', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
}

function Topbar({
  isSidebarOpen,
  metadata,
  onMenuClick,
  user,
  onLogout,
}: TopbarProps) {
  const navigate = useNavigate()
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationDto[]>([])
  const [notificationsError, setNotificationsError] = useState('')
  const [dropdownPosition, setDropdownPosition] = useState({
    top: 72,
    right: 16,
    width: 400,
  })
  const bellButtonRef = useRef<HTMLButtonElement | null>(null)
  const notificationRootRef = useRef<HTMLDivElement | null>(null)
  const dropdownPanelRef = useRef<HTMLDivElement | null>(null)

  const unreadCount = useMemo(
    () =>
      notifications.filter(
        (notification) => notification.status.toUpperCase() === 'UNREAD',
      ).length,
    [notifications],
  )

  const readCount = useMemo(
    () =>
      notifications.filter(
        (notification) => notification.status.toUpperCase() === 'READ',
      ).length,
    [notifications],
  )

  async function loadNotifications() {
    if (!user) {
      setNotifications([])
      return
    }

    try {
      setNotificationsError('')
      const response = await getNotifications()
      setNotifications(response.items)
    } catch (error) {
      setNotifications([])
      setNotificationsError(
        error instanceof Error
          ? error.message
          : 'Notifikacije trenutno nisu dostupne.',
      )
    }
  }

  useEffect(() => {
    void loadNotifications()
  }, [user?.id])

  useEffect(() => {
    function handleOutsideClick(event: globalThis.MouseEvent) {
      const target = event.target as Node
      if (
        notificationRootRef.current &&
        !notificationRootRef.current.contains(target) &&
        dropdownPanelRef.current &&
        !dropdownPanelRef.current.contains(target)
      ) {
        setIsNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => document.removeEventListener('mousedown', handleOutsideClick)
  }, [])

  useEffect(() => {
    if (!isNotificationsOpen) return

    function updateDropdownPosition() {
      const buttonRect = bellButtonRef.current?.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const panelWidth = Math.min(400, viewportWidth - 32)

      if (!buttonRect) {
        setDropdownPosition({
          top: 72,
          right: 16,
          width: panelWidth,
        })
        return
      }

      const preferredRight = viewportWidth - buttonRect.right
      const maxRight = Math.max(16, viewportWidth - panelWidth - 16)

      setDropdownPosition({
        top: buttonRect.bottom + 8,
        right: Math.min(Math.max(preferredRight, 16), maxRight),
        width: panelWidth,
      })
    }

    updateDropdownPosition()
    window.addEventListener('resize', updateDropdownPosition)
    window.addEventListener('scroll', updateDropdownPosition, true)

    return () => {
      window.removeEventListener('resize', updateDropdownPosition)
      window.removeEventListener('scroll', updateDropdownPosition, true)
    }
  }, [isNotificationsOpen])

  async function handleNotificationClick(notification: NotificationDto) {
    if (notification.status.toUpperCase() !== 'UNREAD') {
      navigateToNotification(notification)
      setIsNotificationsOpen(false)
      return
    }

    await markNotificationAsRead(notification.id)
    await loadNotifications()
    navigateToNotification(notification)
    setIsNotificationsOpen(false)
  }

  async function handleMarkAllAsRead() {
    await markAllNotificationsAsRead()
    await loadNotifications()
  }

  async function handleDeleteNotification(
    event: MouseEvent<HTMLButtonElement>,
    notificationId: number,
  ) {
    event.stopPropagation()
    await deleteNotification(notificationId)
    await loadNotifications()
  }

  async function handleDeleteReadNotifications() {
    await deleteReadNotifications()
    await loadNotifications()
  }

  function navigateToNotification(notification: NotificationDto) {
    const roles = user?.roles ?? []

    if (notification.timeOffId) {
      if (roles.includes('OWNER')) navigate('/app/owner/time-off')
      else if (roles.includes('EMPLOYEE')) navigate('/app/employee/time-off')
      return
    }

    if (notification.appointmentId) {
      if (roles.includes('EMPLOYEE')) navigate('/app/employee/appointments')
      else if (roles.includes('OWNER')) navigate('/app/owner/appointments')
      else navigate('/app/my-appointments')
    }
  }

  return (
    <header className="border-b border-amber-200/10 px-4 py-3.5 backdrop-blur-xl sm:px-6 md:px-8 lg:px-10">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            className="relative mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-amber-200/20 bg-black/30 text-amber-100 transition hover:border-amber-200/40 hover:bg-amber-100/10 lg:hidden"
            aria-label="Otvori navigaciju"
            aria-expanded={isSidebarOpen}
          >
            <span
              className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
                isSidebarOpen ? 'translate-y-0 rotate-45' : '-translate-y-1.5'
              }`}
            />
            <span
              className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
                isSidebarOpen ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <span
              className={`absolute h-0.5 w-5 rounded-full bg-current transition duration-300 ${
                isSidebarOpen ? 'translate-y-0 -rotate-45' : 'translate-y-1.5'
              }`}
            />
          </button>
          <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/70">
            Classic Cuts
          </p>
          <h1 className="mt-2 break-words text-xl font-semibold text-stone-50 sm:text-2xl">
            {metadata.title}
          </h1>
          <p className="mt-1 max-w-3xl text-sm leading-6 text-stone-400">
            {metadata.subtitle}
          </p>
          </div>
        </div>

        <div className="flex min-w-0 flex-wrap items-center gap-2.5">
          <div ref={notificationRootRef} className="relative">
            <button
              ref={bellButtonRef}
              type="button"
              onClick={() => setIsNotificationsOpen((isOpen) => !isOpen)}
              className="relative grid h-11 w-11 place-items-center rounded-2xl border border-amber-200/15 bg-black/25 text-amber-100 transition hover:border-amber-200/30 hover:bg-amber-100/10"
              aria-label="Obavijesti"
              title="Obavijesti"
            >
              <svg
                aria-hidden="true"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2c0 .5-.2 1-.6 1.4L4 17h5m6 0a3 3 0 0 1-6 0m6 0H9"
                />
              </svg>
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full border border-amber-100/30 bg-[#d6b56c] px-1 text-[10px] font-black text-emerald-950">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {isNotificationsOpen &&
              createPortal(
                <div
                  ref={dropdownPanelRef}
                  className="fixed z-[99999] max-h-[min(400px,calc(100vh-5rem))] overflow-hidden rounded-2xl border border-amber-200/15 bg-[#071411]/98 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.62)] backdrop-blur-xl"
                  style={{
                    top: dropdownPosition.top,
                    right: dropdownPosition.right,
                    width: dropdownPosition.width,
                  }}
                >
                  <div className="flex items-start justify-between gap-3 border-b border-amber-200/10 pb-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-200/65">
                        Obavijesti
                      </p>
                      <p className="mt-1 text-sm text-stone-400">
                        {unreadCount} nepročitanih
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-wrap justify-end gap-2">
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0}
                        className="rounded-2xl border border-amber-200/15 bg-black/25 px-3 py-2 text-xs font-semibold text-amber-100 transition hover:border-amber-200/30 hover:bg-amber-100/10 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Označi sve
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteReadNotifications}
                        disabled={readCount === 0}
                        className="rounded-2xl border border-red-200/15 bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-100 transition hover:border-red-200/30 hover:bg-red-400/15 disabled:cursor-not-allowed disabled:opacity-45"
                      >
                        Obriši pročitane
                      </button>
                    </div>
                  </div>

                  <div className="app-scrollbar mt-3 grid max-h-[300px] gap-2 overflow-y-auto pr-1">
                    {notificationsError && (
                      <p className="rounded-2xl border border-red-300/20 bg-red-400/10 p-3 text-sm text-red-100">
                        {notificationsError}
                      </p>
                    )}

                    {!notificationsError && notifications.length === 0 && (
                      <p className="rounded-2xl border border-amber-200/10 bg-black/25 p-4 text-sm text-stone-300">
                        Nemate novih obavijesti.
                      </p>
                    )}

                    {notifications.map((notification) => {
                      const isUnread =
                        notification.status.toUpperCase() === 'UNREAD'

                      return (
                        <div
                          key={notification.id}
                          role="button"
                          tabIndex={0}
                          onClick={() => handleNotificationClick(notification)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' || event.key === ' ') {
                              event.preventDefault()
                              void handleNotificationClick(notification)
                            }
                          }}
                          className={`relative rounded-2xl border p-3 pl-4 text-left transition ${
                            isUnread
                              ? 'border-amber-200/25 bg-amber-100/10 shadow-[inset_3px_0_0_rgba(214,181,108,0.95)]'
                              : 'border-amber-200/10 bg-black/20 opacity-80'
                          } cursor-pointer hover:border-amber-200/35 hover:bg-amber-100/10`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <p className="min-w-0 text-sm font-bold leading-5 text-stone-50">
                              {notification.title ||
                                getNotificationTitle(notification.type)}
                            </p>
                            <div className="flex shrink-0 flex-col items-end gap-1">
                              <span className="text-xs text-stone-500">
                                {formatNotificationTime(notification.sentAt)}
                              </span>
                              <span className="text-xs font-semibold text-amber-100/65">
                                {isUnread ? 'Nepročitano' : 'Pročitano'}
                              </span>
                            </div>
                          </div>
                          <p className="mt-2 text-sm leading-5 text-stone-300">
                            {notification.message ||
                              'Detalji notifikacije nisu dostupni.'}
                          </p>
                          <div className="mt-3 flex justify-end">
                            <button
                              type="button"
                              onClick={(event) =>
                                handleDeleteNotification(
                                  event,
                                  notification.id,
                                )
                              }
                              className="rounded-xl border border-red-200/15 bg-red-400/10 px-2.5 py-1.5 text-xs font-semibold text-red-100 transition hover:border-red-200/30 hover:bg-red-400/15"
                            >
                              Obriši
                            </button>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>,
                document.body,
              )}
          </div>
          <div className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-emerald-300/15 bg-emerald-950/30 px-3 py-2">
            <span className="grid h-9 w-9 place-items-center rounded-full border border-amber-200/35 bg-amber-100/15 text-xs font-black text-amber-100">
              {getInitials(user)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold text-stone-50">
                {user ? `${user.firstName} ${user.lastName}` : 'Korisnik'}
              </span>
            </span>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className={buttonStyles.ghost}
          >
            Odjavi se
          </button>
        </div>
      </div>
    </header>
  )
}

export default Topbar
