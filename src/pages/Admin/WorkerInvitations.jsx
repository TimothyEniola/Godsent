import { useEffect, useState } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'
import { readWorkerInvitations, WORKER_INVITATIONS_KEY } from '../../utils/profileStorage.js'

function WorkerInvitations() {
  const [invitations, setInvitations] = useState([])
  const [loadError, setLoadError] = useState('')

  useEffect(() => {
    function refreshInbox() {
      try {
        setInvitations(readWorkerInvitations().reverse())
        setLoadError('')
      } catch (error) {
        setLoadError(error instanceof Error ? error.message : 'The demo inbox could not be loaded.')
      }
    }

    refreshInbox()
    const handleStorage = (event) => {
      if (event.key === WORKER_INVITATIONS_KEY || event.key === null) refreshInbox()
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  return (
    <section className="mx-auto w-[min(90%,900px)] flex-1 py-10 text-[#203247] max600:py-7" aria-labelledby="worker-invitations-title">
      <header className="mb-7">
        <p className="mb-2 flex items-center gap-2 text-[12px] font-bold uppercase tracking-[.12em] text-blue"><Mail size={16} aria-hidden="true" /> Presentation inbox</p>
        <h1 id="worker-invitations-title" className="m-0 font-display text-[28px] font-extrabold tracking-[-.04em]">Worker invitations</h1>
        <p className="mt-2 mb-0 max-w-2xl text-[14px] leading-[1.6] text-[#73829a]">This local inbox simulates the invitation email for the presentation. Open a message to set up the worker profile.</p>
      </header>

      {loadError ? (
        <p className="rounded-lg bg-[#fff1f1] p-4 text-[14px] text-[#bb3441]" role="alert">{loadError}</p>
      ) : invitations.length ? (
        <ul className="m-0 grid list-none gap-3 p-0">
          {invitations.map((invitation) => (
            <li className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white p-5 shadow-[0_3px_14px_rgb(34_49_75_/_5%)] max460:p-4" key={invitation.id}>
              <div className="flex min-w-0 items-center gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-field text-blue" aria-hidden="true"><Mail size={20} /></span>
                <div className="min-w-0">
                  <h2 className="m-0 overflow-hidden text-ellipsis whitespace-nowrap text-[15px] font-bold">Complete your Godsent worker profile</h2>
                  <p className="mt-1 mb-0 overflow-hidden text-ellipsis whitespace-nowrap text-[13px] text-[#73829a]">{invitation.email}</p>
                  <p className={`mt-1 mb-0 flex items-center gap-1 text-[11px] font-semibold ${invitation.status === 'completed' ? 'text-success' : 'text-[#73829a]'}`}>
                    {invitation.status === 'completed' ? <><Check size={14} aria-hidden="true" /> Profile setup complete</> : 'Invitation ready'}
                  </p>
                </div>
              </div>
              {invitation.status === 'completed' ? (
                <span className="px-2 text-[12px] font-semibold text-success">Completed</span>
              ) : (
                <a className="inline-flex min-h-10 shrink-0 items-center gap-2 rounded-lg bg-blue px-4 text-[13px] font-bold text-white transition-colors hover:bg-blue-dark" href={`#worker-setup?invite=${encodeURIComponent(invitation.id)}`}>
                  Open invitation <ArrowRight size={16} aria-hidden="true" />
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-dashed border-line bg-field px-5 py-8 text-center text-[14px] text-[#73829a]">No worker invitations yet. Create an account to see a demo invitation here.</p>
      )}
    </section>
  )
}

export default WorkerInvitations
