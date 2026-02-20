import { app, BrowserWindow, ipcMain, screen } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
//
// ├─┬─┬ dist
// │ │ └── index.html
// │ │
// │ ├─┬ dist-electron
// │ │ ├── main.js
// │ │ └── preload.mjs
// │
process.env.APP_ROOT = path.join(__dirname, '..')

// 🚧 Use ['ENV_NAME'] avoid vite:define plugin - Vite@2.x
export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL ? path.join(process.env.APP_ROOT, 'public') : RENDERER_DIST

let win: BrowserWindow | null
let categoryWin: BrowserWindow | null

const BASE_PANEL_WIDTH = 320
const BASE_PANEL_HEIGHT = 160
const HISTORY_EXPANDED_HEIGHT = 390
const CATEGORY_WIN_BASE_WIDTH = 312
const CATEGORY_WIN_EXPANDED_WIDTH = 552
const CATEGORY_WIN_FIXED_HEIGHT = 260

type PopupMode = 'base' | 'history'

type CategoryWindowTogglePayload = {
  anchorX?: number
  anchorY?: number
  categoryCount?: number
  expanded?: boolean
}

let categoryAnchorOffset: { x: number, y: number } | null = null

function getCategoryWindowHeight() {
  return CATEGORY_WIN_FIXED_HEIGHT
}

function clampCategoryBounds(x: number, y: number, width: number, height: number) {
  const display = screen.getDisplayNearestPoint({ x: Math.round(x), y: Math.round(y) })
  const area = display.workArea

  const clampedX = Math.max(area.x, Math.min(x, area.x + area.width - width))
  const clampedY = Math.max(area.y, Math.min(y, area.y + area.height - height))

  return {
    x: Math.round(clampedX),
    y: Math.round(clampedY),
    width,
    height,
  }
}

function getCategoryWindowBounds(parentWindow: BrowserWindow, payload?: CategoryWindowTogglePayload) {
  const parentBounds = parentWindow.getBounds()
  const display = screen.getDisplayNearestPoint({ x: parentBounds.x, y: parentBounds.y })
  const area = display.workArea

  const anchorX = payload?.anchorX ?? parentBounds.x + Math.floor(parentBounds.width / 2)
  const anchorY = payload?.anchorY ?? parentBounds.y + 30
  const expanded = payload?.expanded ?? false
  const width = expanded ? CATEGORY_WIN_EXPANDED_WIDTH : CATEGORY_WIN_BASE_WIDTH
  const height = getCategoryWindowHeight()

  const margin = 8
  const leftAnchoredX = anchorX - 18
  const rightAlignedX = anchorX - width + 18

  let x = leftAnchoredX
  if (leftAnchoredX + width > area.x + area.width - margin) {
    x = rightAlignedX
  } else if (leftAnchoredX < area.x + margin) {
    x = area.x + margin
  }

  const belowY = anchorY + margin
  const aboveY = anchorY - height - margin
  const canShowBelow = belowY + height <= area.y + area.height - margin
  const canShowAbove = aboveY >= area.y + margin
  const y = canShowBelow || !canShowAbove ? belowY : aboveY

  categoryAnchorOffset = {
    x: anchorX - parentBounds.x,
    y: anchorY - parentBounds.y,
  }

  return clampCategoryBounds(x, y, width, height)
}

function closeCategoryWindow() {
  if (!categoryWin) {
    return
  }

  if (!categoryWin.isDestroyed()) {
    categoryWin.close()
  }

  categoryWin = null
  categoryAnchorOffset = null
}

