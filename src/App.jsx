import { useEffect, useState } from 'react'
import Navbar from './components/Navbar.jsx'
import SignIn from './pages/Workers/signin.jsx'
import Portal4 from './pages/Workers/Portal4.jsx'
import Portal5 from './pages/Workers/Portal5.jsx'
import Portal6 from './pages/Workers/Portal6.jsx'
import ChatRoom from './pages/Workers/ChatRoom.jsx'
import Meetingroom from './pages/Workers/Meetingroom.jsx'
import CompleteOrPendingWorkersProject from './pages/Admin/completeorpendingworkersproject.jsx'
import WorkersProjectPortal3 from './pages/Admin/workersprojectportal3.jsx'
import WorkersComplaintNote from './pages/Admin/Workerscomplaintnote.jsx'
import Adminhomepage from './pages/Admin/Adminhomepage.jsx'
import Createaccount from './pages/Admin/Createaccount.jsx'
import Chooseworkers from './pages/Admin/Chooseworkers.jsx'
import Workersprojectportal from './pages/Admin/workersprojectportal.jsx'
import WorkerInvitations from './pages/Admin/WorkerInvitations.jsx'
import EditProfilePage from './pages/Workers/EditProfilePage.jsx'
import WorkerProfileSetup from './pages/Workers/WorkerProfileSetup.jsx'
import Profile from './pages/Workers/Profile.jsx'
import PaymentStatus from './pages/Workers/PaymentStatus.jsx'
import Ucp from './pages/Workers/Ucp.jsx'
import Pus from './pages/Workers/Pus.jsx'

