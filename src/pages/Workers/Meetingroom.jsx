import { useEffect, useState } from 'react'
import {
  ArrowDown,
  Calendar,
  Check,
  CircleCheck,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  Link2,
  MessageSquare,
  MonitorSmartphone,
  Pencil,
  RotateCcw,
  Save,
  UserRound,
  Video,
  X,
} from 'lucide-react'
import {
  formatMeetingDate,
  formatMeetingTime,
  loadMeetingDetails,
  loadPublishedMeetingDetails,
  MEETING_STATUSES,
  MEETING_STORAGE_KEY,
  MEETING_TIMEZONES,
  PUBLISHED_MEETING_STORAGE_KEY,
  publishMeetingDetails,
  resetMeetingDetails,
  saveMeetingDetails,
} from '../../utils/meetingStorage.js'

const STATUS_STYLES = {
  Scheduled: {
    pill: 'border-blue/20 bg-blue/8 text-blue',
    dot: 'bg-blue',
  },
  'Starting Soon': {
    pill: 'border-amber-300 bg-amber-50 text-amber-800',
    dot: 'bg-amber-500',
  },
  'Live Now': {
    pill: 'border-emerald-300 bg-emerald-50 text-emerald-700',
    dot: 'bg-emerald-500 animate-pulse',
  },
  Completed: {
    pill: 'border-slate-200 bg-slate-100 text-slate-600',
    dot: 'bg-slate-400',
  },
  Cancelled: {
    pill: 'border-rose-200 bg-rose-50 text-rose-700',
    dot: 'bg-rose-500',
  },
}

const inputBaseClass = 'h-11 w-full rounded-lg border border-line bg-field px-3.5 text-[14px] text-ink outline-hidden transition-[border-color,box-shadow,background] duration-[160ms] placeholder:text-[#98a4b6] focus:border-[#8ab0ff] focus:bg-white focus:shadow-[0_0_0_3px_rgb(18_96_245_/_10%)]'

function formatUpdatedAt(isoString) {
  if (!isoString) return ''
  const parsed = new Date(isoString)
  if (Number.isNaN(parsed.getTime())) return ''
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(parsed)
}

