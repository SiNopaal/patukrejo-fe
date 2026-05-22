interface AuthContextType {
  accessToken: string | null;

  login: (token: string) => void;
  logout: () => void;
  loading: boolean;
}

type StatusEnum = 'PENDING' | 'VERIFIED' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'DECLINED';

interface ReportProgress {
  id: number;
  reportId: number;
  status: StatusEnum | string;
  rencanaAksi: string;
  catatan?: string;
  progressDate: string;
  createdAt: string;
}

interface Report {
  id: number;
  namaLengkap: string;
  NIK: string;
  title: string;
  description: string;
  coordinates: string;
  files: string[];
  status: StatusEnum | string;
  createdAt: string;
  response?: string;
  progresses?: ReportProgress[];
}

interface DeathRecord {
  id: number
  nama: string
  tanggal_lahir: string
  tanggal_kematian: string
  alamat: string
  jumlah_keluarga: string
  keterangan: string
  foto: string
  createdAt: string
  updatedAt: string
}

interface News {
  id: number;
  title: string;
  imageArticle: string;
  bodyArticle: string;
  
}

interface StatsResponse {
  arsipKematian: { count: number }
  articles: { count: number }
  reports: {
    all: number
    pending: number
    inProgress: number
    completed: number
  }
}

interface SliderContent {
  id: number;
  imageSlider: string;
  createdAt: string;
}