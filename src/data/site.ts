// Conteúdo do portfólio em um só lugar. Edite aqui para atualizar o site.

export const profile = {
  name: 'David Anderson',
  fullName: 'David Anderson Sousa Gomes',
  handle: 'DevADOBAN',
  role: 'Desenvolvedor Fullstack & QA',
  location: 'Fortaleza, CE',
  email: 'davedanderson004@gmail.com',
  avatar: 'https://avatars.githubusercontent.com/u/113944699?v=4',
  cv: 'David Anderson Sousa Gomes.pdf',
  startedCoding: 2022,
  roles: ['Fullstack', 'QA & Testes', 'de APIs', 'focado em Segurança'],
  links: {
    github: 'https://github.com/DevADOBAN',
    linkedin: 'https://www.linkedin.com/in/david-anderson-418ab1170',
    x: 'https://twitter.com/AD0Ban',
  },
} as const;

export interface TimelineItem {
  period: string;
  title: string;
  org: string;
  text: string;
}

export const experience: TimelineItem[] = [
  {
    period: '08/2025 · atual',
    title: 'Instrutor Jr.',
    org: 'Centerlid',
    text: 'Aulas de informática, desenvolvimento web, design gráfico, pacote Office, manutenção de computadores e segurança da informação. Organização de conteúdo e uso do AVA.',
  },
  {
    period: '09/2023 · 06/2025',
    title: 'Agente de Atendimento',
    org: 'Concentrix',
    text: 'Central de atendimento do Mercado Livre: retenção, qualidade e análise de histórico com CRM e Excel. Superação de metas de satisfação.',
  },
  {
    period: '06/2023 · 09/2023',
    title: 'Programador',
    org: 'Cfx.re',
    text: 'Scripts em Lua, banco de dados e gerenciamento de servidor de jogo.',
  },
];

export const education: TimelineItem[] = [
  {
    period: '09/2025 · 10/2025',
    title: 'Introdução ao Pentest na Prática',
    org: 'Desec',
    text: 'Fuzzing, spidering, brute force web, mapeamento de entry points, vulnerabilidades e relatório profissional.',
  },
  {
    period: '2022 · 2025',
    title: 'Análise e Desenvolvimento de Sistemas',
    org: 'Estácio',
    text: 'Estrutura de dados, Python, computação em nuvem, segurança cibernética, engenharia de usabilidade e IoT.',
  },
];

export type SkillCategory = 'front' | 'back' | 'data' | 'qa' | 'ops';

export const skillCategories: { id: SkillCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'front', label: 'Front-end' },
  { id: 'back', label: 'Back-end' },
  { id: 'data', label: 'Dados' },
  { id: 'qa', label: 'QA & Segurança' },
  { id: 'ops', label: 'Ferramentas & Observabilidade' },
];

const DEVICON = 'https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons';
const icon = (name: string, variant = 'original') => `${DEVICON}/${name}/${name}-${variant}.svg`;

export interface Skill {
  name: string;
  cat: SkillCategory;
  /** URL de logo (Devicon) ou nome de um ícone do sprite interno */
  icon: string;
  /** logos pretos que precisam ser invertidos no fundo escuro */
  invert?: boolean;
}

export const skills: Skill[] = [
  { name: 'JavaScript', cat: 'front', icon: icon('javascript') },
  { name: 'React', cat: 'front', icon: icon('react') },
  { name: 'HTML5', cat: 'front', icon: icon('html5') },
  { name: 'CSS3', cat: 'front', icon: icon('css3') },

  { name: 'Python', cat: 'back', icon: icon('python') },
  { name: 'Flask', cat: 'back', icon: icon('flask'), invert: true },
  { name: 'Node.js', cat: 'back', icon: icon('nodejs') },
  { name: 'PHP', cat: 'back', icon: icon('php') },
  { name: 'Rust', cat: 'back', icon: icon('rust'), invert: true },
  { name: 'Java', cat: 'back', icon: icon('java') },
  { name: 'C', cat: 'back', icon: icon('c') },
  { name: 'Lua', cat: 'back', icon: icon('lua') },

  { name: 'SQL / MySQL', cat: 'data', icon: icon('mysql') },
  { name: 'SQLite', cat: 'data', icon: icon('sqlite') },
  { name: 'DBeaver', cat: 'data', icon: icon('dbeaver') },
  { name: 'Power BI', cat: 'data', icon: 'chart' },

  { name: 'Selenium', cat: 'qa', icon: icon('selenium') },
  { name: 'Pytest', cat: 'qa', icon: icon('pytest') },
  { name: 'Postman', cat: 'qa', icon: icon('postman') },
  { name: 'Pentest / Kali', cat: 'qa', icon: 'shield' },

  { name: 'Grafana', cat: 'ops', icon: icon('grafana') },
  { name: 'Leitura de logs', cat: 'ops', icon: 'logs' },
  { name: 'Git', cat: 'ops', icon: icon('git') },
  { name: 'GitHub', cat: 'ops', icon: icon('github'), invert: true },
  { name: 'Linux', cat: 'ops', icon: 'terminal' }, // o logo oficial do Linux pesa ~190 KB
  { name: 'Bash', cat: 'ops', icon: icon('bash'), invert: true },
];

export interface Project {
  repo: string;
  title: string;
  badge: string;
  image: string;
  imageAlt: string;
  width: number;
  height: number;
  /** imagens muito largas aparecem inteiras em vez de cortadas */
  contain?: boolean;
  text: string;
  tags: string[];
  demo?: string;
}

export const featured: Project[] = [
  {
    repo: 'Taskhub',
    title: 'TaskHub',
    badge: 'Full-stack',
    image: 'img/taskhub.png',
    imageAlt: 'Página inicial do TaskHub',
    width: 729,
    height: 632,
    text: 'Gerenciador de tarefas completo: API REST com autenticação JWT, banco relacional com ORM, interface responsiva e testes automatizados de API e de interface.',
    tags: ['Python', 'Flask', 'SQLAlchemy', 'Pytest', 'Selenium'],
  },
  {
    repo: 'Fortal-T.I',
    title: 'Fortaleza & Ceará Tech',
    badge: 'Comunidade',
    image: 'img/fortal.png',
    imageAlt: 'Cabeçalho do guia Fortaleza & Ceará Tech',
    width: 711,
    height: 137,
    contain: true,
    text: 'Lista curada de empresas, eventos, comunidades e recursos de tecnologia do Ceará, para quem está começando, buscando emprego ou querendo fazer networking na região.',
    tags: ['Open source', 'Markdown', 'Curadoria'],
  },
  {
    repo: 'Linktree',
    title: 'Linktree',
    badge: 'Front-end',
    image: 'img/linktree.png',
    imageAlt: 'Página de links do D.Anderson',
    width: 361,
    height: 465,
    text: 'Página de links responsiva com alternância de tema claro e escuro e efeito de chuva pixelada animada no fundo.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    demo: 'https://devadoban.github.io/Linktree/',
  },
];

/** Tecnologias usadas para construir este site, mostradas no rodapé. */
export const builtWith = ['Astro', 'TypeScript', 'Tailwind CSS', 'Rust → WebAssembly', 'Python', 'Playwright'];
