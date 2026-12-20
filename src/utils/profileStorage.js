export const PROFILE_STORAGE_KEY = 'godsent-profile-preview'
export const WORKER_DIRECTORY_KEY = 'godsent-worker-directory-preview'
export const WORKER_INVITATIONS_KEY = 'godsent-worker-invitations-preview'

export const DEFAULT_PROFILE = Object.freeze({
  name: 'Igho Godsent',
  nationality: 'Nigeria',
  email: 'godsentprojectteam@gmail.com',
  position: 'Worker',
  phone: '+234 808 937 3464',
  location: '53, Ikeja, Lagos State, Nigeria',
  bio: '',
})

export const PROFILE_FIELDS = Object.keys(DEFAULT_PROFILE)

const EMPTY_WORKER_PROFILE = Object.freeze({
  nationality: '',
  email: '',
  position: '',
  phone: '',
  location: '',
  bio: '',
})

const DEFAULT_WORKERS = [
  { id: 'igho-godsent', ...DEFAULT_PROFILE },
  { id: 'sarah-johnson', ...EMPTY_WORKER_PROFILE, name: 'Sarah Johnson' },
  { id: 'kolawole-isaac', ...EMPTY_WORKER_PROFILE, name: 'Kolawole Isaac' },
  { id: 'chidima-ruth', ...EMPTY_WORKER_PROFILE, name: 'Chidima Ruth' },
  { id: 'peace-edafe', ...EMPTY_WORKER_PROFILE, name: 'Peace Edafe' },
]

function readWorkerDirectory() {
  const savedValue = window.localStorage.getItem(WORKER_DIRECTORY_KEY)
  if (savedValue === null) return DEFAULT_WORKERS.map((worker) => ({ ...worker }))

  const parsedValue = JSON.parse(savedValue)
  if (!Array.isArray(parsedValue)) throw new TypeError('Saved worker directory is invalid.')

  const defaultIds = new Set(DEFAULT_WORKERS.map((worker) => worker.id))
  const defaultWorkers = DEFAULT_WORKERS.map((defaultWorker) => {
    const savedWorker = parsedValue.find((worker) => worker?.id === defaultWorker.id)
    if (!savedWorker || typeof savedWorker !== 'object') return { ...defaultWorker }

    const worker = PROFILE_FIELDS.reduce((result, field) => {
      if (typeof savedWorker[field] === 'string') result[field] = savedWorker[field]
      return result
    }, { ...defaultWorker })
    if (typeof savedWorker.accountStatus === 'string') worker.accountStatus = savedWorker.accountStatus
    if (typeof savedWorker.createdAt === 'string') worker.createdAt = savedWorker.createdAt
    return worker
  })

  const additionalWorkers = parsedValue
    .filter((worker) => worker && typeof worker.id === 'string' && !defaultIds.has(worker.id))
    .map((savedWorker) => {
      const worker = PROFILE_FIELDS.reduce((result, field) => {
        if (typeof savedWorker[field] === 'string') result[field] = savedWorker[field]
        return result
      }, { id: savedWorker.id, ...EMPTY_WORKER_PROFILE, name: '' })
      if (typeof savedWorker.accountStatus === 'string') worker.accountStatus = savedWorker.accountStatus
      if (typeof savedWorker.createdAt === 'string') worker.createdAt = savedWorker.createdAt
      return worker
    })

  return [...defaultWorkers, ...additionalWorkers]
}

export function loadWorkerAccounts() {
  const workers = readWorkerDirectory()

  try {
    const savedProfile = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (savedProfile === null) return workers

    const parsedProfile = JSON.parse(savedProfile)
    const savedWorkerProfile = normalizeProfile(parsedProfile)
    return workers.map((worker) => worker.id === 'igho-godsent'
      ? { ...worker, ...savedWorkerProfile }
      : worker)
  } catch {
    return workers
  }
}

export function readWorkerInvitations() {
  const savedValue = window.localStorage.getItem(WORKER_INVITATIONS_KEY)
  if (savedValue === null) return []

  const invitations = JSON.parse(savedValue)
  if (!Array.isArray(invitations)) throw new TypeError('Saved worker invitations are invalid.')

  return invitations.filter((invitation) => (
    invitation
    && typeof invitation.id === 'string'
    && typeof invitation.workerId === 'string'
    && typeof invitation.email === 'string'
    && ['sent', 'completed'].includes(invitation.status)
  ))
}

