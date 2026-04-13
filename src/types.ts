export interface Task {
  id: string;
  name: string;
  targetMinutes: number;
  spentSeconds: number;
  completed: boolean;
  stars: number;
  category: string;
  priority: 'high' | 'medium' | 'low';
  lastResetDate?: string;
  type?: 'task' | 'book' | 'movie';
  taskType?: 'mandatory' | 'rotation';
}

export interface Reward {
  id: string;
  name: string;
  costStars: number;
  icon: string;
}

export interface DailyStats {
  date: string; // YYYY-MM-DD
  totalSeconds: number;
  tasksCompleted: number;
}

export interface UserState {
  totalStars: number;
  tasks: Task[];
  rewards: Reward[];
  stats: DailyStats[];
}
