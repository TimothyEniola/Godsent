import { useEffect, useState } from 'react'
import { ArrowDown, ChevronRight, Info } from 'lucide-react'
import portalIllustration from '../../assets/signin-portal-illustration.svg'
import { loadWorkerAccounts, WORKER_DIRECTORY_KEY } from '../../utils/profileStorage.js'

const readyWorkers = () => loadWorkerAccounts().filter((worker) => worker.accountStatus !== 'invited')

function Chooseworkers() {
  const [workers, setWorkers] = useState(readyWorkers)

  useEffect(() => {
    const refreshWorkers = (event) => {
      if (event.key === null || event.key === WORKER_DIRECTORY_KEY) {
        setWorkers(readyWorkers())
      }
    }

    window.addEventListener('storage', refreshWorkers)
    return () => window.removeEventListener('storage', refreshWorkers)
  }, [])

  return (
    <section className="admin-home-reveal relative mx-auto flex w-[min(90%,1280px)] flex-1 flex-col justify-center px-2 py-4 max700:py-6 max480:py-4" aria-label="Choose a worker account">
      <div className="grid w-full grid-cols-[minmax(340px,480px)_minmax(360px,1fr)] items-center justify-between gap-[clamp(24px,5vw,84px)] max900:grid-cols-[minmax(300px,420px)_minmax(300px,1fr)] max700:grid-cols-1 max700:gap-8">
        <div className="flex flex-col justify-center pl-[clamp(24px,4vw,54px)] max700:pl-0">
          <nav className="grid w-full max-w-[400px] gap-3.5 max700:max-w-none" aria-label="Worker accounts">
            {workers.map((worker) => (
              <a
                className="group flex min-h-[52px] w-full items-center justify-between gap-4 rounded-xl bg-blue px-6 text-left text-[15px] font-semibold text-white shadow-[0_4px_14px_rgb(18_96_245_/_18%)] transition-[background,transform,box-shadow] duration-[160ms] hover:-translate-y-px hover:bg-blue-dark hover:shadow-[0_6px_20px_rgb(18_96_245_/_26%)] focus-visible:outline-2 focus-visible:outline-blue/45 focus-visible:outline-offset-2 max700:min-h-[48px] max700:px-5 max700:text-[14px] max480:min-h-[46px]"
                href={`#workers-project-portal?worker=${encodeURIComponent(worker.id)}`}
                key={worker.id}
                aria-label={`Assign a project to ${worker.name}`}
              >
                <span>{worker.name}</span>
                <ChevronRight className="shrink-0 transition-transform duration-[160ms] group-hover:translate-x-1" size={20} strokeWidth={2.4} aria-hidden="true" />
              </a>
            ))}
          </nav>
          {!workers.length && <p className="mt-5 text-[14px] text-[#73829a]">No completed worker accounts yet. Create an invitation and finish the profile setup first.</p>}

          <a
            className="mt-8 inline-flex items-center gap-2.5 text-[14px] text-[#203247] transition-colors duration-[160ms] hover:text-blue max700:mt-6"
            href="#create-account"
          >
            <Info className="shrink-0 text-blue" size={19} fill="#1260f5" stroke="white" strokeWidth={2.4} aria-hidden="true" />
            <span>Create new <strong className="font-semibold text-blue hover:underline">workers account</strong></span>
          </a>
        </div>

        <div className="admin-home-reveal-delay flex min-w-0 items-center justify-center max700:hidden">
          <img className="block h-auto max-h-[min(540px,65vh)] w-full max-w-[620px] object-contain drop-shadow-[0_12px_32px_rgba(18,96,245,0.06)] max900:max-h-[420px]" src={portalIllustration} alt="Administrator portal with worker account documents" />
        </div>
      </div>

      <a className="absolute right-0 bottom-2 grid size-10 place-items-center text-[#3c4043] transition-transform duration-[180ms] hover:translate-y-1" href="#create-account" aria-label="Create a new workers account" title="Create new account">
        <ArrowDown className="size-7" size={28} strokeWidth={3} aria-hidden="true" />
      </a>
    </section>
  )
}

export default Chooseworkers