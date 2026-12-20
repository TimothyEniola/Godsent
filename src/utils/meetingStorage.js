export const MEETING_STORAGE_KEY = 'godsent-meeting-details-preview'
export const PUBLISHED_MEETING_STORAGE_KEY = 'godsent-meeting-details-published'

export const MEETING_STATUSES = ['Scheduled', 'Starting Soon', 'Live Now', 'Completed', 'Cancelled']
export const MEETING_TIMEZONES = ['UTC', 'WAT', 'GMT', 'EST', 'CST', 'PST']

export const DEFAULT_MEETING_DETAILS = Object.freeze({
  announcedBy: 'Abimbola James',
  role: 'Supervisor',
  message: 'This is a quick update that, there would be a general meeting for all workers. Please make it a priority to attend, come prepared and be punctual.',
  date: '2026-11-25',
  time: '10:00',
  timezone: 'UTC',
  joinUrl: 'https://meet.google.com/abc-123-def',
  status: 'Scheduled',
  updatedAt: '',
})

export function isValidMeetingUrl(value) {
  if (typeof value !== 'string') return false
  const trimmed = value.trim()
  if (!trimmed) return false
  try {
    const parsed = new URL(trimmed)
    return parsed.protocol === 'https:' || parsed.protocol === 'http:'
  } catch {
    return false
  }
}

export function normalizeMeetingDetails(input) {
  const source = input && typeof input === 'object' ? input : {}

  const announcedBy = typeof source.announcedBy === 'string' && source.announcedBy.trim()
    ? source.announcedBy.trim().slice(0, 80)
    : DEFAULT_MEETING_DETAILS.announcedBy
  const role = typeof source.role === 'string' && source.role.trim()
    ? source.role.trim().slice(0, 60)
    : DEFAULT_MEETING_DETAILS.role
  const message = typeof source.message === 'string' && source.message.trim()
    ? source.message.trim().slice(0, 600)
    : DEFAULT_MEETING_DETAILS.message
  const date = typeof source.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(source.date.trim())
    ? source.date.trim()
    : DEFAULT_MEETING_DETAILS.date
  const time = typeof source.time === 'string' && /^\d{2}:\d{2}$/.test(source.time.trim())
    ? source.time.trim()
    : DEFAULT_MEETING_DETAILS.time
  const timezone = typeof source.timezone === 'string' && MEETING_TIMEZONES.includes(source.timezone)
    ? source.timezone
    : DEFAULT_MEETING_DETAILS.timezone
  const joinUrl = isValidMeetingUrl(source.joinUrl)
    ? source.joinUrl.trim()
    : DEFAULT_MEETING_DETAILS.joinUrl
  const status = typeof source.status === 'string' && MEETING_STATUSES.includes(source.status)
    ? source.status
    : DEFAULT_MEETING_DETAILS.status
  const updatedAt = typeof source.updatedAt === 'string' ? source.updatedAt : ''

  return {
    announcedBy,
    role,
    message,
    date,
    time,
    timezone,
    joinUrl,
    status,
    updatedAt,
  }
}

function loadStoredMeetingDetails(storageKey) {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) {
      return { meeting: { ...DEFAULT_MEETING_DETAILS }, isSaved: false, error: '' }
    }
    const parsed = JSON.parse(raw)
    if (!parsed || typeof parsed !== 'object') {
      return {
        meeting: { ...DEFAULT_MEETING_DETAILS },
        isSaved: false,
        error: 'Saved meeting details were invalid and defaults were loaded.',
      }
    }
    return {
      meeting: normalizeMeetingDetails(parsed),
      isSaved: true,
      error: '',
    }
  } catch {
    return {
      meeting: { ...DEFAULT_MEETING_DETAILS },
      isSaved: false,
      error: 'Could not read saved meeting details from this browser.',
    }
  }
}

export function loadMeetingDetails() {
  return loadStoredMeetingDetails(MEETING_STORAGE_KEY)
}

export function loadPublishedMeetingDetails() {
  return loadStoredMeetingDetails(PUBLISHED_MEETING_STORAGE_KEY)
}

