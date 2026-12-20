import { useState } from 'react'
import { BriefcaseBusiness, CircleCheck, Globe2, Mail, MapPin, Phone, UserRound } from 'lucide-react'
import { completeWorkerInvitation, findWorkerInvitation } from '../../utils/profileStorage.js'

const setupFields = [
  { key: 'name', label: 'Full Name', Icon: UserRound, required: true, maxLength: 100 },
  { key: 'nationality', label: 'Nationality', Icon: Globe2, maxLength: 80 },
  { key: 'position', label: 'Position', Icon: BriefcaseBusiness, maxLength: 80 },
  { key: 'phone', label: 'Phone Number', Icon: Phone, type: 'tel', maxLength: 32 },
  { key: 'location', label: 'Residential Address', Icon: MapPin, maxLength: 160 },
]

function WorkerProfileSetup({ invitationId }) {
  const [invitationState] = useState(() => {
    try {
      return { invitation: findWorkerInvitation(invitationId), error: '' }
    } catch (error) {
      return { invitation: null, error: error instanceof Error ? error.message : 'The invitation could not be loaded.' }
    }
  })
  const [profile, setProfile] = useState(() => ({
    name: '',
    nationality: '',
    email: invitationState.invitation?.email || '',
    position: '',
    phone: '',
    location: '',
    bio: '',
  }))
  const [savedWorkerId, setSavedWorkerId] = useState('')
  const [feedback, setFeedback] = useState(null)

  function updateProfile(event) {
    setProfile((current) => ({ ...current, [event.target.name]: event.target.value }))
    setFeedback(null)
  }

  function handleSubmit(event) {
    event.preventDefault()
    try {
      const result = completeWorkerInvitation(invitationId, profile)
      setSavedWorkerId(result.workerId)
      setFeedback({ type: 'success', message: 'Your worker profile is saved. The admin can now find your account in Choose Workers.' })
    } catch (error) {
      setFeedback({ type: 'error', message: error instanceof Error ? error.message : 'Your profile could not be saved.' })
    }
  }

  if (invitationState.error || !invitationState.invitation) {
    return (
      <section className="mx-auto w-[min(90%,760px)] flex-1 py-12" aria-labelledby="worker-setup-error-title">
        <h1 id="worker-setup-error-title" className="font-display text-[26px] font-extrabold text-[#203247]">Invitation unavailable</h1>
        <p className="text-[14px] text-[#bb3441]" role="alert">{invitationState.error || 'This invitation link is invalid. Ask the admin to create a new worker invitation.'}</p>
        <a className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-blue px-5 text-[14px] font-bold text-white" href="#signin">Return to sign in</a>
      </section>
    )
  }

  if (savedWorkerId) {
    return (
      <section className="mx-auto flex w-[min(90%,760px)] flex-1 flex-col items-center justify-center py-12 text-center" aria-labelledby="worker-setup-success-title">
        <CircleCheck className="text-success" size={58} aria-hidden="true" />
        <h1 id="worker-setup-success-title" className="mt-5 mb-0 font-display text-[28px] font-extrabold text-[#203247]">Profile complete</h1>
        <p className="mt-3 max-w-xl text-[14px] leading-[1.6] text-[#53647b]" role="status">{feedback?.message}</p>
        <a className="mt-6 inline-flex min-h-11 items-center rounded-lg bg-blue px-5 text-[14px] font-bold text-white transition-colors hover:bg-blue-dark" href={`#project-portal?worker=${encodeURIComponent(savedWorkerId)}`}>Go to my project portal</a>
      </section>
    )
  }

  return (
    <section className="mx-auto w-[min(90%,920px)] flex-1 py-9 text-[#203247] max600:py-6" aria-labelledby="worker-setup-title">
      <header className="mb-7">
        <p className="mb-2 text-[12px] font-bold uppercase tracking-[.12em] text-blue">Worker account setup</p>
        <h1 id="worker-setup-title" className="m-0 font-display text-[28px] font-extrabold tracking-[-.04em]">Complete your profile</h1>
        <p className="mt-2 mb-0 text-[14px] leading-[1.6] text-[#73829a]">Fill in your details to finish setting up your account.</p>
      </header>

      <form className="grid grid-cols-2 gap-x-6 gap-y-5 max600:grid-cols-1" onSubmit={handleSubmit}>
        {setupFields.map(({ key, label, Icon, required, maxLength, type = 'text' }) => (
          <label className="grid min-w-0 gap-2" htmlFor={`worker-setup-${key}`} key={key}>
            <span className="text-[13px] font-semibold text-[#52637a]">{label}{required ? ' *' : ''}</span>
            <span className="flex min-h-[52px] items-center gap-3 rounded-lg bg-field px-4">
              <Icon className="shrink-0 text-blue" size={19} aria-hidden="true" />
              <input
                className="h-full min-h-[52px] min-w-0 w-full border-0 bg-transparent text-[14px] text-[#344356] outline-hidden"
                id={`worker-setup-${key}`}
                name={key}
                type={type}
                value={profile[key]}
                onChange={updateProfile}
                maxLength={maxLength}
                required={required}
              />
            </span>
          </label>
        ))}
        <label className="col-span-2 grid gap-2 max600:col-span-1" htmlFor="worker-setup-email">
          <span className="text-[13px] font-semibold text-[#52637a]">Email Address</span>
          <span className="flex min-h-[52px] items-center gap-3 rounded-lg bg-field px-4">
            <Mail className="shrink-0 text-blue" size={19} aria-hidden="true" />
            <input className="h-full min-h-[52px] min-w-0 w-full border-0 bg-transparent text-[14px] text-[#73829a] outline-hidden" id="worker-setup-email" type="email" value={profile.email} readOnly aria-readonly="true" />
          </span>
        </label>
        <label className="col-span-2 grid gap-2 max600:col-span-1" htmlFor="worker-setup-bio">
          <span className="text-[13px] font-semibold text-[#52637a]">About</span>
          <textarea className="min-h-24 resize-y rounded-lg border-0 bg-field px-4 py-3 text-[14px] text-[#344356] outline-hidden focus-visible:outline-2 focus-visible:outline-blue/40" id="worker-setup-bio" name="bio" value={profile.bio} onChange={updateProfile} maxLength={500} />
        </label>

        {feedback && <p className={`col-span-2 m-0 text-[13px] max600:col-span-1 ${feedback.type === 'error' ? 'text-[#bb3441]' : 'text-success'}`} role={feedback.type === 'error' ? 'alert' : 'status'}>{feedback.message}</p>}
        <div className="col-span-2 flex flex-wrap items-center gap-4 max600:col-span-1">
          <button className="min-h-12 cursor-pointer rounded-lg border-0 bg-blue px-6 text-[14px] font-bold text-white transition-colors hover:bg-blue-dark" type="submit">Save Profile</button>
          <span className="text-[12px] text-[#73829a]">Presentation mode: profile data is saved in this browser.</span>
        </div>
      </form>
    </section>
  )
}

export default WorkerProfileSetup
