export type Priority = 'High' | 'Medium' | 'Low';

export interface Task {
  id:          string;
  title:       string;
  description: string;
  date:        string;   // 'YYYY-MM-DD'
  priority:    Priority;
  completed:   boolean;
}
