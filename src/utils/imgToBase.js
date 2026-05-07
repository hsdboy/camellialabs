export const convertImageToBase64 = (path, callback) => {
  if (typeof window === 'undefined' || !window.FileReader) {
    console.error('Not in browser environment')
    return
  }

  const reader = new FileReader()

  if (path.startsWith('data:')) {
    callback(path)
    return
  }

  if (path.startsWith('file://') || path.startsWith('/') || path.startsWith('blob:')) {
    fetch(path)
      .then(res => res.blob())
      .then(blob => {
        reader.onloadend = function () {
          callback(reader.result)
        }
        reader.readAsDataURL(blob)
      })
      .catch(err => {
        console.error('Failed to read file:', err)
      })
    return
  }

  const xhr = new XMLHttpRequest()
  xhr.open('GET', path, true)
  xhr.responseType = 'arraybuffer'

  xhr.onload = function () {
    if (xhr.status === 200) {
      const blob = new Blob([xhr.response], { type: 'image/jpeg' })
      reader.onloadend = function () {
        callback(reader.result)
      }
      reader.readAsDataURL(blob)
    } else {
      console.error('Failed to load image:', xhr.status)
    }
  }

  xhr.onerror = function (err) {
    console.error('Failed to load image:', err)
  }

  xhr.send()
}

export const chooseImage = (options = {}) => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = options.sourceType?.includes('camera')
      ? 'image/*'
      : 'image/*'

    input.capture = options.sourceType?.includes('camera') ? 'environment' : ''

    input.onchange = function (e) {
      const file = e.target.files[0]
      if (file) {
        resolve({ tempFilePaths: [URL.createObjectURL(file)], tempFiles: [file] })
      } else {
        reject(new Error('No file selected'))
      }
    }

    input.oncancel = function () {
      reject(new Error('User cancelled'))
    }

    input.click()
  })
}

export const showToast = (options) => {
  const message = typeof options === 'string' ? options : options.title
  const toast = document.createElement('div')
  toast.style.cssText = `
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(0,0,0,0.8);
    color: white;
    padding: 12px 24px;
    border-radius: 8px;
    z-index: 9999;
    font-size: 14px;
  `
  toast.textContent = message
  document.body.appendChild(toast)
  setTimeout(() => {
    document.body.removeChild(toast)
  }, options.duration || 2000)
}

export const showLoading = (options = {}) => {
  if (typeof options === 'string') {
    options = { title: options }
  }
  const loading = document.createElement('div')
  loading.id = 'global-loading'
  loading.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 9999;
  `
  loading.innerHTML = `
    <div style="
      background: white;
      padding: 20px 40px;
      border-radius: 12px;
      font-size: 14px;
      color: #333;
    ">${options.title || 'Loading...'}</div>
  `
  document.body.appendChild(loading)
}

export const hideLoading = () => {
  const loading = document.getElementById('global-loading')
  if (loading) {
    document.body.removeChild(loading)
  }
}