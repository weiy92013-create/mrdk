import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen,
  Film,
  Languages,
  Timer, 
  Star, 
  Trophy, 
  Settings, 
  Plus, 
  Play, 
  Pause, 
  CheckCircle2, 
  BarChart3, 
  Gift, 
  Trash2, 
  Edit3,
  Clock,
  Calendar as CalendarIcon
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Task, Reward, DailyStats, UserState } from './types';

const INITIAL_TASKS: Task[] = [
  { id: '1', name: '数学作业', targetMinutes: 20, spentSeconds: 0, completed: false, stars: 5, category: '学习', priority: 'high', type: 'task', taskType: 'mandatory' },
  { id: '2', name: '语文朗读', targetMinutes: 15, spentSeconds: 0, completed: false, stars: 3, category: '学习', priority: 'medium', type: 'task', taskType: 'mandatory' },
  { id: '3', name: '英语单词', targetMinutes: 10, spentSeconds: 0, completed: false, stars: 2, category: '学习', priority: 'medium', type: 'task', taskType: 'rotation' },
  { id: '4', name: '课外阅读', targetMinutes: 30, spentSeconds: 0, completed: false, stars: 5, category: '兴趣', priority: 'low', type: 'task', taskType: 'rotation' },
];

const INITIAL_BOOKS: Task[] = [
  { id: 'b1', name: '《西游记》', targetMinutes: 30, spentSeconds: 0, completed: false, stars: 5, category: '中文书单', priority: 'medium', type: 'book' },
  { id: 'b2', name: 'Harry Potter', targetMinutes: 30, spentSeconds: 0, completed: false, stars: 5, category: '英文书单', priority: 'medium', type: 'book' },
];

const INITIAL_MOVIES: Task[] = [
  { id: 'm1', name: '《地球脉动》', targetMinutes: 50, spentSeconds: 0, completed: false, stars: 10, category: '纪录片', priority: 'low', type: 'movie' },
];

const INITIAL_REWARDS: Reward[] = [
  { id: '1', name: '看动画片30分钟', costStars: 20, icon: '📺' },
  { id: '2', name: '吃一个冰淇淋', costStars: 50, icon: '🍦' },
  { id: '3', name: '买一个新玩具', costStars: 200, icon: '🧸' },
  { id: '4', name: '周末去游乐园', costStars: 500, icon: '🎡' },
];

