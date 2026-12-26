import { useEffect, useState } from 'react'
import { BadgePlus, FileText, UserRound } from 'lucide-react'
import { portalStyles as styles } from './portalStyles.js'
import { getCurrentWorkerId } from '../utils/assignedProjects.js'
import { readSupervisorNote, SUPERVISOR_NOTES_KEY } from '../utils/supervisorNotes.js'

function WorkerSupervisorPanel({ noteTitle = 'Supervisor Note' }) {
  const [note, setNote] = useState(() => readSupervisorNote(getCurrentWorkerId()))

  useEffect(() => {
    const refreshNote = (event) => {
      if (event.key === SUPERVISOR_NOTES_KEY || event.key === null) {
        setNote(readSupervisorNote(getCurrentWorkerId()))
      }
    }

    window.addEventListener('storage', refreshNote)
    return () => window.removeEventListener('storage', refreshNote)
  }, [])

  return (
    <aside className={`${styles.supervisor} max620:min-h-0`} aria-labelledby="worker-upload-supervisor-title">
      <h2 id="worker-upload-supervisor-title" className={styles.workerUploadSupervisorTitle}>Supervisor Panel</h2>
      <div className={styles.workerUploadSupervisorProfile}>
        <span className={styles.supervisorAvatar}>
          <UserRound size={22} fill="white" aria-hidden="true" />
        </span>
        <span>
          <strong className={styles.supervisorName}>Abimbola</strong>
          <small className={styles.supervisorRole}>Supervisor</small>
        </span>
      </div>
      <div className={styles.workerUploadSupervisorActions} role="group" aria-label="Supervisor actions, display only">
        <div className={styles.workerUploadSupervisorStaticAction}><BadgePlus className={styles.supervisorActionIcon} size={20} aria-hidden="true" /><span>Assign New Project</span></div>
        <div className={styles.workerUploadSupervisorStaticAction}><FileText className={styles.supervisorActionIcon} size={18} fill="currentColor" aria-hidden="true" /><span>View All Projects</span></div>
        <div className={styles.workerUploadSupervisorStaticAction}><FileText className={styles.supervisorActionIcon} size={18} fill="currentColor" aria-hidden="true" /><span>View Pending Projects</span></div>
      </div>
      <section aria-labelledby="worker-upload-note-title">
        <h3 id="worker-upload-note-title" className={styles.noteTitle}>{noteTitle}</h3>
        <div className={styles.note} aria-label="Supervisor note">
          <p className="m-0 whitespace-pre-wrap text-[12px] leading-[1.6] text-[#607089]">{note || 'No supervisor note has been posted yet.'}</p>
        </div>
      </section>
    </aside>
  )
}

export { WorkerSupervisorPanel }