export function createWorkerInvitation(email) {
  const normalizedEmail = email.trim().toLowerCase()
  const workers = readWorkerDirectory()
  if (workers.some((worker) => worker.email.toLowerCase() === normalizedEmail)) {
    throw new Error('A worker account already exists for this email address.')
  }

  const invitations = readWorkerInvitations()
  if (invitations.some((invitation) => invitation.email.toLowerCase() === normalizedEmail && invitation.status === 'sent')) {
    throw new Error('An invitation has already been sent to this email address.')
  }

  const workerId = `worker-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`
  const invitation = {
    id: `invite-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    workerId,
    email: normalizedEmail,
    status: 'sent',
    sentAt: new Date().toISOString(),
  }
  const worker = {
    id: workerId,
    ...normalizeProfile({ ...EMPTY_WORKER_PROFILE, name: '', email: normalizedEmail }),
    accountStatus: 'invited',
    createdAt: invitation.sentAt,
  }
  const previousDirectory = window.localStorage.getItem(WORKER_DIRECTORY_KEY)
  const previousInvitations = window.localStorage.getItem(WORKER_INVITATIONS_KEY)

  try {
    window.localStorage.setItem(WORKER_DIRECTORY_KEY, JSON.stringify([...workers, worker]))
    window.localStorage.setItem(WORKER_INVITATIONS_KEY, JSON.stringify([...invitations, invitation]))
  } catch (error) {
    try {
      if (previousDirectory === null) window.localStorage.removeItem(WORKER_DIRECTORY_KEY)
      else window.localStorage.setItem(WORKER_DIRECTORY_KEY, previousDirectory)
      if (previousInvitations === null) window.localStorage.removeItem(WORKER_INVITATIONS_KEY)
      else window.localStorage.setItem(WORKER_INVITATIONS_KEY, previousInvitations)
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], 'The invitation could not be saved consistently.', { cause: rollbackError })
    }
    throw new Error('The invitation could not be saved in this browser.', { cause: error })
  }

  return invitation
}

export function findWorkerInvitation(invitationId) {
  return readWorkerInvitations().find((invitation) => invitation.id === invitationId) || null
}

export function findWorkerAccount(workerId) {
  return loadWorkerAccounts().find((worker) => worker.id === workerId) || null
}

export function completeWorkerInvitation(invitationId, profile) {
  const invitations = readWorkerInvitations()
  const invitationIndex = invitations.findIndex((item) => item.id === invitationId)
  if (invitationIndex === -1) throw new Error('This worker invitation could not be found.')

  const invitation = invitations[invitationIndex]
  if (invitation.status === 'completed') throw new Error('This worker invitation has already been completed.')
  const normalizedProfile = normalizeProfile(profile)
  if (!normalizedProfile.name || normalizedProfile.email.toLowerCase() !== invitation.email.toLowerCase()) {
    throw new Error('Enter a worker name and use the invited email address.')
  }

  const workers = readWorkerDirectory()
  const workerIndex = workers.findIndex((worker) => worker.id === invitation.workerId)
  if (workerIndex === -1) throw new Error('The invited worker account could not be found.')

  const updatedWorkers = workers.map((worker, index) => index === workerIndex
    ? { ...worker, ...normalizedProfile, accountStatus: 'complete' }
    : worker)
  const updatedInvitations = invitations.map((item, index) => index === invitationIndex
    ? { ...item, status: 'completed', completedAt: new Date().toISOString() }
    : item)
  const previousDirectory = window.localStorage.getItem(WORKER_DIRECTORY_KEY)
  const previousInvitations = window.localStorage.getItem(WORKER_INVITATIONS_KEY)

  try {
    window.localStorage.setItem(WORKER_DIRECTORY_KEY, JSON.stringify(updatedWorkers))
    window.localStorage.setItem(WORKER_INVITATIONS_KEY, JSON.stringify(updatedInvitations))
  } catch (error) {
    try {
      if (previousDirectory === null) window.localStorage.removeItem(WORKER_DIRECTORY_KEY)
      else window.localStorage.setItem(WORKER_DIRECTORY_KEY, previousDirectory)
      if (previousInvitations === null) window.localStorage.removeItem(WORKER_INVITATIONS_KEY)
      else window.localStorage.setItem(WORKER_INVITATIONS_KEY, previousInvitations)
    } catch (rollbackError) {
      throw new AggregateError([error, rollbackError], 'The worker profile could not be saved consistently.', { cause: rollbackError })
    }
    throw new Error('The worker profile could not be saved in this browser.', { cause: error })
  }

  return { workerId: invitation.workerId, profile: normalizedProfile }
}

export function normalizeProfile(profile) {
  return PROFILE_FIELDS.reduce((normalized, field) => {
    normalized[field] = typeof profile[field] === 'string' ? profile[field].trim() : ''
    return normalized
  }, {})
}

export function saveProfile(profile) {
  const normalizedProfile = normalizeProfile(profile)

  try {
    const workers = readWorkerDirectory()
    const synchronizedWorkers = workers.map((worker) => worker.id === 'igho-godsent'
      ? { ...worker, ...normalizedProfile }
      : worker)

    window.localStorage.setItem(WORKER_DIRECTORY_KEY, JSON.stringify(synchronizedWorkers))
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(normalizedProfile))
    return { profile: normalizedProfile, isSaved: true, error: null }
  } catch {
    return {
      profile: normalizedProfile,
      isSaved: false,
      error: 'Could not save the profile in this browser.',
    }
  }
}

export function loadProfile() {
  try {
    const savedValue = window.localStorage.getItem(PROFILE_STORAGE_KEY)
    if (savedValue === null) return saveProfile(DEFAULT_PROFILE)

    const parsedValue = JSON.parse(savedValue)
    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      throw new TypeError('Saved profile data is invalid.')
    }

    const profile = PROFILE_FIELDS.reduce((merged, field) => {
      if (typeof parsedValue[field] === 'string') merged[field] = parsedValue[field]
      return merged
    }, { ...DEFAULT_PROFILE })

    return { profile, isSaved: true, error: null }
  } catch {
    return {
      profile: { ...DEFAULT_PROFILE },
      isSaved: false,
      error: 'Could not load the profile from this browser.',
    }
  }
}
