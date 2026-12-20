import { deleteProjectAttachment, saveProjectAttachment } from './projectAttachments.js'

export const ASSIGNED_PROJECTS_KEY = 'godsent-assigned-projects'

export function getCurrentWorkerId() {
  return new URLSearchParams(window.location.hash.split('?')[1] || '').get('worker') || ''
}

export function getWorkerRouteHash(route, workerId = getCurrentWorkerId()) {
  return workerId ? `#${route}?worker=${encodeURIComponent(workerId)}` : `#${route}`
}

export function readAssignedProjects() {
  try {
    const savedValue = window.localStorage.getItem(ASSIGNED_PROJECTS_KEY)
    if (!savedValue) return []

    const projects = JSON.parse(savedValue)
    if (!Array.isArray(projects)) return []

    return projects.filter((project) => (
      project
      && typeof project.id === 'string'
      && typeof project.name === 'string'
      && Number.isInteger(project.learners)
      && typeof project.date === 'string'
      && typeof project.fileName === 'string'
    ))
  } catch {
    return []
  }
}

export async function saveAssignedProject(project) {
  const savedProject = {
    id: `assigned-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    ...(project.workerId ? { workerId: project.workerId } : {}),
    name: project.projectDetails.trim(),
    learners: Number(project.learners),
    date: project.date,
    duration: project.duration.trim(),
    paymentAccount: project.paymentAccount.trim(),
    fileName: project.file.name,
    fileSize: project.file.size,
    status: 'pending',
    assignedAt: new Date().toISOString(),
  }

  const projects = readAssignedProjects()
  await saveProjectAttachment(savedProject.id, project.file)

  try {
    window.localStorage.setItem(ASSIGNED_PROJECTS_KEY, JSON.stringify([savedProject, ...projects]))
  } catch (error) {
    try {
      await deleteProjectAttachment(savedProject.id)
    } catch (cleanupError) {
      throw new AggregateError([error, cleanupError], 'The project could not be saved consistently.', { cause: cleanupError })
    }
    throw new Error('The project could not be saved in this browser.', { cause: error })
  }

  return savedProject
}

export function loadWorkerAssignedProjects(defaultProjects, workerId = '') {
  const savedProjects = readAssignedProjects()
  const assignedProjects = savedProjects
    .filter((project) => workerId ? project.workerId === workerId : !project.workerId)
    .map((project) => ({
      ...project,
      amount: project.paymentAccount || '—',
    }))
  if (workerId) return assignedProjects

  const assignedNames = new Set(assignedProjects.map((project) => project.name.trim().toLowerCase()))

  return [
    ...assignedProjects,
    ...defaultProjects.filter((project) => !assignedNames.has(project.name.trim().toLowerCase())),
  ]
}