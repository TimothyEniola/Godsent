export const SUPERVISOR_NOTES_KEY = 'godsent-supervisor-notes'

function readNotes() {
  try {
    const savedValue = window.localStorage.getItem(SUPERVISOR_NOTES_KEY)
    if (!savedValue) return {}

    const notes = JSON.parse(savedValue)
    return notes && typeof notes === 'object' && !Array.isArray(notes) ? notes : {}
  } catch {
    return {}
  }
}

export function readSupervisorNote(workerId = '') {
  const note = readNotes()[workerId || 'unassigned']
  return typeof note === 'string' ? note : ''
}

export function saveSupervisorNote(note, workerId = '') {
  const trimmedNote = typeof note === 'string' ? note.trim() : ''
  if (!trimmedNote) return { note: null, error: 'Enter a supervisor note before sending.' }

  const notes = readNotes()
  notes[workerId || 'unassigned'] = trimmedNote

  try {
    window.localStorage.setItem(SUPERVISOR_NOTES_KEY, JSON.stringify(notes))
    return { note: trimmedNote, error: '' }
  } catch {
    return { note: null, error: 'Could not send the supervisor note in this browser.' }
  }
}