function Meetingroom({ isAdmin = false }) {
  const [initialState] = useState(() => {
    if (!isAdmin) return loadPublishedMeetingDetails()
    const savedDraft = loadMeetingDetails()
    return savedDraft.isSaved || savedDraft.error ? savedDraft : loadPublishedMeetingDetails()
  })
  const [initialPublishedState] = useState(loadPublishedMeetingDetails)
  const [meeting, setMeeting] = useState(initialState.meeting)
  const [draft, setDraft] = useState(initialState.meeting)
  const [publishedMeeting, setPublishedMeeting] = useState(initialPublishedState.meeting)
  const [hasPublishedMeeting, setHasPublishedMeeting] = useState(initialPublishedState.isSaved)
  const [isEditing, setIsEditing] = useState(false)
  const [feedback, setFeedback] = useState(initialState.error ? { type: 'error', message: initialState.error } : null)
  const [copied, setCopied] = useState(false)
  const isDraftPublished = hasPublishedMeeting && JSON.stringify(meeting) === JSON.stringify(publishedMeeting)

  useEffect(() => {
    function handleStorage(event) {
      if (event.key === PUBLISHED_MEETING_STORAGE_KEY || event.key === null) {
        const published = loadPublishedMeetingDetails()
        setPublishedMeeting(published.meeting)
        setHasPublishedMeeting(published.isSaved)
        if (!isAdmin) {
          setMeeting(published.meeting)
          setDraft(published.meeting)
        }
      }

      if (isAdmin && (event.key === MEETING_STORAGE_KEY || event.key === null)) {
        const next = loadMeetingDetails()
        if (!isEditing) {
          setMeeting(next.meeting)
          setDraft(next.meeting)
        }
      }
    }

    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [isAdmin, isEditing])

  useEffect(() => {
    if (!copied) return undefined
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  function startEditing() {
    setDraft({ ...meeting })
    setFeedback(null)
    setIsEditing(true)
  }

  function cancelEditing() {
    setDraft({ ...meeting })
    setFeedback(null)
    setIsEditing(false)
  }

  function updateField(event) {
    const { name, value } = event.target
    setDraft((current) => ({ ...current, [name]: value }))
    setFeedback(null)
  }

  function handleSave(event) {
    event.preventDefault()
    const result = saveMeetingDetails(draft)
    if (!result.isSaved || !result.meeting) {
      setFeedback({ type: 'error', message: result.error })
      return
    }

    setMeeting(result.meeting)
    setDraft(result.meeting)
    setIsEditing(false)
    setFeedback({ type: 'success', message: 'Draft saved. Publish it when you are ready for workers to see the update.' })
  }

  function handlePublish() {
    const result = publishMeetingDetails()
    if (!result.isPublished || !result.meeting) {
      setFeedback({ type: 'error', message: result.error })
      return
    }

    setMeeting(result.meeting)
    setDraft(result.meeting)
    setPublishedMeeting(result.meeting)
    setHasPublishedMeeting(true)
    setFeedback({ type: 'success', message: 'Meeting details published to the worker view.' })
  }

  function handleReset() {
    const result = resetMeetingDetails()
    setMeeting(result.meeting)
    setDraft(result.meeting)
    setIsEditing(false)
    setFeedback(
      result.isSaved
        ? { type: 'success', message: 'Meeting details reset to default values.' }
        : { type: 'error', message: result.error },
    )
  }

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(meeting.joinUrl)
      setCopied(true)
    } catch {
      setFeedback({ type: 'error', message: 'Could not copy the meeting link automatically. Please copy it from the link below.' })
    }
  }

  const activeStatus = STATUS_STYLES[meeting.status] || STATUS_STYLES.Scheduled
  const formattedDate = formatMeetingDate(meeting.date)
  const formattedTime = formatMeetingTime(meeting.time, meeting.timezone)
  const updatedLabel = formatUpdatedAt(meeting.updatedAt)

  return (
    <main
      className="relative mx-auto mt-[-10px] mb-[20px] flex min-h-[max(420px,calc(100svh-150px))] w-[min(90%,1280px)] flex-1 flex-col pb-[24px] text-ink max700:min-h-[max(440px,calc(100svh-150px))] max560:mt-0 max560:min-h-0 max560:w-[89%] max560:pb-[48px]"
      aria-labelledby="meeting-room-title"
    >
      {/* Top Header */}
      <header className="flex flex-col items-center gap-3 text-center">
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="grid size-[46px] shrink-0 place-items-center rounded-full bg-blue text-white shadow-[0_6px_18px_rgb(18_96_245_/_22%)] ring-4 ring-blue/10" aria-hidden="true">
            <Video size={24} fill="currentColor" />
          </span>
          <h1 id="meeting-room-title" className="m-0 font-display text-[clamp(30px,4vw,40px)] font-extrabold leading-[1.12] tracking-[-.05em] text-[#203247] max560:text-[clamp(26px,6vw,32px)]">
            Meeting <span className="text-blue">Information</span>
          </h1>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {(!isAdmin && !hasPublishedMeeting) ? (
            <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-[12px] font-bold text-slate-600">
              No published meeting
            </span>
          ) : (
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[12px] font-bold tracking-[.01em] ${activeStatus.pill}`}>
              <span className={`size-2 rounded-full ${activeStatus.dot}`} aria-hidden="true" />
              {meeting.status}
            </span>
          )}
          {isAdmin && (
            <span className="inline-flex items-center rounded-full border border-line bg-white px-3 py-1 text-[12px] font-semibold text-[#44536a]">
              Admin Control
            </span>
          )}
        </div>
      </header>

      {/* Admin Controls Strip */}
      {isAdmin && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue/15 bg-gradient-to-r from-[#f3f7ff] via-white to-[#f3f7ff] px-5 py-3.5 shadow-[0_4px_16px_rgb(18_96_245_/_5%)]">
          <div className="min-w-0">
            <p className="m-0 text-[13px] font-bold text-[#182940]">
              {isEditing ? 'Editing meeting announcement' : 'Manage meeting announcement & schedule'}
            </p>
            <p className="m-0 mt-0.5 text-[12px] text-[#607089]">
              {isDraftPublished
                ? 'Your latest meeting details are published to the worker view.'
                : 'Draft changes stay in admin until you publish them to the worker view.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!isEditing ? (
              <>
                <button
                  type="button"
                  onClick={handlePublish}
                  disabled={isDraftPublished}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-blue px-4 text-[13px] font-bold text-white shadow-[0_3px_10px_rgb(18_96_245_/_22%)] transition-[background,transform] duration-[160ms] hover:-translate-y-px hover:bg-blue-dark disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:hover:translate-y-0"
                >
                  <CircleCheck size={15} aria-hidden="true" />
                  <span>{hasPublishedMeeting ? 'Publish Update' : 'Publish to Workers'}</span>
                </button>
                <a
                  href="#meeting-room"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold text-[#2b3f57] transition-colors hover:border-blue/40 hover:text-blue"
                >
                  <Eye size={15} aria-hidden="true" />
                  <span>Worker View</span>
                </a>
                <button
                  type="button"
                  onClick={startEditing}
                  className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-blue px-4 text-[13px] font-bold text-white shadow-[0_3px_10px_rgb(18_96_245_/_22%)] transition-[background,transform] duration-[160ms] hover:-translate-y-px hover:bg-blue-dark"
                >
                  <Pencil size={14} aria-hidden="true" />
                  <span>Edit Meeting</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-line bg-white px-3.5 text-[13px] font-semibold text-[#44536a] transition-colors hover:border-rose-200 hover:text-rose-600"
              >
                <X size={15} aria-hidden="true" />
                <span>Cancel</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`mt-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-[13px] font-medium ${
            feedback.type === 'error'
              ? 'border-rose-200 bg-rose-50 text-rose-700'
              : 'border-emerald-200 bg-emerald-50 text-emerald-800'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
          aria-live="polite"
        >
          <span className="flex items-center gap-2">
            {feedback.type === 'success' && <CircleCheck className="shrink-0 text-success" size={17} aria-hidden="true" />}
            <span>{feedback.message}</span>
          </span>
          <button
            type="button"
            className="grid size-6 shrink-0 cursor-pointer place-items-center rounded border-0 bg-transparent text-current opacity-70 transition-opacity hover:opacity-100"
            aria-label="Dismiss message"
            onClick={() => setFeedback(null)}
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      )}

      {!isAdmin && !hasPublishedMeeting ? (
        <section className="mt-8 rounded-2xl border border-line bg-white px-6 py-10 text-center shadow-[0_6px_24px_rgb(24_41_64_/_5%)]" aria-label="No meeting published">
          <h2 className="m-0 font-display text-[20px] font-bold text-[#182940]">No meeting details yet</h2>
          <p className="mb-0 mt-2 text-[14px] leading-[1.6] text-[#607089]">
            The next meeting announcement will appear here after it has been published.
          </p>
        </section>
      ) : isAdmin && isEditing ? (
        <form
          onSubmit={handleSave}
          className="mt-5 rounded-2xl border border-line bg-white p-6 shadow-[0_10px_30px_rgb(24_41_64_/_6%)] max560:p-4"
          aria-label="Edit meeting details"
        >
          <div className="grid grid-cols-3 gap-4 max700:grid-cols-1">
            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-announced-by">
                Announced By
              </label>
              <input
                id="meeting-announced-by"
                name="announcedBy"
                type="text"
                className={inputBaseClass}
                value={draft.announcedBy}
                onChange={updateField}
                placeholder="Abimbola James"
                maxLength={80}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-role">
                Role / Title
              </label>
              <input
                id="meeting-role"
                name="role"
                type="text"
                className={inputBaseClass}
                value={draft.role}
                onChange={updateField}
                placeholder="Supervisor"
                maxLength={60}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-status">
                Status
              </label>
              <select
                id="meeting-status"
                name="status"
                className={inputBaseClass}
                value={draft.status}
                onChange={updateField}
              >
                {MEETING_STATUSES.map((statusOption) => (
                  <option key={statusOption} value={statusOption}>{statusOption}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label className="text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-message">
                Announcement Message
              </label>
              <span className="text-[11px] text-[#7a8a9e]">{draft.message.length}/600</span>
            </div>
            <textarea
              id="meeting-message"
              name="message"
              rows={4}
              maxLength={600}
              className="w-full resize-y rounded-lg border border-line bg-field px-3.5 py-3 text-[14px] leading-[1.55] text-ink outline-hidden transition-[border-color,box-shadow,background] duration-[160ms] placeholder:text-[#98a4b6] focus:border-[#8ab0ff] focus:bg-white focus:shadow-[0_0_0_3px_rgb(18_96_245_/_10%)]"
              value={draft.message}
              onChange={updateField}
              placeholder="Write the meeting update for workers..."
              required
            />
          </div>

          <div className="mt-4 grid grid-cols-[1fr_1fr_130px] gap-4 max700:grid-cols-2 max560:grid-cols-1">
            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-date">
                Date
              </label>
              <input
                id="meeting-date"
                name="date"
                type="date"
                className={inputBaseClass}
                value={draft.date}
                onChange={updateField}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-time">
                Time
              </label>
              <input
                id="meeting-time"
                name="time"
                type="time"
                className={inputBaseClass}
                value={draft.time}
                onChange={updateField}
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-timezone">
                Timezone
              </label>
              <select
                id="meeting-timezone"
                name="timezone"
                className={inputBaseClass}
                value={draft.timezone}
                onChange={updateField}
              >
                {MEETING_TIMEZONES.map((zone) => (
                  <option key={zone} value={zone}>{zone}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.03em] text-[#44536a]" htmlFor="meeting-join-url">
              Join Link
            </label>
            <input
              id="meeting-join-url"
              name="joinUrl"
              type="url"
              className={inputBaseClass}
              value={draft.joinUrl}
              onChange={updateField}
              placeholder="https://meet.google.com/abc-123-def"
              required
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-transparent bg-transparent px-3 text-[13px] font-semibold text-[#607089] transition-colors hover:bg-field hover:text-ink"
            >
              <RotateCcw size={15} aria-hidden="true" />
              <span>Reset to Default</span>
            </button>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={cancelEditing}
                className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-line bg-white px-5 text-[14px] font-semibold text-[#44536a] transition-colors hover:bg-field"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg border-0 bg-blue px-6 text-[14px] font-bold text-white shadow-[0_4px_14px_rgb(18_96_245_/_22%)] transition-[background,transform] duration-[160ms] hover:-translate-y-px hover:bg-blue-dark"
              >
                <Save size={16} aria-hidden="true" />
                <span>Save Draft</span>
              </button>
            </div>
          </div>
        </form>
      ) : (
        <>
          {/* Announcer Banner */}
          <div className="mt-5 flex items-center justify-between gap-6 rounded-2xl border border-line bg-white px-6 py-4 shadow-[0_6px_24px_rgb(24_41_64_/_5%)] max560:px-4 max560:py-3.5">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="grid size-[50px] shrink-0 place-items-center rounded-full bg-blue text-white shadow-[0_4px_12px_rgb(18_96_245_/_22%)] ring-4 ring-blue/10" aria-hidden="true">
                <UserRound size={24} fill="white" />
              </span>
              <span className="grid min-w-0 text-[13px] leading-[1.25] text-[#526782]">
                <span className="text-[11px] font-bold uppercase tracking-[.06em] text-blue">Announced by</span>
                <strong className="truncate font-display text-[17px] font-extrabold text-[#182940]">{meeting.announcedBy}</strong>
                <small className="text-[13px] font-medium text-[#526782]">
                  {meeting.role}
                  {updatedLabel ? ` • Updated ${updatedLabel}` : ''}
                </small>
              </span>
            </div>
            <span className="grid size-14 shrink-0 place-items-center rounded-xl bg-field text-blue ring-1 ring-blue/10 max560:size-12" aria-hidden="true">
              <MonitorSmartphone size={32} strokeWidth={1.9} />
            </span>
          </div>

          {/* Announcement Message Callout */}
          <section className="mt-5 rounded-2xl border border-line border-l-4 border-l-blue bg-field px-6 py-5 shadow-[0_4px_16px_rgb(18_96_245_/_4%)] max560:px-5 max560:py-4" aria-label="Meeting announcement">
            <p className="m-0 mb-1.5 text-[11px] font-bold uppercase tracking-[.06em] text-blue">Announcement</p>
            <p className="m-0 whitespace-pre-line text-[15px] leading-[1.65] text-[#4b5b73] max560:text-[14px]">
              {meeting.message}
            </p>
          </section>

          {/* Schedule & Join Details */}
          <section className="mt-7 max560:mt-6" aria-labelledby="meeting-room-information-title">
            <h2 id="meeting-room-information-title" className="mt-0 mb-3.5 font-display text-[13px] font-extrabold uppercase leading-[1.2] tracking-[.05em] text-blue">
              Meeting Details
            </h2>
            <dl className="m-0 grid grid-cols-[minmax(0,0.85fr)_minmax(0,0.85fr)_minmax(0,1.3fr)] gap-4 max700:grid-cols-2 max560:grid-cols-1">
              <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_16px_rgb(24_41_64_/_4%)]">
                <div className="mb-3 grid size-9 place-items-center rounded-lg bg-blue/10 text-blue" aria-hidden="true">
                  <Calendar size={18} strokeWidth={2.2} />
                </div>
                <dt className="mb-1 text-[11px] font-bold uppercase tracking-[.05em] text-[#607089]">Date</dt>
                <dd className="m-0 font-display text-[16px] font-bold text-[#182940]">
                  <time dateTime={meeting.date}>{formattedDate}</time>
                </dd>
              </div>

              <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_16px_rgb(24_41_64_/_4%)]">
                <div className="mb-3 grid size-9 place-items-center rounded-lg bg-blue/10 text-blue" aria-hidden="true">
                  <Clock size={18} strokeWidth={2.2} />
                </div>
                <dt className="mb-1 text-[11px] font-bold uppercase tracking-[.05em] text-[#607089]">Time</dt>
                <dd className="m-0 font-display text-[16px] font-bold text-[#182940]">
                  <time dateTime={`${meeting.date}T${meeting.time}`}>{formattedTime}</time>
                </dd>
              </div>

              <div className="rounded-2xl border border-line bg-white p-5 shadow-[0_4px_16px_rgb(24_41_64_/_4%)] max700:col-span-2 max560:col-span-1">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="grid size-9 place-items-center rounded-lg bg-blue/10 text-blue" aria-hidden="true">
                    <Link2 size={18} strokeWidth={2.2} />
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12px] font-semibold transition-colors ${
                      copied
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                        : 'border-line bg-field text-[#44536a] hover:border-blue/35 hover:text-blue'
                    }`}
                    aria-label={copied ? 'Meeting link copied' : 'Copy meeting link'}
                  >
                    {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <dt className="mb-1 text-[11px] font-bold uppercase tracking-[.05em] text-[#607089]">Join Link</dt>
                <dd className="m-0 break-all text-[14px] font-semibold leading-[1.45]">
                  <a
                    className="text-blue hover:underline"
                    href={meeting.joinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Join meeting link, opens in a new tab"
                  >
                    {meeting.joinUrl}
                  </a>
                </dd>
              </div>
            </dl>
          </section>
        </>
      )}

      {/* Bottom Action Bar */}
      <footer className="mt-auto flex flex-wrap items-center justify-end gap-3 pt-7 max560:mt-6 max560:flex-col-reverse max560:items-stretch">
        {(isAdmin || hasPublishedMeeting) && (
          <a
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-line bg-white px-5 text-[14px] font-bold text-[#182940] shadow-[0_2px_8px_rgb(24_41_64_/_4%)] transition-[border-color,color,transform] duration-[160ms] hover:-translate-y-px hover:border-blue/40 hover:text-blue"
            href={meeting.joinUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <ExternalLink size={16} aria-hidden="true" />
            <span>Join Meeting</span>
          </a>
        )}
        <a
          className="inline-flex min-h-12 min-w-[146px] items-center justify-center gap-2 rounded-xl bg-blue px-6 text-[14px] font-bold text-white shadow-[0_4px_14px_rgb(18_96_245_/_22%)] transition-[background,transform] duration-[160ms] hover:-translate-y-px hover:bg-blue-dark"
          href="#meeting-chat"
        >
          <MessageSquare size={16} aria-hidden="true" />
          <span>Chat Room</span>
        </a>
      </footer>

      <button
        className="absolute right-[-52px] bottom-[10px] grid size-10 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-[#414448] transition-transform duration-[180ms] hover:translate-y-0.5 max700:right-[-7px] max560:right-[-3px] max560:bottom-2"
        type="button"
        aria-label="Scroll to the bottom of the meeting information"
        onClick={() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })}
      >
        <ArrowDown size={28} fill="currentColor" strokeWidth={2.5} aria-hidden="true" />
      </button>
    </main>
  )
}

export default Meetingroom