export function saveMeetingDetails(draft) {
  const announcedBy = typeof draft?.announcedBy === 'string' ? draft.announcedBy.trim() : ''
  const role = typeof draft?.role === 'string' ? draft.role.trim() : ''
  const message = typeof draft?.message === 'string' ? draft.message.trim() : ''
  const date = typeof draft?.date === 'string' ? draft.date.trim() : ''
  const time = typeof draft?.time === 'string' ? draft.time.trim() : ''
  const timezone = typeof draft?.timezone === 'string' ? draft.timezone.trim() : ''
  const joinUrl = typeof draft?.joinUrl === 'string' ? draft.joinUrl.trim() : ''
  const status = typeof draft?.status === 'string' ? draft.status.trim() : ''

  if (!announcedBy) {
    return { meeting: null, isSaved: false, error: 'Enter the name of the person announcing the meeting.' }
  }
  if (!role) {
    return { meeting: null, isSaved: false, error: 'Enter the announcer role or title.' }
  }
  if (!message) {
    return { meeting: null, isSaved: false, error: 'Enter a meeting announcement message.' }
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return { meeting: null, isSaved: false, error: 'Choose a valid meeting date.' }
  }
  if (!/^\d{2}:\d{2}$/.test(time)) {
    return { meeting: null, isSaved: false, error: 'Choose a valid meeting time.' }
  }
  if (!MEETING_TIMEZONES.includes(timezone)) {
    return { meeting: null, isSaved: false, error: 'Select a supported timezone.' }
  }
  if (!MEETING_STATUSES.includes(status)) {
    return { meeting: null, isSaved: false, error: 'Select a valid meeting status.' }
  }
  if (!isValidMeetingUrl(joinUrl)) {
    return { meeting: null, isSaved: false, error: 'Enter a valid meeting link starting with https:// or http://.' }
  }

  const nextMeeting = {
    announcedBy: announcedBy.slice(0, 80),
    role: role.slice(0, 60),
    message: message.slice(0, 600),
    date,
    time,
    timezone,
    joinUrl,
    status,
    updatedAt: new Date().toISOString(),
  }

  try {
    window.localStorage.setItem(MEETING_STORAGE_KEY, JSON.stringify(nextMeeting))
    return { meeting: nextMeeting, isSaved: true, error: '' }
  } catch {
    return {
      meeting: null,
      isSaved: false,
      error: 'Could not save meeting details in this browser. Your edits are still on screen.',
    }
  }
}

export function publishMeetingDetails() {
  const savedDraft = loadMeetingDetails()
  if (savedDraft.error) {
    return { meeting: null, isPublished: false, error: savedDraft.error }
  }

  try {
    window.localStorage.setItem(PUBLISHED_MEETING_STORAGE_KEY, JSON.stringify(savedDraft.meeting))
    return { meeting: savedDraft.meeting, isPublished: true, error: '' }
  } catch {
    return {
      meeting: null,
      isPublished: false,
      error: 'Could not publish meeting details from this browser.',
    }
  }
}

export function resetMeetingDetails() {
  const defaults = { ...DEFAULT_MEETING_DETAILS, updatedAt: new Date().toISOString() }
  try {
    window.localStorage.setItem(MEETING_STORAGE_KEY, JSON.stringify(defaults))
    return { meeting: defaults, isSaved: true, error: '' }
  } catch {
    return {
      meeting: defaults,
      isSaved: false,
      error: 'Could not reset the meeting draft in this browser.',
    }
  }
}

export function formatMeetingDate(isoDate) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate
  const [year, month, day] = isoDate.split('-').map(Number)
  const dateObj = new Date(Date.UTC(year, month - 1, day))
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj)
}

export function formatMeetingTime(time24, timezone = 'UTC') {
  if (!/^\d{2}:\d{2}$/.test(time24)) return `${time24} ${timezone}`
  const [hoursRaw, minutes] = time24.split(':').map(Number)
  const period = hoursRaw >= 12 ? 'PM' : 'AM'
  const hours12 = hoursRaw % 12 === 0 ? 12 : hoursRaw % 12
  return `${hours12}:${String(minutes).padStart(2, '0')} ${period} ${timezone}`
}
