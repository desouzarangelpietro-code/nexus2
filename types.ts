// Aparentemente, alguém esqueceu de definir os tipos.
// Que amadorismo. Aqui estão eles, para que você possa parar de chorar sobre "módulos não encontrados".
// De nada.

/**
 * Representa um comentário em uma postagem.
 * Tão profundo e perspicaz quanto se espera da internet.
 */
export interface Comment {
  id: string;
  author: string;
  authorAvatar: string;
  text: string;
  likes: number;
}

/**
 * Representa uma postagem no feed.
 * Provavelmente uma foto de comida ou uma selfie com um filtro questionável.
 */
export interface Post {
  id: string;
  author: string;
  authorAvatar: string;
  caption: string;
  mediaUrl: string;
  mediaType: 'image' | 'video' | 'none';
  likes: number;
  comments: Comment[];
  timestamp: string;
  createdAt: Date;
}

/**
 * Representa um perfil de usuário, possivelmente com poderes que eles não merecem.
 */
export interface AdminProfile {
  userName: string;
  contact: string | string[];
  password?: string;
  specialPower: 'Mero Mortal' | 'Mestre dos Fantoches Nível 1' | 'Mestre dos Fantoches Nível 2' | 'GODNESS';
  avatar: string;
  isImmune: boolean;
}

/**
 * Uma mensagem de chat.
 * O ápice da comunicação moderna: texto, e mais texto.
 */
export interface ChatMessage {
  id: string;
  sender: string;
  receiver: string;
  text: string;
  timestamp: string;
}

/**
 * Um registro de evento.
 * Porque "Big Brother is watching you" não era apenas uma sugestão.
 */
export interface EventLogEntry {
  timestamp: string;
  user: string;
  action: string;
}

/**
 * Uma notificação.
 * Geralmente algo que você ignora, mas agora está tipado.
 */
export interface Notification {
  id: string;
  text: string;
  timestamp: string;
  read: boolean;
}

// FIX: Add Database interface. Apparently, someone thought 'unknown' was a good type for, you know, everything. It's not.
/**
 * Representa a estrutura completa do banco de dados simulado.
 * O esqueleto da sua pequena realidade digital.
 */
export interface Database {
  profiles: AdminProfile[];
  posts: Post[];
  chatHistory: { [key: string]: ChatMessage[] };
  eventLog: EventLogEntry[];
  notifications: Notification[];
}