function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.hash || '#signin')

  useEffect(() => {
    if (!window.location.hash) window.location.hash = '#signin'

    const syncRoute = () => setCurrentPath(window.location.hash || '#signin')
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  const normalizedPath = currentPath.toLowerCase().split('?')[0]
  const routeQuery = new URLSearchParams(currentPath.split('?')[1] || '')
  const isAdminHomeRoute = ['#admin-home', '#admin', '#admin-portal', '#administrator-portal', '#adminhomepage'].includes(normalizedPath)
  const isCreateAccountRoute = ['#create-account', '#createaccount'].includes(normalizedPath)
  const isChooseWorkersRoute = ['#choose-workers', '#chooseworkers'].includes(normalizedPath)
  const isAdminProjectPortalRoute = ['#workers-project-portal', '#workersprojectportal', '#admin-workers-projects'].includes(normalizedPath)
  const isWorkerInvitationsRoute = normalizedPath === '#worker-invitations'
  const isAdminMeetingRoomRoute = ['#admin-meeting-room', '#admin-meeting'].includes(normalizedPath)
  const isAdminRoute = isAdminHomeRoute || isCreateAccountRoute || isChooseWorkersRoute || isAdminProjectPortalRoute || isWorkerInvitationsRoute || isAdminMeetingRoomRoute
  const isWorkerSetupRoute = normalizedPath === '#worker-setup'
  const isPortal4Route = ['#project-portal', '#portal4', '#projects'].includes(normalizedPath)
  const isPortal5Route = normalizedPath === '#portal5'
  const isPortal6Route = normalizedPath === '#portal6'
  const isChatRoomRoute = normalizedPath === '#meeting-chat'
  const isMeetingRoomRoute = normalizedPath === '#meeting-room'
  const isWorkerProjectsRoute = ['#completeorpendingworkersproject', '#complete-or-pending-workers-project'].includes(normalizedPath)
  const isWorkerUploadRoute = ['#workersprojectportal4', '#upload-workers-projects'].includes(normalizedPath)
  const isWorkerUploadSuccessRoute = ['#workersprojectportal3', '#upload-workers-projects-success'].includes(normalizedPath)
  const isWorkerComplaintRoute = ['#workerscomplaintnote', '#workers-complaint-note'].includes(normalizedPath)
  const isProfileRoute = normalizedPath === '#profile'
  const isEditProfileRoute = normalizedPath === '#edit-profile'
  const isPaymentStatusRoute = normalizedPath === '#payment-status'
  const isUcpRoute = normalizedPath === '#ucp' || normalizedPath === '#upload-project'
  const isPusRoute = normalizedPath === '#pus'
  const isProjectsRoute = isPortal4Route || isPortal5Route || isPortal6Route || isWorkerProjectsRoute || isWorkerUploadRoute || isWorkerUploadSuccessRoute || isWorkerComplaintRoute || isUcpRoute || isPusRoute

  return (
    <main className={`grid min-h-svh justify-items-center items-stretch ${isAdminRoute ? 'p-0' : isProjectsRoute ? 'p-2' : 'p-[12px] max600:p-[8px]'} ${isWorkerUploadRoute || isWorkerUploadSuccessRoute || isWorkerComplaintRoute ? 'bg-canvas' : ''}`}>
      <div className={`relative flex flex-col overflow-hidden bg-surface ${isAdminRoute ? 'min-h-svh w-full' : 'min-h-[calc(100svh-24px)] w-[min(1440px,100%)] rounded-2xl max600:min-h-[calc(100svh-16px)] max600:rounded-xl'} ${isProjectsRoute ? 'min-h-[calc(100svh-16px)]' : ''}`}>
        <Navbar
          key={`navbar-${currentPath}`}
          variant={isAdminRoute ? 'admin' : 'worker'}
          currentPath={isAdminRoute
            ? isAdminHomeRoute ? '#admin-home' : isChooseWorkersRoute ? '#choose-workers' : isCreateAccountRoute ? '#create-account' : isWorkerInvitationsRoute ? '#worker-invitations' : isAdminMeetingRoomRoute ? '#admin-meeting-room' : '#workers-project-portal'
            : isProjectsRoute ? '#project-portal' : isProfileRoute || isEditProfileRoute ? '#profile' : currentPath}
          pageTitle={isWorkerComplaintRoute ? 'Workers Complaint Portal' : isWorkerUploadRoute || isWorkerUploadSuccessRoute ? 'Upload Workers Projects' : undefined}
        />
        {isAdminHomeRoute ? <Adminhomepage />
          : isChooseWorkersRoute ? <Chooseworkers />
            : isCreateAccountRoute ? <Createaccount />
              : isWorkerInvitationsRoute ? <WorkerInvitations />
                : isAdminMeetingRoomRoute ? <Meetingroom key="admin-meeting-room" isAdmin />
                  : isAdminProjectPortalRoute ? <Workersprojectportal key={`admin-projects-${currentPath}`} workerId={routeQuery.get('worker') || ''} />
                  : isWorkerSetupRoute ? <WorkerProfileSetup key={`worker-setup-${currentPath}`} invitationId={routeQuery.get('invite') || ''} />
                    : isPaymentStatusRoute ? <PaymentStatus />
                      : isProfileRoute ? <Profile />
                        : isEditProfileRoute ? <EditProfilePage />
                          : isWorkerComplaintRoute ? <WorkersComplaintNote />
                            : isUcpRoute ? <Ucp key={`worker-upload-${currentPath}`} />
                              : isPusRoute ? <Pus key={`worker-upload-success-${currentPath}`} />
                                : isWorkerUploadSuccessRoute || isWorkerUploadRoute ? <WorkersProjectPortal3 />
                                  : isWorkerProjectsRoute ? <CompleteOrPendingWorkersProject />
                                    : isMeetingRoomRoute ? <Meetingroom key="worker-meeting-room" />
                                      : isChatRoomRoute ? <ChatRoom />
                                        : isPortal6Route ? <Portal6 key={`worker-portal6-${currentPath}`} />
                                          : isPortal5Route ? <Portal5 key={`worker-portal5-${currentPath}`} />
                                            : isPortal4Route ? <Portal4 key={`worker-portal4-${currentPath}`} />
                                              : <SignIn />}
      </div>
    </main>
  )
}

export default App
