const DATABASE_NAME = 'godsent-project-attachments-preview'
const STORE_NAME = 'attachments'

function openDatabase() {
  if (!window.indexedDB) throw new Error('Project attachments are not supported in this browser.')

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(new Error('Project attachment storage could not be opened.', { cause: request.error }))
    request.onblocked = () => reject(new Error('Project attachment storage is busy in another tab. Close that tab and try again.'))
  })
}

export async function saveProjectAttachment(projectId, file) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).put({ id: projectId, file })
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(new Error('The project attachment could not be saved in this browser.', { cause: transaction.error }))
    }
    transaction.onabort = () => {
      database.close()
      reject(new Error('The project attachment could not be saved in this browser.', { cause: transaction.error }))
    }
  })
}

export async function readProjectAttachment(projectId) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly')
    const request = transaction.objectStore(STORE_NAME).get(projectId)
    request.onsuccess = () => resolve(request.result?.file || null)
    request.onerror = () => reject(new Error('The assigned project attachment could not be loaded.', { cause: request.error }))
    transaction.oncomplete = () => database.close()
    transaction.onerror = () => {
      database.close()
      reject(new Error('The assigned project attachment could not be loaded.', { cause: transaction.error }))
    }
  })
}

export async function deleteProjectAttachment(projectId) {
  const database = await openDatabase()

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    transaction.objectStore(STORE_NAME).delete(projectId)
    transaction.oncomplete = () => {
      database.close()
      resolve()
    }
    transaction.onerror = () => {
      database.close()
      reject(new Error('The project attachment could not be removed from this browser.', { cause: transaction.error }))
    }
    transaction.onabort = () => {
      database.close()
      reject(new Error('The project attachment could not be removed from this browser.', { cause: transaction.error }))
    }
  })
}
