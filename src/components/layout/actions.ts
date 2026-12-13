import {
  CalendarDays,
  Car,
  CircleHelp,
  Download,
  FileSpreadsheet,
  Fuel,
  HandCoins,
  PiggyBank,
  ShoppingBag,
  Target,
  Wallet,
  type LucideIcon,
} from 'lucide-react'

export type ActionId =
  | 'addVar'
  | 'addGas'
  | 'addUber'
  | 'addFixed'
  | 'addExtra'
  | 'addGoal'
  | 'dep'
  | 'salary'
  | 'carCfg'
  | 'export'
  | 'icsDlg'
  | 'backup'
  | 'help'

export interface Action {
  id: ActionId
  label: string
  icon: LucideIcon
  color: string
}

export const ACTIONS: Record<ActionId, Action> = {
  addVar: { id: 'addVar', label: 'Gasto', icon: ShoppingBag, color: '#f97316' },
  addGas: { id: 'addGas', label: 'Abastecimento', icon: Fuel, color: '#f59e0b' },
  addUber: { id: 'addUber', label: 'Ganho Uber', icon: HandCoins, color: '#22c55e' },
  addFixed: { id: 'addFixed', label: 'Conta do mês', icon: CalendarDays, color: '#3b82f6' },
  addExtra: { id: 'addExtra', label: 'Renda extra', icon: Wallet, color: '#14b8a6' },
  addGoal: { id: 'addGoal', label: 'Meta', icon: Target, color: '#8b5cf6' },
  dep: { id: 'dep', label: 'Guardar', icon: PiggyBank, color: '#8b5cf6' },
  salary: { id: 'salary', label: 'Salário', icon: HandCoins, color: '#22c55e' },
  carCfg: { id: 'carCfg', label: 'Dados do carro', icon: Car, color: '#475569' },
  export: {
    id: 'export',
    label: 'Exportar mês para planilha',
    icon: FileSpreadsheet,
    color: '#16a34a',
  },
  icsDlg: { id: 'icsDlg', label: 'Avisos no Calendário', icon: CalendarDays, color: '#e11d48' },
  backup: { id: 'backup', label: 'Backup e restaurar', icon: Download, color: '#64748b' },
  help: { id: 'help', label: 'Como usar', icon: CircleHelp, color: '#0ea5e9' },
}
