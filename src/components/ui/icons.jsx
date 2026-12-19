import {
  FaWallet, FaChartBar, FaFileInvoice, FaBriefcase, FaBook, FaCog, FaPaw, FaHeadset, FaUniversity, FaStickyNote, FaCar, FaMobileAlt, FaNetworkWired, FaGraduationCap,
  FaHtml5, FaCss3Alt, FaReact, FaNodeJs, FaGitAlt, FaJava, FaAngular, FaPython, FaVuejs, FaDatabase, FaCode,
  FaFileExcel, FaFileWord, FaFilePowerpoint, FaDocker, FaFigma, FaGithub, FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, FaPhone,
} from 'react-icons/fa'
import { SiJavascript, SiMongodb, SiMysql, SiTypescript, SiPostman, SiVite, SiSwagger, SiJupyter, SiTailwindcss, SiExpress, SiFramer } from 'react-icons/si'
import { DiDotnet } from 'react-icons/di'

export const PROJECT_ICONS = {
  wallet: FaWallet, chart: FaChartBar, invoice: FaFileInvoice, briefcase: FaBriefcase, book: FaBook,
  cog: FaCog, paw: FaPaw, headset: FaHeadset, bank: FaUniversity, note: FaStickyNote,
  car: FaCar, mobile: FaMobileAlt, network: FaNetworkWired, cap: FaGraduationCap,
}

export const SKILL_ICONS = {
  html: FaHtml5, css: FaCss3Alt, js: SiJavascript, react: FaReact, angular: FaAngular, vue: FaVuejs, ts: SiTypescript,
  node: FaNodeJs, java: FaJava, dotnet: DiDotnet, python: FaPython, mongo: SiMongodb, mysql: SiMysql, db: FaDatabase,
  git: FaGitAlt, postman: SiPostman, vite: SiVite, swagger: SiSwagger, jupyter: SiJupyter, code: FaCode,
  excel: FaFileExcel, word: FaFileWord, ppt: FaFilePowerpoint,
  tailwind: SiTailwindcss, framer: SiFramer, express: SiExpress, docker: FaDocker, figma: FaFigma,
}

// Color de marca de cada tecnología (aclarado cuando el oficial no se lee sobre negro)
export const SKILL_COLORS = {
  html: '#E34F26', css: '#2F7BF5', js: '#F7DF1E', react: '#61DAFB', angular: '#E5243B', vue: '#42B883', ts: '#3D8BEB',
  node: '#6CC24A', java: '#F89820', dotnet: '#A47BD8', python: '#4B8BBE', mongo: '#4DB33D', mysql: '#4C9BD0', db: '#E0473A',
  git: '#F05032', postman: '#FF6C37', vite: '#8A6CFF', swagger: '#85EA2D', jupyter: '#F37626', code: '#23A9F2',
  excel: '#33C481', word: '#4A8FE7', ppt: '#E3602F',
  tailwind: '#38BDF8', framer: '#4D8DFF', express: '#E9E9E9', docker: '#2496ED', figma: '#F24E1E',
}

export { FaDocker, FaFigma, FaGithub, FaInstagram, FaFacebook, FaWhatsapp, FaEnvelope, FaPhone }

export const Arrow = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)
export const ArrowUR = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M7 17L17 7M9 7h8v8" stroke="currentColor" strokeWidth="1.6" />
  </svg>
)

// Color de marca por nombre de tecnología (chips de proyectos)
export const TECH_COLORS = {
  Java: '#F89820', 'Spring Boot': '#6DB33F', MySQL: '#4C9BD0', 'REST API': '#FF6C37', Python: '#4B8BBE',
  Pandas: '#8C7BFF', NumPy: '#4DABCF', Matplotlib: '#3F8FC4', Jupyter: '#F37626', HTML: '#E34F26', CSS: '#2F7BF5',
  JavaScript: '#F7DF1E', React: '#61DAFB', TypeScript: '#3D8BEB', 'Node.js': '#6CC24A',
  Vite: '#A855F7', Astro: '#FF5D01', 'three.js': '#E9E9E9', 'Canvas 2D': '#FF6B35', PostgreSQL: '#4F8CC9', Electron: '#47848F',
  Kotlin: '#7F52FF', Angular: '#DD0031', SCSS: '#CF649A', Android: '#3DDC84', Firebase: '#FFCA28', 'Google Maps': '#34A853',
  Ansible: '#EE0000', Docker: '#2496ED', Jenkins: '#D24939',
}
export const techColor = (t) => TECH_COLORS[t] || '#c9bfb2'

// Chispa de cuatro puntas (sigilo Iskra)
export const Spark = ({ size = 16, className }) => (
  <svg className={className} width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
    <path d="M50 4 58 42 96 50 58 58 50 96 42 58 4 50 42 42Z" fill="currentColor" />
  </svg>
)
