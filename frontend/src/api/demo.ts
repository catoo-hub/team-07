import type {
  AnalyticsData,
  DeadlinePayload,
  Employee,
  EmployeeWorkload,
  LoginPayload,
  Meeting,
  MeetingImport,
  Paginated,
  ResultPayload,
  Task,
  TaskDraft,
  TaskEvent,
  TaskFilters,
  User,
} from '@/types/api'

const STORAGE_KEY = 'protocol-demo-state-v1'
const SESSION_KEY = 'protocol-demo-user-v1'
const DEMO_DATE = '2026-11-25'
const DEMO_NOW = '2026-11-25T12:00:00.000Z'

interface DemoState {
  employees: Employee[]
  meetings: Meeting[]
  tasks: Task[]
  imports: MeetingImport[]
  drafts: TaskDraft[]
  events: TaskEvent[]
}

const employees: Employee[] = [
  ['e1', 'Ковалёв Артём Сергеевич', 'Директор'],
  ['e2', 'Смирнова Елена Викторовна', 'Маркетолог'],
  ['e3', 'Лебедева Анастасия Игоревна', 'SMM-специалист'],
  ['e4', 'Морозов Дмитрий Павлович', 'Менеджер по маркетплейсам'],
  ['e5', 'Волкова Ирина Андреевна', 'Технолог'],
  ['e6', 'Соколов Максим Олегович', 'Специалист по закупкам'],
  ['e7', 'Кузнецова Наталья Михайловна', 'Главный бухгалтер'],
  ['e8', 'Попов Виктор Николаевич', 'Кладовщик'],
  ['e9', 'Новиков Андрей Владимирович', 'Начальник производства'],
  ['e10', 'Фёдорова Ольга Дмитриевна', 'Менеджер по качеству'],
  ['e11', 'Егоров Павел Александрович', 'Менеджер по логистике'],
  ['e12', 'Захарова Мария Сергеевна', 'Менеджер по продажам'],
].map(([id, full_name, position]) => ({ id, full_name, position, active: true }))

const meetingSeed = [
  ['m7', 7, 'Выбор нового вида тары для выпускаемой продукции'],
  ['m8', 8, 'Запуск нового канала продаж (развитие розничного направления)'],
  ['m9', 9, 'Неисправность линии печати этикеток: диагностика и устранение'],
] as const

const taskSeed = [
  [7, 1, 'Проработать технологическую карту на тару', ['e10'], '2026-11-13'],
  [7, 2, 'Организовать тендер на закупку тары', ['e6'], '2026-11-20'],
  [7, 3, 'Доставить образцы тары', ['e11'], '2026-11-10'],
  [7, 4, 'Проверить возможности использования тары на производстве', ['e5'], '2026-11-17'],
  [7, 5, 'Оценить, как продукт в новой таре будет продаваться', ['e2'], '2026-11-24'],
  [7, 6, 'Проработать вопрос постановки тары на линию', ['e9'], '2026-11-27'],
  [8, 1, 'Проработать стратегию выхода в розницу и целевые показатели продаж', ['e12'], '2026-11-13'],
  [8, 2, 'Разработать план продвижения и позиционирования продукта в рознице', ['e2'], '2026-11-20'],
  [8, 3, 'Проверить соответствие продукции требованиям розничных сетей (маркировка, упаковка, сертификация)', ['e10'], '2026-11-17'],
  [8, 4, 'Проработать схему логистики и график поставок в розничные точки', ['e11'], '2026-11-24'],
  [8, 5, 'Утвердить бюджет и сроки запуска нового канала продаж', ['e1'], '2026-11-27'],
  [9, 1, 'Провести диагностику линии печати этикеток, проверить узлы аппликатора, направляющие и датчики позиционирования; составить акт о состоянии оборудования', ['e9'], '2026-11-03'],
  [9, 2, 'Провести анализ состава и свойств клея (вязкость, температура нанесения, партия поставки), подготовить заключение', ['e5'], '2026-11-05'],
  [9, 3, 'Проверить геометрию и качество бутылки (партия, кривизна поверхности, материал) на соответствие требованиям линии', ['e10'], '2026-11-05'],
  [9, 4, 'Организовать входной контроль клея и этикеточных материалов, при необходимости запросить у поставщика альтернативные образцы', ['e6'], '2026-11-06'],
  [9, 5, 'Обеспечить доставку альтернативных образцов клея и бутылок для испытаний', ['e11'], '2026-11-09'],
  [9, 6, 'Провести испытания альтернативных материалов на линии и оформить протокол испытаний', ['e5', 'e9'], '2026-11-12'],
  [9, 7, 'Утвердить итоговое решение по устранению неисправности и при необходимости — замене поставщика материалов', ['e1'], '2026-11-13'],
] as const

