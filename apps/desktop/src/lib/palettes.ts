import type { Palette } from '@today-app/core'

export const PALETTES: Palette[] = [
  {
    name: 'Default',
    colors: [
      { background: '#E6F1FB', text: '#185FA5', accent: '#378ADD' },
      { background: '#E1F5EE', text: '#085041', accent: '#1D9E75' },
      { background: '#FAEEDA', text: '#854F0B', accent: '#EF9F27' },
      { background: '#EEEDFE', text: '#3C3489', accent: '#7F77DD' },
      { background: '#FAECE7', text: '#712B13', accent: '#D85A30' },
      { background: '#EAF3DE', text: '#3B6D11', accent: '#639922' },
      { background: '#FBEAF0', text: '#72243E', accent: '#D4537E' },
    ],
    notebookColors: ['#378ADD','#1D9E75','#EF9F27','#7F77DD','#D85A30','#639922','#D4537E','#60A5FA','#34D399','#FBBF24','#A78BFA','#F87171','#4ADE80','#FB7185','#94A3B8','#0891B2','#7C3AED','#DC2626','#059669','#D97706'],
    projectColors: ['#2563EB','#059669','#DC2626','#7C3AED','#D97706','#0891B2','#BE185D','#15803D','#9333EA','#EA580C'],
  },
  {
    name: 'Pastel',
    colors: [
      { background: '#F0F4FF', text: '#3D52A0', accent: '#7B97D3' },
      { background: '#F0FFF4', text: '#276749', accent: '#68B98A' },
      { background: '#FFFBEB', text: '#92600A', accent: '#F3B846' },
      { background: '#FAF5FF', text: '#6B21A8', accent: '#C084FC' },
      { background: '#FFF1F2', text: '#9F1239', accent: '#FB7185' },
      { background: '#F0FDFA', text: '#115E59', accent: '#2DD4BF' },
      { background: '#FFF7ED', text: '#9A3412', accent: '#FB923C' },
    ],
    notebookColors: ['#7B97D3','#68B98A','#F3B846','#C084FC','#FB7185','#2DD4BF','#FB923C','#93C5FD','#6EE7B7','#FDE68A','#DDD6FE','#FECACA','#A7F3D0','#FED7AA','#E2E8F0','#BAE6FD','#EDE9FE','#FECACA','#BBF7D0','#FEF3C7'],
    projectColors: ['#7B97D3','#68B98A','#FB7185','#C084FC','#F3B846','#2DD4BF','#FB923C','#93C5FD','#DDD6FE','#FDE68A'],
  },
  {
    name: 'Bold',
    colors: [
      { background: '#DBEAFE', text: '#1E3A8A', accent: '#1D4ED8' },
      { background: '#D1FAE5', text: '#064E3B', accent: '#059669' },
      { background: '#FEF3C7', text: '#78350F', accent: '#D97706' },
      { background: '#EDE9FE', text: '#4C1D95', accent: '#7C3AED' },
      { background: '#FEE2E2', text: '#7F1D1D', accent: '#DC2626' },
      { background: '#DCFCE7', text: '#14532D', accent: '#16A34A' },
      { background: '#FCE7F3', text: '#701A75', accent: '#DB2777' },
    ],
    notebookColors: ['#1D4ED8','#059669','#D97706','#7C3AED','#DC2626','#16A34A','#DB2777','#2563EB','#047857','#B45309','#6D28D9','#B91C1C','#15803D','#BE185D','#0284C7','#7C3AED','#D97706','#DC2626','#059669','#D97706'],
    projectColors: ['#1D4ED8','#059669','#DC2626','#7C3AED','#D97706','#16A34A','#DB2777','#0284C7','#6D28D9','#B45309'],
  },
  {
    name: 'Earth',
    colors: [
      { background: '#F5EFE6', text: '#5C3D11', accent: '#A0522D' },
      { background: '#EEF2E6', text: '#2D4A1E', accent: '#5C8C3E' },
      { background: '#FBF0E4', text: '#6B3C10', accent: '#C2884A' },
      { background: '#EAE7E0', text: '#3D3730', accent: '#7A6E64' },
      { background: '#F7EDEA', text: '#6B2A20', accent: '#B85C4A' },
      { background: '#E8EEE0', text: '#3A4A28', accent: '#6E8C5A' },
      { background: '#F3EEE8', text: '#5A4030', accent: '#9A7A64' },
    ],
    notebookColors: ['#A0522D','#5C8C3E','#C2884A','#7A6E64','#B85C4A','#6E8C5A','#9A7A64','#8B5E3C','#4A7A4A','#D4956A','#6B6B5E','#C47A6A','#7A9A6A','#A08878','#7B4F2E','#5A7A4A','#B8784A','#88706A','#A86A58','#6A8A5A'],
    projectColors: ['#A0522D','#5C8C3E','#B85C4A','#7A6E64','#C2884A','#6E8C5A','#9A7A64','#8B5E3C','#4A7A4A','#D4956A'],
  },
]

export const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']
export const DNAMES_ALL = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']
export const SOW_NAMES = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
