import { useEffect, useMemo, useState, type KeyboardEvent, type MouseEvent, type SyntheticEvent } from 'react'
import './App.css'

type TimerMode = 'idle' | 'running' | 'stoppedPreview'

type Category = {
  id: string
  name: string
  color: string
}

type TimeRecord = {
  id: string
  categoryId: string
  startAtMs: number
  endAtMs: number
  durationSeconds: number
}

type IconKey =
  | 'minimize'
  | 'pinOn'
  | 'pinOff'
  | 'close'
  | 'categoryMenu'
  | 'delete'
  | 'run'
  | 'stop'
  | 'history'
  | 'collapseLeft'

type IconPreset = 'small' | 'medium' | 'large'

const CATEGORIES_KEY = 'time-tracker.categories'
const RECORDS_KEY = 'time-tracker.records'
const SELECTED_CATEGORY_KEY = 'time-tracker.selected-category-id'
const COLOR_PRESETS_KEY = 'time-tracker.color-presets'

const defaultCategories: Category[] = [
  { id: 'default', name: '카테고리명', color: '#ff0000' },
]

const defaultColorPresets = ['#ef4444', '#f97316', '#f59e0b', '#eab308', '#22c55e', '#14b8a6', '#3b82f6', '#6366f1', '#a855f7', '#ec4899']

const ICON_SRC_BY_KEY: Record<IconKey, string> = {
  minimize: '/custom-icons/minimize.png',
  pinOn: '/custom-icons/pin-on.png',
  pinOff: '/custom-icons/pin-off.png',
  close: '/custom-icons/close.png',
  categoryMenu: '/custom-icons/category-menu.png',
  delete: '/custom-icons/delete.png',
  run: '/custom-icons/run.png',
  stop: '/custom-icons/stop.png',
  history: '/custom-icons/history.png',
  collapseLeft: '/custom-icons/collapse-left.png',
}

function AppIcon({ iconKey, alt }: { iconKey: IconKey, alt: string }) {
  const [hasError, setHasError] = useState(false)
  const [preset, setPreset] = useState<IconPreset>('medium')

  const onLoadImage = (event: SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth, naturalHeight } = event.currentTarget
    const longestEdge = Math.max(naturalWidth, naturalHeight)

    if (longestEdge <= 18) {
      setPreset('small')
      return
    }

    if (longestEdge <= 36) {
      setPreset('medium')
      return
    }

    setPreset('large')
  }

  useEffect(() => {
    setHasError(false)
    setPreset('medium')
  }, [iconKey])

  if (hasError) {
    return (
      <span className={`app-icon-fallback preset-${preset}`} aria-hidden>
        <FlatIcon iconKey={iconKey} />
      </span>
    )
  }

  return (
    <img
      className={`app-icon-image preset-${preset}`}
      src={ICON_SRC_BY_KEY[iconKey]}
      alt={alt}
      onLoad={onLoadImage}
      onError={() => setHasError(true)}
      draggable={false}
    />
  )
}

function FlatIcon({ iconKey }: { iconKey: IconKey }) {
  if (iconKey === 'minimize') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M6 12h12" />
      </svg>
    )
  }

  if (iconKey === 'close') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M7 7l10 10" />
        <path d="M17 7L7 17" />
      </svg>
    )
  }

  if (iconKey === 'categoryMenu') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M7 8h10" />
        <path d="M7 12h10" />
        <path d="M7 16h10" />
      </svg>
    )
  }

  if (iconKey === 'run') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M8 6l10 6-10 6z" />
      </svg>
    )
  }

  if (iconKey === 'stop') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <rect x="7" y="7" width="10" height="10" rx="1" />
      </svg>
    )
  }

  if (iconKey === 'history') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 7v5l3 2" />
        <path d="M4 12a8 8 0 108-8" />
        <path d="M4 5v4h4" />
      </svg>
    )
  }

  if (iconKey === 'collapseLeft') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M13 7l-5 5 5 5" />
        <path d="M18 7l-5 5 5 5" />
      </svg>
    )
  }

  if (iconKey === 'delete') {
    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 7h12" />
        <path d="M9 7V5h6v2" />
        <path d="M8 7l1 11h6l1-11" />
      </svg>
    )
  }

  if (iconKey === 'pinOn' || iconKey === 'pinOff') {
    const isPinned = iconKey === 'pinOn'

    if (isPinned) {
      return (
        <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <g transform="rotate(28 12 12)">
            <path d="M8 4h8l-2 5 3 3H7l3-3-2-5z" fill="currentColor" stroke="none" />
            <path d="M12 12v8" />
          </g>
        </svg>
      )
    }

    return (
      <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <g transform="rotate(28 12 12)">
          <path d="M8 4h8l-2 5 3 3H7l3-3-2-5z" />
          <path d="M12 12v8" />
        </g>
      </svg>
    )
  }

  return (
    <svg className="app-icon-vector" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M6 12h12" />
    </svg>
  )
}