const users: Record<string, User> = {
  'manager@demo.ru': { id: 'u1', name: 'Артём Ковалёв', email: 'manager@demo.ru', role: 'admin', employee_id: 'e1' },
  'volkova@demo.ru': { id: 'u2', name: 'Ирина Волкова', email: 'volkova@demo.ru', role: 'employee', employee_id: 'e5' },
}

function uid(prefix: string): string {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2)}`
}

function addDays(date: string, days: number): string {
  const value = new Date(`${date}T12:00:00Z`)
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}

function refreshFlags(task: Task): Task {
  const completedDate = task.completed_at?.slice(0, 10)
  task.is_late = Boolean(completedDate && task.current_due_date && completedDate > task.current_due_date)
  task.is_overdue = task.status !== 'completed' && Boolean(task.current_due_date && task.current_due_date < DEMO_DATE)
  if (task.current_due_date && task.status !== 'completed') {
    const diff = Math.ceil((new Date(`${task.current_due_date}T00:00:00Z`).getTime() - new Date(`${DEMO_DATE}T00:00:00Z`).getTime()) / 86400000)
    task.is_due_soon = diff >= 0 && diff <= 3
  } else {
    task.is_due_soon = false
  }
  return task
}

function initialState(): DemoState {
  const meetings: Meeting[] = meetingSeed.map(([id, number, topic]) => ({
    id,
    number,
    topic,
    date: '2026-10-30',
    file_name: `ПРОТОКОЛ СОВЕЩАНИЯ ${number}.docx`,
    file_url: null,
    tasks_count: taskSeed.filter((task) => task[0] === number).length,
  }))
  const events: TaskEvent[] = []
  const tasks = taskSeed.map(([meetingNumber, sourceNumber, title, assigneeIds, dueDate], index): Task => {
    const id = `t${meetingNumber}-${sourceNumber}`
    const isCompleted = [0, 4, 12].includes(index)
    const isPending = [1, 10].includes(index)
    const isReturned = index === 7
    const isQueued = [2, 5, 8, 14].includes(index)
    const status = isCompleted ? 'completed' : isQueued ? 'queued' : 'in_progress'
    const completedAt = isCompleted ? `${addDays(dueDate, index === 4 ? 1 : -2)}T15:00:00.000Z` : null
    const result = isCompleted
      ? 'Работа завершена, итоговые материалы переданы руководителю и приложены к задаче.'
      : isPending
        ? 'Результат подготовлен и отправлен на проверку руководителю.'
        : isReturned
          ? 'Предварительный вариант материалов.'
          : null
    events.push({
      id: `event-created-${id}`,
      task_id: id,
      event_type: 'created',
      message: 'Задача создана из протокола совещания',
      author_name: 'Артём Ковалёв',
      created_at: '2026-10-30T12:00:00.000Z',
    })
    if (isCompleted) {
      events.push({ id: `event-done-${id}`, task_id: id, event_type: 'accepted', message: 'Результат принят, задача выполнена', author_name: 'Артём Ковалёв', created_at: completedAt! })
    }
    return refreshFlags({
      id,
      meeting_id: `m${meetingNumber}`,
      meeting_number: meetingNumber,
      meeting_topic: meetings.find((meeting) => meeting.number === meetingNumber)!.topic,
      source_number: sourceNumber,
      title,
      description: `${title}. Результат необходимо передать ответственному руководителю и приложить подтверждающие материалы.`,
      status,
      acceptance_status: isCompleted ? 'accepted' : isPending ? 'pending' : isReturned ? 'returned' : 'not_submitted',
      initial_due_date: dueDate,
      current_due_date: dueDate,
      result,
      submitted_at: result ? '2026-11-20T10:00:00.000Z' : null,
      completed_at: completedAt,
      needs_clarification: false,
      clarification_reason: null,
      is_overdue: false,
      is_due_soon: false,
      is_late: false,
      source_excerpt: `${sourceNumber}. ${title}. Срок реализации — до ${dueDate.split('-').reverse().join('.')}.`,
      source_file_url: null,
      assignees: employees.filter((employee) => assigneeIds.includes(employee.id as never)),
      version: 1,
      created_at: '2026-10-30T12:00:00.000Z',
    })
  })
  return {
    employees: structuredClone(employees),
    meetings,
    tasks,
    events,
    imports: meetings.map((meeting) => ({
      id: `import-${meeting.number}`,
      meeting_id: meeting.id,
      file_name: meeting.file_name,
      status: 'published',
      meeting_number: meeting.number,
      meeting_date: meeting.date,
      meeting_topic: meeting.topic,
      created_at: '2026-10-30T12:00:00.000Z',
      error: null,
      drafts_count: meeting.tasks_count,
    })),
    drafts: [],
  }
}

let state: DemoState | null = null

function getState(): DemoState {
  if (state) return state
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    state = saved ? JSON.parse(saved) as DemoState : initialState()
  } catch {
    state = initialState()
  }
  state.tasks.forEach(refreshFlags)
  return state
}

function saveState(): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(getState()))
}

function currentUser(): User | null {
  const email = localStorage.getItem(SESSION_KEY)
  return email ? users[email] || null : null
}

function requireUser(): User {
  const user = currentUser()
  if (!user) throw new Error('Необходимо войти в систему')
  return user
}

function visibleTasks(): Task[] {
  const user = requireUser()
  const all = getState().tasks
  return user.role === 'employee' ? all.filter((task) => task.assignees.some((assignee) => assignee.id === user.employee_id)) : all
}

function addEvent(task: Task, eventType: string, message: string): void {
  getState().events.push({
    id: uid('event'),
    task_id: task.id,
    event_type: eventType,
    message,
    author_name: requireUser().name,
    created_at: new Date().toISOString(),
  })
}

function mutateTask(id: string, expectedVersion: number, eventType: string, message: string, change: (task: Task) => void): Task {
  const task = getState().tasks.find((item) => item.id === id)
  if (!task || !visibleTasks().some((item) => item.id === id)) throw new Error('Задача не найдена')
  if (task.version !== expectedVersion) throw new Error('Задача была изменена. Обновите страницу и повторите действие.')
  change(task)
  task.version += 1
  refreshFlags(task)
  addEvent(task, eventType, message)
  saveState()
  return structuredClone(task)
}

function summarize(tasks: Task[]) {
  return {
    total: tasks.length,
    active: tasks.filter((task) => task.status !== 'completed').length,
    completed: tasks.filter((task) => task.status === 'completed').length,
    queued: tasks.filter((task) => task.status === 'queued').length,
    in_progress: tasks.filter((task) => task.status === 'in_progress').length,
    overdue: tasks.filter((task) => task.is_overdue).length,
    due_soon: tasks.filter((task) => task.is_due_soon).length,
    pending_acceptance: tasks.filter((task) => task.acceptance_status === 'pending').length,
    needs_clarification: tasks.filter((task) => task.needs_clarification).length,
    completed_on_time: tasks.filter((task) => task.status === 'completed' && !task.is_late).length,
    completed_late: tasks.filter((task) => task.status === 'completed' && task.is_late).length,
    average_acceptance_hours: 7.4,
  }
}

export const demoApi = {
  async login(payload: LoginPayload): Promise<User> {
    const user = users[payload.email.toLowerCase()]
    if (!user || payload.password !== 'demo') throw new Error('Неверный email или пароль. Для демо используйте пароль demo.')
    localStorage.setItem(SESSION_KEY, user.email)
    return user
  },
  async logout(): Promise<void> {
    localStorage.removeItem(SESSION_KEY)
  },
  async me(): Promise<User> {
    const user = currentUser()
    if (!user) throw new Error('Сессия не найдена')
    return user
  },
  async listEmployees(): Promise<Employee[]> {
    return structuredClone(getState().employees)
  },
  async createEmployee(payload: Pick<Employee, 'full_name' | 'position'>): Promise<Employee> {
    const employee = { id: uid('employee'), ...payload, active: true }
    getState().employees.push(employee)
    saveState()
    return employee
  },
  async updateEmployee(id: string, payload: Partial<Employee>): Promise<Employee> {
    const employee = getState().employees.find((item) => item.id === id)
    if (!employee) throw new Error('Сотрудник не найден')
    Object.assign(employee, payload)
    saveState()
    return structuredClone(employee)
  },
  async listMeetings(): Promise<Meeting[]> {
    return structuredClone(getState().meetings)
  },
  async listTasks(filters: TaskFilters): Promise<Paginated<Task>> {
    let items = visibleTasks().filter((task) => {
      const query = filters.q?.trim().toLocaleLowerCase('ru')
      return (!query || `${task.title} ${task.description}`.toLocaleLowerCase('ru').includes(query))
        && (!filters.status || task.status === filters.status)
        && (!filters.employee_id || task.assignees.some((assignee) => assignee.id === filters.employee_id))
        && (!filters.meeting_id || task.meeting_id === filters.meeting_id)
        && (!filters.due_from || Boolean(task.current_due_date && task.current_due_date >= filters.due_from))
        && (!filters.due_to || Boolean(task.current_due_date && task.current_due_date <= filters.due_to))
        && (!filters.attention || task.is_overdue || task.acceptance_status === 'pending' || task.needs_clarification)
    })
    items = items.sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed') || (a.current_due_date || '').localeCompare(b.current_due_date || ''))
    const page = Math.max(1, filters.page || 1)
    const perPage = filters.per_page || 8
    return {
      items: structuredClone(items.slice((page - 1) * perPage, page * perPage)),
      total: items.length,
      page,
      per_page: perPage,
      pages: Math.max(1, Math.ceil(items.length / perPage)),
    }
  },
  async getTask(id: string): Promise<Task> {
    const task = visibleTasks().find((item) => item.id === id)
    if (!task) throw new Error('Задача не найдена или недоступна')
    return structuredClone(task)
  },
  async getTaskEvents(id: string): Promise<TaskEvent[]> {
    return structuredClone(getState().events.filter((event) => event.task_id === id).sort((a, b) => b.created_at.localeCompare(a.created_at)))
  },
  async startTask(id: string, version: number): Promise<Task> {
    return mutateTask(id, version, 'started', 'Задача переведена в работу', (task) => {
      if (task.status !== 'queued') throw new Error('Задачу можно взять в работу только из очереди')
      task.status = 'in_progress'
    })
  },
  async submitResult(id: string, payload: ResultPayload): Promise<Task> {
    return mutateTask(id, payload.version, 'result_submitted', 'Результат отправлен на приёмку', (task) => {
      if (task.status !== 'in_progress') throw new Error('Сначала возьмите задачу в работу')
      if (!payload.result.trim()) throw new Error('Добавьте описание результата')
      task.result = payload.result.trim()
      task.acceptance_status = 'pending'
      task.submitted_at = new Date().toISOString()
    })
  },
  async acceptTask(id: string, version: number): Promise<Task> {
    return mutateTask(id, version, 'accepted', 'Результат принят, задача выполнена', (task) => {
      if (task.acceptance_status !== 'pending') throw new Error('Нет результата, ожидающего приёмки')
      task.status = 'completed'
      task.acceptance_status = 'accepted'
      task.completed_at = new Date().toISOString()
    })
  },
  async returnTask(id: string, version: number, comment: string): Promise<Task> {
    return mutateTask(id, version, 'returned', `Результат возвращён на доработку: ${comment}`, (task) => {
      if (task.acceptance_status !== 'pending') throw new Error('Нет результата, ожидающего приёмки')
      task.status = 'in_progress'
      task.acceptance_status = 'returned'
      task.completed_at = null
    })
  },
  async changeDeadline(id: string, payload: DeadlinePayload): Promise<Task> {
    return mutateTask(id, payload.version, 'deadline_changed', `Срок перенесён на ${payload.new_due_date.split('-').reverse().join('.')}. Причина: ${payload.reason}`, (task) => {
      if (!payload.new_due_date || !payload.reason.trim()) throw new Error('Укажите новый срок и причину переноса')
      task.current_due_date = payload.new_due_date
    })
  },
  async listImports(): Promise<MeetingImport[]> {
    return structuredClone(getState().imports.sort((a, b) => b.created_at.localeCompare(a.created_at)))
  },
  async uploadProtocol(file: File): Promise<MeetingImport> {
    if (!file.name.toLowerCase().endsWith('.docx')) throw new Error('Поддерживаются только файлы DOCX')
    const importId = uid('import')
    const number = Math.max(...getState().meetings.map((meeting) => Number(meeting.number) || 0)) + 1
    const item: MeetingImport = {
      id: importId,
      meeting_id: null,
      file_name: file.name,
      status: 'needs_review',
      meeting_number: number,
      meeting_date: DEMO_DATE,
      meeting_topic: 'Новое совещание — тема требует проверки',
      created_at: new Date().toISOString(),
      error: null,
      drafts_count: 2,
    }
    getState().imports.push(item)
    getState().drafts.push(
      {
        id: uid('draft'), import_id: importId, source_number: 1,
        title: 'Подготовить план реализации решений совещания', raw_assignees: 'Волкова И. А.', raw_due_date: 'до 30.11.2026', current_due_date: '2026-11-30', assignee_ids: ['e5'], candidate_assignees: employees.filter((employee) => employee.id === 'e5'), needs_clarification: false, clarification_reason: null,
        source_excerpt: '1. Подготовить план реализации решений совещания. Ответственный: Волкова И. А. Срок: до 30.11.2026.',
      },
      {
        id: uid('draft'), import_id: importId, source_number: 2,
        title: 'Согласовать ответственных и сроки по материалам совещания', raw_assignees: 'Ответственный не распознан', raw_due_date: 'декабрь 2026', current_due_date: null, assignee_ids: [], candidate_assignees: employees.slice(0, 3), needs_clarification: true, clarification_reason: 'Укажите ответственного и точную дату завершения.',
        source_excerpt: '2. Согласовать ответственных и сроки по материалам совещания. Срок: декабрь 2026.',
      },
    )
    saveState()
    return item
  },
  async getDrafts(importId: string): Promise<TaskDraft[]> {
    return structuredClone(getState().drafts.filter((draft) => draft.import_id === importId))
  },
  async updateDraft(id: string, payload: Partial<TaskDraft>): Promise<TaskDraft> {
    const draft = getState().drafts.find((item) => item.id === id)
    if (!draft) throw new Error('Черновик не найден')
    Object.assign(draft, JSON.parse(JSON.stringify(payload)) as Partial<TaskDraft>)
    draft.needs_clarification = !draft.title.trim() || !draft.current_due_date || draft.assignee_ids.length === 0
    draft.clarification_reason = draft.needs_clarification ? 'Заполните формулировку, ответственных и точный срок.' : null
    saveState()
    return structuredClone(draft)
  },
  async publishImport(importId: string): Promise<void> {
    const current = getState()
    const item = current.imports.find((entry) => entry.id === importId)
    const drafts = current.drafts.filter((draft) => draft.import_id === importId)
    if (!item || !drafts.length) throw new Error('Импорт не найден')
    if (drafts.some((draft) => draft.needs_clarification)) throw new Error('Сначала устраните все уточнения')
    const meetingId = uid('meeting')
    const meeting: Meeting = {
      id: meetingId,
      number: item.meeting_number || 0,
      date: item.meeting_date || DEMO_DATE,
      topic: item.meeting_topic || 'Совещание',
      file_name: item.file_name,
      file_url: null,
      tasks_count: drafts.length,
    }
    current.meetings.push(meeting)
    drafts.forEach((draft) => {
      const task: Task = {
        id: uid('task'), meeting_id: meetingId, meeting_number: meeting.number, meeting_topic: meeting.topic,
        source_number: draft.source_number, title: draft.title, description: draft.title,
        status: 'queued', acceptance_status: 'not_submitted', initial_due_date: draft.current_due_date,
        current_due_date: draft.current_due_date, result: null, submitted_at: null, completed_at: null,
        needs_clarification: false, clarification_reason: null, is_overdue: false, is_due_soon: false, is_late: false,
        source_excerpt: draft.source_excerpt, source_file_url: null,
        assignees: current.employees.filter((employee) => draft.assignee_ids.includes(employee.id)), version: 1,
        created_at: new Date().toISOString(),
      }
      current.tasks.push(refreshFlags(task))
      current.events.push({ id: uid('event'), task_id: task.id, event_type: 'created', message: 'Задача создана из проверенного протокола', author_name: requireUser().name, created_at: new Date().toISOString() })
    })
    item.meeting_id = meetingId
    item.status = 'published'
    saveState()
  },
  async getAnalytics(): Promise<AnalyticsData> {
    const tasks = visibleTasks()
    const current = getState()
    const workloads: EmployeeWorkload[] = current.employees.map((employee) => {
      const assigned = tasks.filter((task) => task.assignees.some((assignee) => assignee.id === employee.id))
      return {
        employee,
        total: assigned.length,
        active: assigned.filter((task) => task.status !== 'completed').length,
        completed: assigned.filter((task) => task.status === 'completed').length,
        overdue: assigned.filter((task) => task.is_overdue).length,
        pending_acceptance: assigned.filter((task) => task.acceptance_status === 'pending').length,
        workload_confidence: 'preliminary' as const,
      }
    }).filter((item) => item.total > 0).sort((a, b) => b.active - a.active)
    return {
      summary: summarize(tasks),
      employees: workloads,
      meetings: current.meetings.map((meeting) => {
        const assigned = tasks.filter((task) => task.meeting_id === meeting.id)
        return {
          meeting_id: meeting.id,
          meeting_number: meeting.number,
          topic: meeting.topic,
          total: assigned.length,
          completed: assigned.filter((task) => task.status === 'completed').length,
          overdue: assigned.filter((task) => task.is_overdue).length,
        }
      }).filter((meeting) => meeting.total > 0),
      dynamics: [
        { period: '02–08.11', created: 0, completed: 0 },
        { period: '09–15.11', created: 0, completed: tasks.filter((task) => task.completed_at?.startsWith('2026-11-1')).length },
        { period: '16–22.11', created: 0, completed: tasks.filter((task) => task.completed_at?.startsWith('2026-11-2')).length },
        { period: '23–29.11', created: 0, completed: tasks.filter((task) => task.completed_at && task.completed_at > DEMO_NOW).length },
      ],
    }
  },
  async reset(): Promise<void> {
    state = initialState()
    saveState()
  },
}