function updateCategoryWindowPositionAndSize(payload?: CategoryWindowTogglePayload) {
  if (!win || !categoryWin || categoryWin.isDestroyed()) {
    return
  }

  const parentBounds = win.getBounds()
  const fallbackAnchorX = parentBounds.x + Math.floor(parentBounds.width / 2)
  const fallbackAnchorY = parentBounds.y + 30

  const anchorX = payload?.anchorX ?? (categoryAnchorOffset ? parentBounds.x + categoryAnchorOffset.x : fallbackAnchorX)
  const anchorY = payload?.anchorY ?? (categoryAnchorOffset ? parentBounds.y + categoryAnchorOffset.y : fallbackAnchorY)
  const currentBounds = categoryWin.getBounds()
  const expanded = payload?.expanded ?? currentBounds.width > CATEGORY_WIN_BASE_WIDTH

  const nextBounds = getCategoryWindowBounds(win, {
    anchorX,
    anchorY,
    categoryCount: payload?.categoryCount,
    expanded,
  })

  categoryWin.setBounds(nextBounds)
}

function createCategoryWindow(payload?: CategoryWindowTogglePayload) {
  if (!win) {
    return
  }

  if (categoryWin && !categoryWin.isDestroyed()) {
    categoryWin.focus()
    return
  }

  const categoryBounds = getCategoryWindowBounds(win, payload)

  categoryWin = new BrowserWindow({
    ...categoryBounds,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    parent: win,
    skipTaskbar: true,
    backgroundColor: '#f8fafc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  categoryWin.setAlwaysOnTop(true, 'screen-saver')

  if (VITE_DEV_SERVER_URL) {
    categoryWin.loadURL(`${VITE_DEV_SERVER_URL}?popup=category`)
  } else {
    categoryWin.loadFile(path.join(RENDERER_DIST, 'index.html'), {
      query: { popup: 'category' },
    })
  }

  categoryWin.on('closed', () => {
    categoryWin = null
  })
}

function createWindow() {
  win = new BrowserWindow({
    width: BASE_PANEL_WIDTH,
    height: BASE_PANEL_HEIGHT,
    minWidth: BASE_PANEL_WIDTH,
    minHeight: BASE_PANEL_HEIGHT,
    frame: false,
    resizable: false,
    alwaysOnTop: true,
    backgroundColor: '#ffffff',
    icon: path.join(process.env.VITE_PUBLIC, 'electron-vite.svg'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
    },
  })

  win.setAlwaysOnTop(true, 'screen-saver')

  win.on('minimize', () => {
    closeCategoryWindow()
  })

  win.on('move', () => {
    if (!win || !categoryWin || categoryWin.isDestroyed()) {
      return
    }

    updateCategoryWindowPositionAndSize()
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    // win.loadFile('dist/index.html')
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

ipcMain.handle('window:minimize', () => {
  closeCategoryWindow()
  win?.minimize()
})

ipcMain.handle('window:close', () => {
  win?.close()
})

ipcMain.handle('window:toggle-pin', () => {
  if (!win) {
    return false
  }

  const nextState = !win.isAlwaysOnTop()
  win.setAlwaysOnTop(nextState, 'screen-saver')
  return nextState
})

ipcMain.handle('window:get-pin-state', () => {
  return win?.isAlwaysOnTop() ?? false
})

ipcMain.handle('category-window:toggle', (_event, payload?: CategoryWindowTogglePayload) => {
  if (categoryWin && !categoryWin.isDestroyed()) {
    closeCategoryWindow()
    return false
  }

  createCategoryWindow(payload)
  return true
})

ipcMain.handle('category-window:update-size', (_event, payload: { categoryCount: number, expanded?: boolean }) => {
  updateCategoryWindowPositionAndSize({
    categoryCount: payload.categoryCount,
    expanded: payload.expanded,
  })
})

ipcMain.handle('category-window:close', () => {
  closeCategoryWindow()
})

ipcMain.handle('window:set-popup-mode', (_event, mode: PopupMode) => {
  if (!win) {
    return false
  }

  const { x, y } = win.getBounds()
  const nextHeight = mode === 'history' ? HISTORY_EXPANDED_HEIGHT : BASE_PANEL_HEIGHT

  win.setBounds({
    x,
    y,
    width: BASE_PANEL_WIDTH,
    height: nextHeight,
  })

  return true
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  closeCategoryWindow()

  if (process.platform !== 'darwin') {
    app.quit()
    win = null
  }
})

app.on('activate', () => {
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.whenReady().then(createWindow)