function formatDuration(totalSeconds: number) {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds].map((unit) => String(unit).padStart(2, '0')).join(':')
}

function getKstDateParts(timestampMs: number) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  const parts = formatter.formatToParts(new Date(timestampMs))
  const byType = Object.fromEntries(parts.map((part) => [part.type, part.value]))

  return {
    year: Number(byType.year),
    month: Number(byType.month),
    day: Number(byType.day),
    hour: Number(byType.hour),
    minute: Number(byType.minute),
    second: Number(byType.second),
  }
}

function getKstDateKey(timestampMs: number) {
  const parts = getKstDateParts(timestampMs)
  return `${String(parts.year).padStart(4, '0')}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`
}

function formatKstClock(timestampMs: number) {
  const parts = getKstDateParts(timestampMs)
  return `${String(parts.hour).padStart(2, '0')}:${String(parts.minute).padStart(2, '0')}:${String(parts.second).padStart(2, '0')}`
}

function composeKstToUtcMs(dateKey: string, hour: number, minute: number, second: number) {
  const [year, month, day] = dateKey.split('-').map(Number)
  return Date.UTC(year, month - 1, day, hour - 9, minute, second)
}

function clampTime(value: number, max: number) {
  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(max, Math.max(0, Math.floor(value)))
}

function createTimePartsInput(timestampMs: number) {
  const parts = getKstDateParts(timestampMs)
  return {
    hour: parts.hour,
    minute: parts.minute,
    second: parts.second,
  }
}

function normalizeHexColor(rawColor: string, fallback = '#ff0000') {
  const trimmed = rawColor.trim()
  return /^#[0-9a-fA-F]{6}$/.test(trimmed) ? trimmed.toLowerCase() : fallback
}