export default function App() {
  const [userState, setUserState] = useState<UserState>(() => {
    const saved = localStorage.getItem('yuan_yuan_plan');
    const today = format(new Date(), 'yyyy-MM-dd');
    
    if (saved) {
      return JSON.parse(saved) as UserState;
    }
    
    return {
      totalStars: 0,
      tasks: [
        ...INITIAL_TASKS.map(t => ({ ...t, lastResetDate: today })),
        ...INITIAL_BOOKS.map(t => ({ ...t, lastResetDate: today })),
        ...INITIAL_MOVIES.map(t => ({ ...t, lastResetDate: today }))
      ],
      rewards: INITIAL_REWARDS,
      stats: []
    };
  });

  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem('yuan_yuan_plan', JSON.stringify(userState));
  }, [userState]);

  // Timer Logic
  useEffect(() => {
    if (activeTaskId) {
      timerRef.current = setInterval(() => {
        setUserState(prev => {
          const newTasks = prev.tasks.map(t => {
            if (t.id === activeTaskId && !t.completed) {
              return { ...t, spentSeconds: t.spentSeconds + 1 };
            }
            return t;
          });
          
          // Update daily stats
          const today = format(new Date(), 'yyyy-MM-dd');
          const existingStatIndex = prev.stats.findIndex(s => s.date === today);
          const newStats = [...prev.stats];
          
          if (existingStatIndex >= 0) {
            newStats[existingStatIndex] = {
              ...newStats[existingStatIndex],
              totalSeconds: newStats[existingStatIndex].totalSeconds + 1
            };
          } else {
            newStats.push({ date: today, totalSeconds: 1, tasksCompleted: 0 });
          }

          return { ...prev, tasks: newTasks, stats: newStats };
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeTaskId]);

  const handleToggleTask = (id: string) => {
    setUserState(prev => {
      const task = prev.tasks.find(t => t.id === id);
      if (!task) return prev;

      const isCompleting = !task.completed;
      const newTasks = prev.tasks.map(t => 
        t.id === id ? { ...t, completed: isCompleting } : t
      );

      const today = format(new Date(), 'yyyy-MM-dd');
      const existingStatIndex = prev.stats.findIndex(s => s.date === today);
      let newStats = [...prev.stats];
      
      if (existingStatIndex >= 0) {
        newStats[existingStatIndex] = {
          ...newStats[existingStatIndex],
          tasksCompleted: newStats[existingStatIndex].tasksCompleted + (isCompleting ? 1 : -1)
        };
      } else {
        newStats.push({ date: today, totalSeconds: 0, tasksCompleted: isCompleting ? 1 : 0 });
      }

      if (isCompleting) {
        toast.success(`太棒了！获得了 ${task.stars} 颗星星！`, {
          icon: <Star className="text-yellow-400 fill-yellow-400" />
        });
      }

      return {
        ...prev,
        tasks: newTasks,
        totalStars: prev.totalStars + (isCompleting ? task.stars : -task.stars),
        stats: newStats
      };
    });
    if (activeTaskId === id) setActiveTaskId(null);
  };

  const handleAddTask = (task: Omit<Task, 'id' | 'spentSeconds' | 'completed'> & { type?: 'task' | 'book' | 'movie', taskType?: 'mandatory' | 'rotation' }) => {
    const today = format(new Date(), 'yyyy-MM-dd');
    const newTask: Task = {
      ...task,
      id: Math.random().toString(36).substr(2, 9),
      spentSeconds: 0,
      completed: false,
      lastResetDate: today,
      type: task.type || 'task',
      taskType: task.taskType || 'mandatory'
    };
    setUserState(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }));
    toast.success('添加成功！');
  };

  const handleDeleteTask = (id: string) => {
    setUserState(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }));
    if (activeTaskId === id) setActiveTaskId(null);
    toast.info('任务已删除');
  };

  const handleUpdateTask = (id: string, updates: Partial<Task>) => {
    setUserState(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, ...updates } : t)
    }));
    toast.success('任务已更新');
  };

  const handleAddReward = (reward: Omit<Reward, 'id'>) => {
    const newReward: Reward = {
      ...reward,
      id: Math.random().toString(36).substr(2, 9)
    };
    setUserState(prev => ({ ...prev, rewards: [...prev.rewards, newReward] }));
    toast.success('新奖励添加成功！');
  };

  const handleDeleteReward = (id: string) => {
    setUserState(prev => ({ ...prev, rewards: prev.rewards.filter(r => r.id !== id) }));
    toast.info('奖励已删除');
  };

  const handleRedeemReward = (reward: Reward) => {
    if (userState.totalStars >= reward.costStars) {
      setUserState(prev => ({ ...prev, totalStars: prev.totalStars - reward.costStars }));
      toast.success(`兑换成功！快去享受 ${reward.name} 吧！`, {
        icon: <span>{reward.icon}</span>
      });
    } else {
      toast.error('星星不够哦，继续加油！');
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-screen pb-20 font-sans">
      <Toaster position="top-center" />
      
      {/* Header */}
      <header className="bg-primary p-6 rounded-b-[40px] shadow-lg text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Star size={120} className="fill-white" />
        </div>
        <div className="relative z-10 flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">源源的每日学习计划</h1>
            <p className="text-primary-foreground/80 mt-1 flex items-center gap-2">
              <CalendarIcon size={16} />
              {format(new Date(), 'yyyy年MM月dd日')}
            </p>
          </div>
          <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 border border-white/30">
            <Star className="text-yellow-300 fill-yellow-300" size={24} />
            <span className="text-2xl font-bold">{userState.totalStars}</span>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-6">
        <Tabs defaultValue="plan" className="w-full">
          <TabsList className="grid grid-cols-5 w-full h-16 bg-white/50 backdrop-blur-md rounded-full p-1 shadow-sm border border-white/50 mb-8">
            <TabsTrigger value="plan" className="rounded-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all text-xs sm:text-sm font-medium">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <CheckCircle2 size={16} />
                <span>每日计划</span>
              </div>
            </TabsTrigger>
            <TabsTrigger value="books" className="rounded-full data-[state=active]:bg-blue-500 data-[state=active]:text-white transition-all text-xs sm:text-sm font-medium">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <BookOpen size={16} />
                <span>书单</span>
              </div>
            </TabsTrigger>
            <TabsTrigger value="movies" className="rounded-full data-[state=active]:bg-purple-500 data-[state=active]:text-white transition-all text-xs sm:text-sm font-medium">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <Film size={16} />
                <span>影视</span>
              </div>
            </TabsTrigger>
            <TabsTrigger value="stats" className="rounded-full data-[state=active]:bg-secondary data-[state=active]:text-secondary-foreground transition-all text-xs sm:text-sm font-medium">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <BarChart3 size={16} />
                <span>统计</span>
              </div>
            </TabsTrigger>
            <TabsTrigger value="rewards" className="rounded-full data-[state=active]:bg-accent data-[state=active]:text-accent-foreground transition-all text-xs sm:text-sm font-medium">
              <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-2">
                <Gift size={16} />
                <span>奖励</span>
              </div>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="plan" className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-gray-800">今日任务</h2>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full border-primary text-primary hover:bg-primary/10"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Settings size={18} className="mr-1" />
                  {isEditing ? '完成编辑' : '管理任务'}
                </Button>
                {isEditing && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="rounded-full border-red-400 text-red-400 hover:bg-red-50"
                      >
                        重置今日进度
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-[32px]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>确定要重置吗？</AlertDialogTitle>
                        <AlertDialogDescription>
                          这会清除今天所有的任务计时和完成状态，但不会删除任务。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel variant="outline" size="default" className="rounded-full">取消</AlertDialogCancel>
                        <AlertDialogAction 
                          className="rounded-full bg-red-500 hover:bg-red-600"
                          onClick={() => {
                            setUserState(prev => ({
                              ...prev,
                              tasks: prev.tasks.map(t => t.type === 'task' ? { ...t, spentSeconds: 0, completed: false } : t)
                            }));
                            toast.info('今日进度已重置');
                          }}
                        >
                          确认重置
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <AddTaskDialog onAdd={handleAddTask} type="task" />
              </div>
            </div>

            <div className="space-y-8">
              {/* Mandatory Tasks Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <div className="w-1 h-6 bg-red-500 rounded-full" />
                  <h3 className="text-lg font-bold text-gray-700">必做任务</h3>
                  <Badge variant="outline" className="text-red-500 border-red-200 bg-red-50">每日必达</Badge>
                </div>
                <div className="grid gap-4">
                  <AnimatePresence mode="popLayout">
                    {[...userState.tasks]
                      .filter(t => (t.type === 'task' || !t.type) && (t.taskType === 'mandatory' || !t.taskType))
                      .sort((a, b) => {
                        const priorityMap = { high: 3, medium: 2, low: 1 };
                        return priorityMap[b.priority] - priorityMap[a.priority];
                      })
                      .map((task) => (
                        <TaskItem 
                          key={task.id} 
                          task={task} 
                          activeTaskId={activeTaskId} 
                          setActiveTaskId={setActiveTaskId}
                          handleToggleTask={handleToggleTask}
                          isEditing={isEditing}
                          handleUpdateTask={handleUpdateTask}
                          handleDeleteTask={handleDeleteTask}
                          formatTime={formatTime}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </section>

              {/* Rotation Tasks Section */}
              <section className="space-y-4">
                <div className="flex items-center gap-2 px-2">
                  <div className="w-1 h-6 bg-blue-500 rounded-full" />
                  <h3 className="text-lg font-bold text-gray-700">轮换学习</h3>
                  <Badge variant="outline" className="text-blue-500 border-blue-200 bg-blue-50">灵活安排</Badge>
                </div>
                <div className="grid gap-4">
                  <AnimatePresence mode="popLayout">
                    {[...userState.tasks]
                      .filter(t => (t.type === 'task' || !t.type) && t.taskType === 'rotation')
                      .sort((a, b) => {
                        const priorityMap = { high: 3, medium: 2, low: 1 };
                        return priorityMap[b.priority] - priorityMap[a.priority];
                      })
                      .map((task) => (
                        <TaskItem 
                          key={task.id} 
                          task={task} 
                          activeTaskId={activeTaskId} 
                          setActiveTaskId={setActiveTaskId}
                          handleToggleTask={handleToggleTask}
                          isEditing={isEditing}
                          handleUpdateTask={handleUpdateTask}
                          handleDeleteTask={handleDeleteTask}
                          formatTime={formatTime}
                        />
                      ))}
                  </AnimatePresence>
                </div>
              </section>
            </div>
          </TabsContent>

          <TabsContent value="books" className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-gray-800">我的书单</h2>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full border-blue-500 text-blue-500 hover:bg-blue-50"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Settings size={18} className="mr-1" />
                  {isEditing ? '完成编辑' : '管理书单'}
                </Button>
                <AddTaskDialog onAdd={handleAddTask} type="book" title="添加书籍" />
              </div>
            </div>
            <div className="grid gap-4">
              <AnimatePresence mode="popLayout">
                {[...userState.tasks]
                  .filter(t => t.type === 'book')
                  .map((task) => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      activeTaskId={activeTaskId} 
                      setActiveTaskId={setActiveTaskId}
                      handleToggleTask={handleToggleTask}
                      isEditing={isEditing}
                      handleUpdateTask={handleUpdateTask}
                      handleDeleteTask={handleDeleteTask}
                      formatTime={formatTime}
                    />
                  ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="movies" className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-gray-800">影视/纪录片</h2>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full border-purple-500 text-purple-500 hover:bg-purple-50"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Settings size={18} className="mr-1" />
                  {isEditing ? '完成编辑' : '管理影视'}
                </Button>
                <AddTaskDialog onAdd={handleAddTask} type="movie" title="添加影视" />
              </div>
            </div>
            <div className="grid gap-4">
              <AnimatePresence mode="popLayout">
                {[...userState.tasks]
                  .filter(t => t.type === 'movie')
                  .map((task) => (
                    <TaskItem 
                      key={task.id} 
                      task={task} 
                      activeTaskId={activeTaskId} 
                      setActiveTaskId={setActiveTaskId}
                      handleToggleTask={handleToggleTask}
                      isEditing={isEditing}
                      handleUpdateTask={handleUpdateTask}
                      handleDeleteTask={handleDeleteTask}
                      formatTime={formatTime}
                    />
                  ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="stats" className="space-y-6">
            <Card className="child-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="text-secondary-foreground" />
                  最近7天学习时长 (分钟)
                </CardTitle>
              </CardHeader>
              <CardContent className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userState.stats.slice(-7)}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(val) => format(new Date(val), 'MM/dd')}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#888', fontSize: 12 }}
                    />
                    <YAxis 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#888', fontSize: 12 }}
                      tickFormatter={(val) => `${Math.round(val / 60)}`}
                    />
                    <Tooltip 
                      cursor={{ fill: '#f0f9ff' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                      formatter={(val: number) => [`${Math.round(val / 60)} 分钟`, '学习时长']}
                    />
                    <Bar dataKey="totalSeconds" radius={[10, 10, 0, 0]}>
                      {userState.stats.slice(-7).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#B2E2F2' : '#FFB347'} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card className="child-card bg-blue-50/50">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-2">
                    <Clock size={24} />
                  </div>
                  <span className="text-sm text-gray-500">今日总时长</span>
                  <span className="text-2xl font-bold text-blue-700">
                    {Math.round((userState.stats.find(s => s.date === format(new Date(), 'yyyy-MM-dd'))?.totalSeconds || 0) / 60)} 分钟
                  </span>
                </CardContent>
              </Card>
              <Card className="child-card bg-orange-50/50">
                <CardContent className="p-6 flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-orange-600 mb-2">
                    <Trophy size={24} />
                  </div>
                  <span className="text-sm text-gray-500">今日完成任务</span>
                  <span className="text-2xl font-bold text-orange-700">
                    {userState.stats.find(s => s.date === format(new Date(), 'yyyy-MM-dd'))?.tasksCompleted || 0} 个
                  </span>
                </CardContent>
              </Card>
            </div>

            <Card className="child-card">
              <CardHeader>
                <CardTitle className="text-lg font-bold">今日任务时长明细</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {userState.tasks.map(task => (
                    <div key={task.id} className="flex justify-between items-center">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-primary" />
                        <span className="font-medium">{task.name}</span>
                      </div>
                      <span className="text-gray-500 font-mono">
                        {Math.floor(task.spentSeconds / 60)}分 {task.spentSeconds % 60}秒
                      </span>
                    </div>
                  ))}
                  {userState.tasks.length === 0 && (
                    <p className="text-center text-gray-400 py-4">暂无任务数据</p>
                  )}
                </div>
                
                <div className="mt-8 pt-6 border-t border-gray-100 flex justify-center">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" className="text-gray-400 hover:text-red-500 hover:bg-red-50 text-xs">
                        清除所有数据并重置
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-[32px]">
                      <AlertDialogHeader>
                        <AlertDialogTitle>确定要清除所有数据吗？</AlertDialogTitle>
                        <AlertDialogDescription>
                          这会删除所有的任务、奖励、星星记录和统计数据，恢复到初始状态。此操作不可撤销。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel variant="outline" size="default" className="rounded-full">取消</AlertDialogCancel>
                        <AlertDialogAction 
                          className="rounded-full bg-red-500 hover:bg-red-600"
                          onClick={() => {
                            localStorage.removeItem('yuan_yuan_plan');
                            window.location.reload();
                          }}
                        >
                          确认清除
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="rewards" className="space-y-6">
            <div className="flex justify-between items-center px-2">
              <h2 className="text-2xl font-bold text-gray-800">奖励商店</h2>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="rounded-full border-accent text-accent-foreground hover:bg-accent/10"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Settings size={18} className="mr-1" />
                  {isEditing ? '完成编辑' : '管理奖励'}
                </Button>
                <AddRewardDialog onAdd={handleAddReward} />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <AnimatePresence mode="popLayout">
                {userState.rewards.map((reward) => (
                  <motion.div
                    key={reward.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                  >
                    <Card className="child-card h-full flex flex-col">
                      <CardContent className="p-6 flex-1 flex flex-col items-center text-center">
                        <div className="text-5xl mb-4 transform hover:scale-110 transition-transform duration-300">
                          {reward.icon}
                        </div>
                        <h3 className="text-lg font-bold text-gray-800 mb-2">{reward.name}</h3>
                        <div className="flex items-center gap-1 text-yellow-500 font-bold mb-4">
                          <Star size={16} className="fill-yellow-500" />
                          <span>{reward.costStars}</span>
                        </div>
                        
                        <div className="mt-auto w-full flex gap-2">
                          <Button 
                            className="flex-1 rounded-full bg-accent text-accent-foreground hover:bg-accent/80 font-bold"
                            disabled={userState.totalStars < reward.costStars}
                            onClick={() => handleRedeemReward(reward)}
                          >
                            兑换
                          </Button>
                          {isEditing && (
                            <Button 
                              size="icon" 
                              variant="ghost" 
                              className="text-red-400 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteReward(reward.id)}
                            >
                              <Trash2 size={18} />
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Bottom Navigation for Mobile Feel */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-gray-100 p-4 flex justify-around items-center md:hidden z-50">
        <div className="flex flex-col items-center text-primary">
          <CheckCircle2 size={24} />
          <span className="text-[10px] font-bold mt-1">计划</span>
        </div>
        <div className="flex flex-col items-center text-gray-400">
          <BarChart3 size={24} />
          <span className="text-[10px] font-bold mt-1">统计</span>
        </div>
        <div className="flex flex-col items-center text-gray-400">
          <Gift size={24} />
          <span className="text-[10px] font-bold mt-1">奖励</span>
        </div>
      </nav>
    </div>
  );
}

function TaskItem({ task, activeTaskId, setActiveTaskId, handleToggleTask, isEditing, handleUpdateTask, handleDeleteTask, formatTime }: any) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
    >
      <Card className={`child-card overflow-hidden ${task.completed ? 'opacity-70 grayscale-[0.5]' : ''}`}>
        <CardContent className="p-0">
          <div className="flex items-center p-4 gap-4">
            <button 
              onClick={() => handleToggleTask(task.id)}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                task.completed 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-100 text-gray-400 hover:bg-primary/20 hover:text-primary'
              }`}
            >
              <CheckCircle2 size={28} />
            </button>
            
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className={`text-xl font-bold ${task.completed ? 'line-through text-gray-400' : 'text-gray-800'}`}>
                      {task.name}
                    </h3>
                    {task.priority === 'high' && <Badge className="bg-red-100 text-red-600 hover:bg-red-100 border-none text-[10px] px-1.5 py-0 h-5">紧急</Badge>}
                    {task.priority === 'medium' && <Badge className="bg-orange-100 text-orange-600 hover:bg-orange-100 border-none text-[10px] px-1.5 py-0 h-5">重要</Badge>}
                    {task.priority === 'low' && <Badge className="bg-blue-100 text-blue-600 hover:bg-blue-100 border-none text-[10px] px-1.5 py-0 h-5">普通</Badge>}
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-none">
                      {task.category}
                    </Badge>
                    <span className="text-sm text-gray-500 flex items-center gap-1">
                      <Clock size={14} />
                      目标: {task.targetMinutes}分钟
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-yellow-500 font-bold">
                  <Star size={18} className="fill-yellow-500" />
                  <span>{task.stars}</span>
                </div>
              </div>
              
              <div className="mt-4 space-y-2">
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-primary flex items-center gap-1">
                    <Timer size={14} />
                    已计时: {formatTime(task.spentSeconds)}
                  </span>
                  <span className="text-gray-400">
                    {Math.round((task.spentSeconds / (task.targetMinutes * 60)) * 100)}%
                  </span>
                </div>
                <Progress 
                  value={(task.spentSeconds / (task.targetMinutes * 60)) * 100} 
                  className="h-3 bg-gray-100"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              {!task.completed && (
                <Button
                  size="icon"
                  variant={activeTaskId === task.id ? "destructive" : "default"}
                  className={`w-12 h-12 rounded-2xl shadow-md transition-all ${
                    activeTaskId === task.id ? 'animate-pulse' : 'bg-primary hover:bg-primary/90'
                  }`}
                  onClick={() => setActiveTaskId(activeTaskId === task.id ? null : task.id)}
                >
                  {activeTaskId === task.id ? <Pause size={24} /> : <Play size={24} />}
                </Button>
              )}
              {isEditing && (
                <div className="flex gap-1">
                  <EditTaskDialog task={task} onUpdate={(updates: any) => handleUpdateTask(task.id, updates)} />
                  <Button 
                    size="icon" 
                    variant="ghost" 
                    className="text-red-400 hover:text-red-600 hover:bg-red-50"
                    onClick={() => handleDeleteTask(task.id)}
                  >
                    <Trash2 size={18} />
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function AddTaskDialog({ onAdd, type = 'task', title = '添加新任务' }: { onAdd: (task: any) => void, type?: string, title?: string }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [minutes, setMinutes] = useState(type === 'movie' ? '60' : '20');
  const [stars, setStars] = useState(type === 'movie' ? '10' : '5');
  const [category, setCategory] = useState(type === 'book' ? '中文书单' : type === 'movie' ? '纪录片' : '学习');
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>('medium');
  const [taskType, setTaskType] = useState<'mandatory' | 'rotation'>('mandatory');

  const handleSubmit = () => {
    if (!name) return;
    onAdd({
      name,
      targetMinutes: parseInt(minutes),
      stars: parseInt(stars),
      category,
      priority,
      type,
      taskType: type === 'task' ? taskType : undefined
    });
    setName('');
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className={`rounded-full shadow-md ${type === 'book' ? 'bg-blue-500 hover:bg-blue-600' : type === 'movie' ? 'bg-purple-500 hover:bg-purple-600' : 'bg-primary hover:bg-primary/90'}`}>
          <Plus size={18} className="mr-1" />
          {title}
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[32px] max-w-[90vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">{title} {type === 'book' ? '📚' : type === 'movie' ? '🎬' : '📝'}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="name">名称</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={type === 'book' ? '书名' : type === 'movie' ? '片名' : '任务名'} className="rounded-xl" />
          </div>
          {type === 'task' && (
            <div className="grid gap-2">
              <Label>任务类型</Label>
              <Select value={taskType} onValueChange={(v: any) => setTaskType(v)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mandatory">必做任务 (每日必达)</SelectItem>
                  <SelectItem value="rotation">轮换学习 (灵活安排)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="minutes">{type === 'task' ? '目标时长' : '预计时长'} (分钟)</Label>
              <Input id="minutes" type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} className="rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="stars">奖励星星</Label>
              <Input id="stars" type="number" value={stars} onChange={(e) => setStars(e.target.value)} className="rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="category">分类</Label>
              {type === 'book' ? (
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="中文书单">中文书单</SelectItem>
                    <SelectItem value="英文书单">英文书单</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Input id="category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl" />
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="priority">优先级</Label>
              <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="选择优先级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">紧急 (最高)</SelectItem>
                  <SelectItem value="medium">重要 (中等)</SelectItem>
                  <SelectItem value="low">普通 (最低)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} className={`w-full rounded-full text-white h-12 text-lg font-bold ${type === 'book' ? 'bg-blue-500' : type === 'movie' ? 'bg-purple-500' : 'bg-primary'}`}>
            确认添加
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditTaskDialog({ task, onUpdate }: { task: Task, onUpdate: (updates: any) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState(task.name);
  const [minutes, setMinutes] = useState(task.targetMinutes.toString());
  const [stars, setStars] = useState(task.stars.toString());
  const [category, setCategory] = useState(task.category);
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>(task.priority || 'medium');

  const handleSubmit = () => {
    onUpdate({
      name,
      targetMinutes: parseInt(minutes),
      stars: parseInt(stars),
      category,
      priority
    });
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="icon" variant="ghost" className="text-blue-400 hover:text-blue-600 hover:bg-blue-50">
          <Edit3 size={18} />
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[32px] max-w-[90vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">修改任务 ✏️</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="edit-name">任务名称</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-minutes">目标时长 (分钟)</Label>
              <Input id="edit-minutes" type="number" value={minutes} onChange={(e) => setMinutes(e.target.value)} className="rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-stars">奖励星星</Label>
              <Input id="edit-stars" type="number" value={stars} onChange={(e) => setStars(e.target.value)} className="rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-category">分类</Label>
              <Input id="edit-category" value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-priority">优先级</Label>
              <Select value={priority} onValueChange={(v: any) => setPriority(v)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue placeholder="选择优先级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="high">紧急 (最高)</SelectItem>
                  <SelectItem value="medium">重要 (中等)</SelectItem>
                  <SelectItem value="low">普通 (最低)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} className="w-full rounded-full bg-primary text-white h-12 text-lg font-bold">
            保存修改
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AddRewardDialog({ onAdd }: { onAdd: (reward: any) => void }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [cost, setCost] = useState('50');
  const [icon, setIcon] = useState('🎁');

  const handleSubmit = () => {
    if (!name) return;
    onAdd({
      name,
      costStars: parseInt(cost),
      icon
    });
    setName('');
    setOpen(false);
  };

  const icons = ['🎁', '🍦', '📺', '🎮', '🧸', '🎡', '🍕', '📚', '⚽', '🎨'];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="rounded-full bg-accent text-accent-foreground hover:bg-accent/90 shadow-md">
          <Plus size={18} className="mr-1" />
          添加奖励
        </Button>
      </DialogTrigger>
      <DialogContent className="rounded-[32px] max-w-[90vw] sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">添加新奖励 🎁</DialogTitle>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="grid gap-2">
            <Label htmlFor="reward-name">奖励名称</Label>
            <Input id="reward-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="例如：看动画片" className="rounded-xl" />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="reward-cost">所需星星</Label>
            <Input id="reward-cost" type="number" value={cost} onChange={(e) => setCost(e.target.value)} className="rounded-xl" />
          </div>
          <div className="grid gap-2">
            <Label>选择图标</Label>
            <div className="grid grid-cols-5 gap-2">
              {icons.map(i => (
                <button
                  key={i}
                  onClick={() => setIcon(i)}
                  className={`text-2xl p-2 rounded-xl transition-all ${icon === i ? 'bg-accent border-2 border-accent-foreground' : 'bg-gray-50 hover:bg-gray-100'}`}
                >
                  {i}
                </button>
              ))}
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={handleSubmit} className="w-full rounded-full bg-accent text-accent-foreground h-12 text-lg font-bold">
            确认添加
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