function App() {
  const isCategoryPopupWindow = useMemo(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('popup') === 'category'
  }, [])

  const [isHoveringCategory, setIsHoveringCategory] = useState(false)
  const [isPinned, setIsPinned] = useState(true)
  const [isHistoryPopupOpen, setIsHistoryPopupOpen] = useState(false)
  const [activeColorCategoryId, setActiveColorCategoryId] = useState<string | null>(null)
  const [isNewColorPickerOpen, setIsNewColorPickerOpen] = useState(false)

  const [categories, setCategories] = useState<Category[]>(() => {
    const stored = localStorage.getItem(CATEGORIES_KEY)
    if (!stored) {
      return defaultCategories
    }

    try {
      const parsed = JSON.parse(stored) as Category[]
      return parsed.length > 0 ? parsed : defaultCategories
    } catch {
      return defaultCategories
    }
  })

  const [records, setRecords] = useState<TimeRecord[]>(() => {
    const stored = localStorage.getItem(RECORDS_KEY)
    if (!stored) {
      return []
    }

    try {
      const parsed = JSON.parse(stored) as Array<TimeRecord & { endedAt?: string }>
      return parsed
        .map((record) => {
          if (typeof record.startAtMs === 'number' && typeof record.endAtMs === 'number') {
            return record
          }

          if (record.endedAt) {
            const migratedEnd = new Date(record.endedAt).getTime()
            if (!Number.isFinite(migratedEnd)) {
              return null
            }

            return {
              id: record.id,
              categoryId: record.categoryId,
              startAtMs: migratedEnd - (record.durationSeconds * 1000),
              endAtMs: migratedEnd,
              durationSeconds: record.durationSeconds,
            }
          }

          return null
        })
        .filter((record): record is TimeRecord => record !== null)
    } catch {
      return []
    }
  })

  const [selectedCategoryId, setSelectedCategoryId] = useState(() => {
    return localStorage.getItem(SELECTED_CATEGORY_KEY) ?? defaultCategories[0].id
  })

  const [mode, setMode] = useState<TimerMode>('idle')
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [newCategoryName, setNewCategoryName] = useState('')
  const [newCategoryColor, setNewCategoryColor] = useState('#ff0000')
  const [categoryNameDrafts, setCategoryNameDrafts] = useState<Record<string, string>>({})
  const [categoryNameOrigins, setCategoryNameOrigins] = useState<Record<string, string>>({})
  const [colorPresets, setColorPresets] = useState<string[]>(() => {
    const stored = localStorage.getItem(COLOR_PRESETS_KEY)
    if (!stored) {
      return defaultColorPresets
    }

    try {
      const parsed = JSON.parse(stored) as string[]
      if (parsed.length !== 10) {
        return defaultColorPresets
      }

      return parsed.map((color, index) => normalizeHexColor(color, defaultColorPresets[index]))
    } catch {
      return defaultColorPresets
    }
  })
  const [presetInputs, setPresetInputs] = useState<string[]>(() => [...colorPresets])

  const [editingRecordId, setEditingRecordId] = useState<string | null>(null)
  const [editStartHour, setEditStartHour] = useState(0)
  const [editStartMinute, setEditStartMinute] = useState(0)
  const [editStartSecond, setEditStartSecond] = useState(0)
  const [editEndHour, setEditEndHour] = useState(0)
  const [editEndMinute, setEditEndMinute] = useState(0)
  const [editEndSecond, setEditEndSecond] = useState(0)

  const selectedCategory = useMemo(() => {
    return categories.find((category) => category.id === selectedCategoryId) ?? categories[0]
  }, [categories, selectedCategoryId])

  const categoriesById = useMemo(() => {
    return new Map(categories.map((category) => [category.id, category]))
  }, [categories])

  const categoryStats = useMemo(() => {
    const nowKey = getKstDateKey(Date.now())
    const filtered = records.filter((record) => record.categoryId === selectedCategory.id)

    const today = filtered
      .filter((record) => getKstDateKey(record.endAtMs) === nowKey)
      .reduce((sum, record) => sum + record.durationSeconds, 0)

    const total = filtered.reduce((sum, record) => sum + record.durationSeconds, 0)

    return { today, total }
  }, [records, selectedCategory.id])

  const recentDayRecords = useMemo(() => {
    const now = Date.now()
    const dayAgo = now - (24 * 60 * 60 * 1000)
    return records
      .filter((record) => record.endAtMs >= dayAgo)
      .sort((first, second) => second.endAtMs - first.endAtMs)
  }, [records])

  useEffect(() => {
    localStorage.setItem(CATEGORIES_KEY, JSON.stringify(categories))
  }, [categories])

  useEffect(() => {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records))
  }, [records])

  useEffect(() => {
    localStorage.setItem(SELECTED_CATEGORY_KEY, selectedCategory.id)
  }, [selectedCategory.id])

  useEffect(() => {
    localStorage.setItem(COLOR_PRESETS_KEY, JSON.stringify(colorPresets))
  }, [colorPresets])

  useEffect(() => {
    setPresetInputs([...colorPresets])
  }, [colorPresets])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === CATEGORIES_KEY) {
        const raw = event.newValue
        if (!raw) {
          setCategories(defaultCategories)
          return
        }

        try {
          const parsed = JSON.parse(raw) as Category[]
          setCategories(parsed.length > 0 ? parsed : defaultCategories)
        } catch {
          setCategories(defaultCategories)
        }
      }

      if (event.key === SELECTED_CATEGORY_KEY) {
        if (event.newValue) {
          setSelectedCategoryId(event.newValue)
        }
      }

      if (event.key === COLOR_PRESETS_KEY) {
        const raw = event.newValue
        if (!raw) {
          setColorPresets(defaultColorPresets)
          return
        }

        try {
          const parsed = JSON.parse(raw) as string[]
          if (parsed.length === 10) {
            setColorPresets(parsed.map((color, index) => normalizeHexColor(color, defaultColorPresets[index])))
          }
        } catch {
          setColorPresets(defaultColorPresets)
        }
      }
    }

    window.addEventListener('storage', onStorage)
    return () => {
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  useEffect(() => {
    if (!categories.some((category) => category.id === selectedCategoryId)) {
      setSelectedCategoryId(categories[0].id)
    }
  }, [categories, selectedCategoryId])

  useEffect(() => {
    window.ipcRenderer.invoke('window:get-pin-state').then((value) => {
      setIsPinned(Boolean(value))
    })
  }, [])

  useEffect(() => {
    window.ipcRenderer.invoke('window:set-popup-mode', isHistoryPopupOpen ? 'history' : 'base')

    return () => {
      window.ipcRenderer.invoke('window:set-popup-mode', 'base')
    }
  }, [isHistoryPopupOpen])

  const isCategoryColorPanelOpen = isCategoryPopupWindow && (activeColorCategoryId !== null || isNewColorPickerOpen)

  useEffect(() => {
    if (!isCategoryPopupWindow) {
      return
    }

    window.ipcRenderer.invoke('category-window:update-size', {
      categoryCount: categories.length,
      expanded: isCategoryColorPanelOpen,
    })
  }, [categories.length, isCategoryColorPanelOpen, isCategoryPopupWindow])

  useEffect(() => {
    if (!isCategoryPopupWindow || !isCategoryColorPanelOpen) {
      return
    }

    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') {
        setActiveColorCategoryId(null)
        setIsNewColorPickerOpen(false)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isCategoryColorPanelOpen, isCategoryPopupWindow])

  useEffect(() => {
    if (mode !== 'running' || startedAt === null) {
      return
    }

    const timerId = window.setInterval(() => {
      const seconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000))
      setElapsedSeconds(seconds)
    }, 250)

    return () => {
      window.clearInterval(timerId)
    }
  }, [mode, startedAt])

  const startTracking = () => {
    setElapsedSeconds(0)
    setStartedAt(Date.now())
    setMode('running')
  }

  const stopTracking = () => {
    if (mode !== 'running' || startedAt === null) {
      return
    }

    const endAtMs = Date.now()
    const seconds = Math.max(1, Math.floor((endAtMs - startedAt) / 1000))

    setElapsedSeconds(seconds)
    setRecords((previous) => [
      ...previous,
      {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        categoryId: selectedCategory.id,
        startAtMs: startedAt,
        endAtMs,
        durationSeconds: seconds,
      },
    ])
    setStartedAt(null)
    setMode('stoppedPreview')
  }

  const onRunStopClick = () => {
    if (mode === 'running') {
      stopTracking()
      return
    }

    startTracking()
  }

  const onDeleteClick = () => {
    if (mode === 'stoppedPreview') {
      setRecords((previous) => (previous.length > 0 ? previous.slice(0, -1) : previous))
    }

    setStartedAt(null)
    setElapsedSeconds(0)
    setMode('idle')
  }

  const selectCategory = (nextCategoryId: string) => {
    setSelectedCategoryId(nextCategoryId)

    if (mode === 'stoppedPreview') {
      setElapsedSeconds(0)
      setMode('idle')
    }
    setActiveColorCategoryId(null)
    setIsNewColorPickerOpen(false)
  }

  const onAddCategory = () => {
    const name = newCategoryName.trim()
    if (!name) {
      return
    }

    const normalizedColor = normalizeHexColor(newCategoryColor)
    const nextCategory: Category = {
      id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      name,
      color: normalizedColor,
    }

    setCategories((previous) => [...previous, nextCategory])
    if (mode === 'stoppedPreview') {
      setElapsedSeconds(0)
      setMode('idle')
    }

    setNewCategoryName('')
    setNewCategoryColor('#ff0000')
    setIsNewColorPickerOpen(false)
  }

  const onDeleteCategory = (targetCategoryId: string) => {
    if (categories.length <= 1 || mode === 'running') {
      return
    }

    const remaining = categories.filter((category) => category.id !== targetCategoryId)
    if (remaining.length === categories.length) {
      return
    }

    setCategories(remaining)

    if (selectedCategoryId === targetCategoryId) {
      setSelectedCategoryId(remaining[0].id)
    }

    if (mode === 'stoppedPreview') {
      setElapsedSeconds(0)
      setMode('idle')
    }

    if (activeColorCategoryId === targetCategoryId) {
      setActiveColorCategoryId(null)
    }
  }

  const onFocusCategoryName = (targetCategoryId: string, name: string) => {
    setCategoryNameDrafts((previous) => ({
      ...previous,
      [targetCategoryId]: name,
    }))
    setCategoryNameOrigins((previous) => ({
      ...previous,
      [targetCategoryId]: name,
    }))
  }

  const onChangeCategoryNameDraft = (targetCategoryId: string, name: string) => {
    setCategoryNameDrafts((previous) => ({
      ...previous,
      [targetCategoryId]: name,
    }))
  }

  const commitCategoryName = (targetCategoryId: string) => {
    const draftName = categoryNameDrafts[targetCategoryId]
    if (draftName === undefined) {
      return
    }

    const trimmed = draftName.trim() || '카테고리'

    setCategories((previous) => previous.map((category) => {
      if (category.id !== targetCategoryId) {
        return category
      }

      return { ...category, name: trimmed }
    }))

    setCategoryNameDrafts((previous) => {
      const next = { ...previous }
      delete next[targetCategoryId]
      return next
    })
    setCategoryNameOrigins((previous) => {
      const next = { ...previous }
      delete next[targetCategoryId]
      return next
    })
  }

  const cancelCategoryName = (targetCategoryId: string) => {
    const originalName = categoryNameOrigins[targetCategoryId]
    if (originalName !== undefined) {
      setCategories((previous) => previous.map((category) => (
        category.id === targetCategoryId
          ? { ...category, name: originalName }
          : category
      )))
    }

    setCategoryNameDrafts((previous) => {
      const next = { ...previous }
      delete next[targetCategoryId]
      return next
    })
    setCategoryNameOrigins((previous) => {
      const next = { ...previous }
      delete next[targetCategoryId]
      return next
    })
  }

  const onCategoryNameKeyDown = (event: KeyboardEvent<HTMLInputElement>, targetCategoryId: string) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitCategoryName(targetCategoryId)
      event.currentTarget.blur()
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      cancelCategoryName(targetCategoryId)
      event.currentTarget.blur()
    }
  }

  const onChangeCategoryColor = (targetCategoryId: string, color: string) => {
    const normalizedColor = normalizeHexColor(color)

    setCategories((previous) => previous.map((category) => (
      category.id === targetCategoryId
        ? { ...category, color: normalizedColor }
        : category
    )))
  }

  const onApplyPresetToCategory = (targetCategoryId: string, color: string) => {
    if (mode === 'running') {
      return
    }

    onChangeCategoryColor(targetCategoryId, color)
  }

  const onChangePresetInput = (index: number, value: string) => {
    setPresetInputs((previous) => previous.map((input, inputIndex) => (inputIndex === index ? value : input)))
  }

  const commitPresetInput = (index: number) => {
    const normalized = normalizeHexColor(presetInputs[index], colorPresets[index])
    setColorPresets((previous) => previous.map((color, colorIndex) => (colorIndex === index ? normalized : color)))
  }

  const onPresetKeyDown = (event: KeyboardEvent<HTMLInputElement>, index: number) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      commitPresetInput(index)
      event.currentTarget.blur()
      return
    }

    if (event.key === 'Escape') {
      event.preventDefault()
      setPresetInputs((previous) => previous.map((value, valueIndex) => (
        valueIndex === index ? colorPresets[index] : value
      )))
      event.currentTarget.blur()
    }
  }

  const onToggleCategoryWindow = async (event: MouseEvent<HTMLButtonElement>) => {
    const triggerRect = event.currentTarget.getBoundingClientRect()
    await window.ipcRenderer.invoke('category-window:toggle', {
      anchorX: window.screenX + triggerRect.left + (triggerRect.width / 2),
      anchorY: window.screenY + triggerRect.bottom,
      categoryCount: categories.length,
      expanded: false,
    })
  }

  const onOpenRecordEditor = (record: TimeRecord) => {
    const start = createTimePartsInput(record.startAtMs)
    const end = createTimePartsInput(record.endAtMs)
    setEditingRecordId(record.id)
    setEditStartHour(start.hour)
    setEditStartMinute(start.minute)
    setEditStartSecond(start.second)
    setEditEndHour(end.hour)
    setEditEndMinute(end.minute)
    setEditEndSecond(end.second)
  }

  const onSaveRecordEdit = (recordId: string) => {
    setRecords((previous) => previous.map((record) => {
      if (record.id !== recordId) {
        return record
      }

      const startDateKey = getKstDateKey(record.startAtMs)
      const endDateKey = getKstDateKey(record.endAtMs)

      const nextStartAtMs = composeKstToUtcMs(
        startDateKey,
        clampTime(editStartHour, 23),
        clampTime(editStartMinute, 59),
        clampTime(editStartSecond, 59),
      )

      let nextEndAtMs = composeKstToUtcMs(
        endDateKey,
        clampTime(editEndHour, 23),
        clampTime(editEndMinute, 59),
        clampTime(editEndSecond, 59),
      )

      if (nextEndAtMs < nextStartAtMs) {
        nextEndAtMs = nextStartAtMs
      }

      return {
        ...record,
        startAtMs: nextStartAtMs,
        endAtMs: nextEndAtMs,
        durationSeconds: Math.floor((nextEndAtMs - nextStartAtMs) / 1000),
      }
    }))

    setEditingRecordId(null)
  }

  const onDeleteRecord = (recordId: string) => {
    setRecords((previous) => previous.filter((record) => record.id !== recordId))
    if (editingRecordId === recordId) {
      setEditingRecordId(null)
    }
  }

  const togglePin = async () => {
    const nextState = await window.ipcRenderer.invoke('window:toggle-pin')
    setIsPinned(Boolean(nextState))
  }

  const activeColorCategory = activeColorCategoryId
    ? categories.find((category) => category.id === activeColorCategoryId) ?? null
    : null

  const categoryManagerContent = (
    <div className={`category-popup ${isCategoryPopupWindow ? 'standalone' : ''}`}>
      <div className={`category-layout ${isCategoryColorPanelOpen ? 'expanded' : ''}`}>
        <div
          className="category-main-pane"
          onClick={() => {
            if (isCategoryColorPanelOpen) {
              setActiveColorCategoryId(null)
              setIsNewColorPickerOpen(false)
            }
          }}
        >
          <div className="popup-title">카테고리</div>
          <div className="category-list">
            {categories.map((category) => (
              <div className="category-list-row" key={category.id}>
                {selectedCategory.id === category.id ? (
                  <button className="category-pick selected" type="button" disabled>
                    ✓
                  </button>
                ) : (
                  <button
                    className="category-pick"
                    type="button"
                    onClick={() => selectCategory(category.id)}
                    disabled={mode === 'running'}
                  >
                    선택
                  </button>
                )}
                <input
                  className="category-edit-name"
                  value={categoryNameDrafts[category.id] ?? category.name}
                  onFocus={() => onFocusCategoryName(category.id, category.name)}
                  onChange={(event) => onChangeCategoryNameDraft(category.id, event.target.value)}
                  onBlur={() => commitCategoryName(category.id)}
                  onKeyDown={(event) => onCategoryNameKeyDown(event, category.id)}
                  disabled={mode === 'running'}
                />
                <button
                  className="category-edit-color"
                  type="button"
                  style={{ backgroundColor: category.color }}
                  onClick={(event) => {
                    event.stopPropagation()
                    if (activeColorCategoryId === category.id && !isNewColorPickerOpen) {
                      setActiveColorCategoryId(null)
                      setIsNewColorPickerOpen(false)
                      return
                    }

                    setActiveColorCategoryId(category.id)
                    setIsNewColorPickerOpen(false)
                  }}
                  disabled={mode === 'running'}
                />
                <button
                  className="row-button category-delete-button"
                  type="button"
                  aria-label="카테고리 삭제"
                  onClick={() => onDeleteCategory(category.id)}
                  disabled={categories.length <= 1 || mode === 'running'}
                >
                  <AppIcon iconKey="delete" alt="카테고리 삭제" />
                </button>
              </div>
            ))}
          </div>

          <div className="category-create">
            <input
              className="popup-input category-create-name"
              value={newCategoryName}
              onChange={(event) => setNewCategoryName(event.target.value)}
              placeholder="카테고리명"
            />

            <button
              className="category-edit-color"
              type="button"
              style={{ backgroundColor: newCategoryColor }}
              onClick={(event) => {
                event.stopPropagation()
                if (isNewColorPickerOpen && activeColorCategoryId === null) {
                  setIsNewColorPickerOpen(false)
                  return
                }

                setIsNewColorPickerOpen(true)
                setActiveColorCategoryId(null)
              }}
              disabled={mode === 'running'}
            />

            <button className="row-button" type="button" onClick={onAddCategory} disabled={mode === 'running'}>
              추가
            </button>
          </div>
        </div>

        {isCategoryColorPanelOpen && (
          <div className="category-color-pane">
            <div className="color-pane-header">
              <div className="color-wheel-title">색상 선택</div>
              <button
                className="top-icon-button color-pane-close-icon"
                type="button"
                aria-label="색상 선택 닫기"
                onClick={() => {
                  setActiveColorCategoryId(null)
                  setIsNewColorPickerOpen(false)
                }}
              >
                <AppIcon iconKey="collapseLeft" alt="색상 선택 닫기" />
              </button>
            </div>
            <input
              className="color-wheel-input"
              type="color"
              value={activeColorCategory ? activeColorCategory.color : newCategoryColor}
              onChange={(event) => {
                const normalized = normalizeHexColor(event.target.value)
                if (activeColorCategory) {
                  onChangeCategoryColor(activeColorCategory.id, normalized)
                } else {
                  setNewCategoryColor(normalized)
                }
              }}
              disabled={mode === 'running'}
            />

            <div className="preset-grid">
              {colorPresets.map((presetColor, index) => (
                <div className="preset-item" key={`pane-preset-${index}`}>
                  <button
                    className="preset-swatch"
                    type="button"
                    style={{ backgroundColor: presetColor }}
                    onClick={() => {
                      if (activeColorCategory) {
                        onApplyPresetToCategory(activeColorCategory.id, presetColor)
                      } else {
                        setNewCategoryColor(presetColor)
                      }
                    }}
                    disabled={mode === 'running'}
                    title="색상 적용"
                  />
                  <input
                    className="preset-hex"
                    value={presetInputs[index]}
                    onChange={(event) => onChangePresetInput(index, event.target.value)}
                    onBlur={() => commitPresetInput(index)}
                    onKeyDown={(event) => onPresetKeyDown(event, index)}
                    disabled={mode === 'running'}
                  />
                </div>
              ))}
            </div>

          </div>
        )}
      </div>
    </div>
  )

  if (isCategoryPopupWindow) {
    return (
      <div className="category-popup-window">
        {categoryManagerContent}
      </div>
    )
  }

  return (
    <div
      className="panel"
      onMouseDown={() => {
        window.ipcRenderer.invoke('category-window:close')
      }}
      onMouseLeave={() => {
        setIsHoveringCategory(false)
      }}
    >
      <div className="window-controls">
        <button
          className="top-icon-button"
          type="button"
          onClick={onToggleCategoryWindow}
          disabled={mode === 'running'}
        >
          <AppIcon iconKey="categoryMenu" alt="카테고리 목록" />
        </button>
        <button className="top-icon-button" type="button" onClick={() => window.ipcRenderer.invoke('window:minimize')}>
          <AppIcon iconKey="minimize" alt="최소화" />
        </button>
        <button className="top-icon-button" type="button" onClick={togglePin}>
          <AppIcon iconKey={isPinned ? 'pinOn' : 'pinOff'} alt="고정" />
        </button>
        <button className="top-icon-button" type="button" onClick={() => window.ipcRenderer.invoke('window:close')}>
          <AppIcon iconKey="close" alt="닫기" />
        </button>
      </div>

      <div className="top-row">
        <span className="category-dot" style={{ backgroundColor: selectedCategory.color }} />
        <span
          className="category-name"
          onMouseEnter={() => setIsHoveringCategory(true)}
          onMouseLeave={() => setIsHoveringCategory(false)}
        >
          <span className="category-name-text" title={selectedCategory.name}>
            {selectedCategory.name}
          </span>
          {isHoveringCategory && (
            <span className="category-tooltip">
              오늘의 기록: {formatDuration(categoryStats.today)}
              <br />
              전체 기록: {formatDuration(categoryStats.total)}
            </span>
          )}
        </span>
      </div>

      <div className="center-row">
        <div
          className="time-display"
          onMouseDown={() => {
            window.ipcRenderer.invoke('category-window:close')
          }}
        >
          {formatDuration(elapsedSeconds)}
        </div>
      </div>

      <div className="bottom-row">
        <button className="delete-button" type="button" onClick={onDeleteClick}>
          <AppIcon iconKey="delete" alt="초기화" />
        </button>
        <button className="run-button" type="button" onClick={onRunStopClick}>
          <AppIcon iconKey={mode === 'running' ? 'stop' : 'run'} alt="실행 정지" />
        </button>
        <button className="history-button" type="button" onClick={() => setIsHistoryPopupOpen((value) => !value)}>
          <AppIcon iconKey="history" alt="기록 목록" />
        </button>
      </div>

      {isHistoryPopupOpen && (
        <div className="history-popup">
          <div className="popup-title">최근 24시간 기록</div>
          <div className="history-list">
            {recentDayRecords.length === 0 && <div className="empty-text">기록 없음</div>}
            {recentDayRecords.map((record) => {
              const category = categoriesById.get(record.categoryId)
              const isEditing = editingRecordId === record.id

              return (
                <div className="history-row" key={record.id}>
                  <div className="history-summary">
                    <span className="history-category-wrap">
                      <span className="history-category-dot" style={{ backgroundColor: category?.color ?? '#9ca3af' }} />
                      <span className="history-category">{category?.name ?? '삭제된 카테고리'}</span>
                    </span>
                    <span className="history-time">{formatDuration(record.durationSeconds)}</span>
                  </div>
                  <div className="history-interval">
                    {formatKstClock(record.startAtMs)} ~ {formatKstClock(record.endAtMs)} (KST)
                  </div>

                  {isEditing ? (
                    <div className="record-editor">
                      <div className="edit-row">
                        <span>시작</span>
                        <input type="number" value={editStartHour} onChange={(event) => setEditStartHour(Number(event.target.value))} min={0} max={23} />
                        <input type="number" value={editStartMinute} onChange={(event) => setEditStartMinute(Number(event.target.value))} min={0} max={59} />
                        <input type="number" value={editStartSecond} onChange={(event) => setEditStartSecond(Number(event.target.value))} min={0} max={59} />
                      </div>
                      <div className="edit-row">
                        <span>종료</span>
                        <input type="number" value={editEndHour} onChange={(event) => setEditEndHour(Number(event.target.value))} min={0} max={23} />
                        <input type="number" value={editEndMinute} onChange={(event) => setEditEndMinute(Number(event.target.value))} min={0} max={59} />
                        <input type="number" value={editEndSecond} onChange={(event) => setEditEndSecond(Number(event.target.value))} min={0} max={59} />
                      </div>
                      <div className="edit-actions">
                        <button className="row-button" type="button" onClick={() => onSaveRecordEdit(record.id)}>저장</button>
                        <button className="row-button" type="button" onClick={() => setEditingRecordId(null)}>취소</button>
                      </div>
                    </div>
                  ) : (
                    <div className="history-actions">
                      <button className="row-button" type="button" onClick={() => onOpenRecordEditor(record)}>수정</button>
                      <button className="row-button" type="button" onClick={() => onDeleteRecord(record.id)}>삭제</button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
