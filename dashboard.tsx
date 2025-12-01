import Layout from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Clock, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import notificationSound from "@assets/mixkit-positive-notification-951_1764482455025.wav";
import clickSound from "@assets/mixkit-long-pop-2358_1764482906531.wav";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";

const defaultTasks = [
  {
    id: 1,
    title: "বিট্রু রেফারেল প্রোগ্রামে যোগ দিন ২৫% কমিশন পান",
    reward: 1,
    time: 15,
  },
  {
    id: 2,
    title: "XRP এবং TRX এ ৬.८% এপিআর আয় করুন",
    reward: 1,
    time: 15,
  },
  {
    id: 3,
    title: "বিট্রুতে ৬% USDT আয় করুন, বাজারের গড় ছাড়িয়ে যান!",
    reward: 1,
    time: 15,
  },
  {
    id: 4,
    title: "প্রিমিয়াম সদস্যপদ আনলক করুন এবং এক্সক্লুসিভ সুবিধা পান",
    reward: 1,
    time: 15,
  },
  {
    id: 5,
    title: "আপনার বন্ধুদের আমন্ত্রণ জানান এবং বোনাস পান",
    reward: 1,
    time: 15,
  },
];

const adUrls = [
  "https://www.effectivegatecpm.com/gb34xx6u?key=90eb66db430a68925650487740d4c8a5",
  "https://www.effectivegatecpm.com/xr3vgc24?key=2ca97c5d270c0f1fbaf007fed986a764"
];

// Get tasks from localStorage or use defaults
const getTasksFromStorage = (): any[] => {
  if (typeof window === 'undefined') return defaultTasks;
  const stored = localStorage.getItem("tasks");
  const tasks = stored ? JSON.parse(stored) : defaultTasks;
  // Ensure all tasks have reward and time properties
  return tasks.map((task: any) => ({
    ...task,
    reward: task.reward ?? 1,
    time: task.time ?? 15,
  }));
};

// Initialize tasks as enabled by default
const getDefaultTaskToggle = (): Record<number, boolean> => {
  const tasks = getTasksFromStorage();
  const loadedTaskToggle = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem("taskToggle") || "{}") : {};
  const defaultToggle: Record<number, boolean> = {};
  tasks.forEach((task: any) => {
    defaultToggle[task.id] = loadedTaskToggle[task.id] !== false;
  });
  return defaultToggle;
};

export default function Dashboard() {
  const [balance, setBalance] = useState(0);
  const [tasks, setTasks] = useState<any[]>(getTasksFromStorage());
  const [selectedTask, setSelectedTask] = useState<typeof tasks[0] | null>(null);
  const [isWaiting, setIsWaiting] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [completedTasks, setCompletedTasks] = useState<Record<number, number>>({});
  const [taskToggle, setTaskToggle] = useState<Record<number, boolean>>(getDefaultTaskToggle());
  const [adLoading, setAdLoading] = useState(true);
  const [timerTick, setTimerTick] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);
  const clickAudioRef = useRef<HTMLAudioElement>(null);

  // Check if a task is available (admin toggle + 24 hour timer)
  const isTaskAvailable = (taskId: number): boolean => {
    // Check admin toggle - read directly from localStorage to get real-time updates
    const adminToggle = JSON.parse(localStorage.getItem("taskToggle") || "{}");
    const isAdminEnabled = adminToggle[taskId] !== false;
    if (!isAdminEnabled) return false;
    
    // Check 24-hour timer
    if (!completedTasks[taskId]) return true;
    const completedTime = completedTasks[taskId];
    const now = Date.now();
    const timeDiff = now - completedTime;
    const twentyFourHours = 24 * 60 * 60 * 1000;
    return timeDiff >= twentyFourHours;
  };

  const playClickSound = () => {
    if (clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch(() => {
        console.log("Click sound failed");
      });
    }
  };

  // Get remaining time for a task
  const getRemainingTime = (taskId: number): string => {
    if (!completedTasks[taskId]) return '';
    const completedTime = completedTasks[taskId];
    const now = Date.now();
    const timeDiff = now - completedTime;
    const twentyFourHours = 24 * 60 * 60 * 1000;
    const remainingTime = Math.max(0, twentyFourHours - timeDiff);
    
    if (remainingTime === 0) return '';
    
    const hours = Math.floor(remainingTime / (60 * 60 * 1000));
    const minutes = Math.floor((remainingTime % (60 * 60 * 1000)) / (60 * 1000));
    const seconds = Math.floor((remainingTime % (60 * 1000)) / 1000);
    
    return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    // Load tasks from localStorage
    let storedTasks = JSON.parse(localStorage.getItem("tasks") || JSON.stringify(defaultTasks));
    // Ensure all tasks have reward and time properties
    storedTasks = storedTasks.map((task: any) => ({
      ...task,
      reward: task.reward ?? 1,
      time: task.time ?? 15,
    }));
    setTasks(storedTasks);

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const userKey = `balance_${currentUser.email}`;
    const completedTasksKey = `completedTasks_${currentUser.email}`;
    
    // Load balance
    const savedBalance = localStorage.getItem(userKey);
    if (savedBalance) {
      const parsedBalance = parseFloat(savedBalance);
      setBalance(isNaN(parsedBalance) ? 0 : parsedBalance);
    } else {
      setBalance(0);
    }

    // Load completed tasks with timestamps
    const savedCompletedTasks = localStorage.getItem(completedTasksKey);
    if (savedCompletedTasks) {
      try {
        const parsedTasks = JSON.parse(savedCompletedTasks);
        // Clean up tasks that are older than 24 hours
        const now = Date.now();
        const twentyFourHours = 24 * 60 * 60 * 1000;
        const validTasks: Record<number, number> = {};
        
        for (const [taskId, timestamp] of Object.entries(parsedTasks)) {
          const timeDiff = now - (timestamp as number);
          if (timeDiff < twentyFourHours) {
            validTasks[parseInt(taskId)] = timestamp as number;
          }
        }
        
        setCompletedTasks(validTasks);
        // Save cleaned up tasks
        if (Object.keys(validTasks).length < Object.keys(parsedTasks).length) {
          localStorage.setItem(completedTasksKey, JSON.stringify(validTasks));
        }
      } catch (e) {
        setCompletedTasks({});
      }
    } else {
      setCompletedTasks({});
    }

    // Load task toggle from admin
    const loadedTaskToggle = JSON.parse(localStorage.getItem("taskToggle") || "{}");
    const initialToggle: Record<number, boolean> = {};
    storedTasks.forEach((task: any) => {
      initialToggle[task.id] = loadedTaskToggle[task.id] !== false;
    });
    setTaskToggle(initialToggle);

    // Online/Offline detection
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Listen for storage changes from admin panel (real-time polling)
  useEffect(() => {
    const handleStorageChange = () => {
      // Reload tasks
      let storedTasks = JSON.parse(localStorage.getItem("tasks") || JSON.stringify(defaultTasks));
      // Ensure all tasks have reward and time properties
      storedTasks = storedTasks.map((task: any) => ({
        ...task,
        reward: task.reward ?? 1,
        time: task.time ?? 15,
      }));
      setTasks(storedTasks);
      
      // Reload task toggles
      const loadedTaskToggle = JSON.parse(localStorage.getItem("taskToggle") || "{}");
      const newToggle: Record<number, boolean> = {};
      storedTasks.forEach((task: any) => {
        newToggle[task.id] = loadedTaskToggle[task.id] !== false;
      });
      setTaskToggle(newToggle);
    };

    // Listen for storage changes from admin panel
    window.addEventListener("storage", handleStorageChange);

    // Also poll localStorage every 500ms for real-time updates
    const pollInterval = setInterval(handleStorageChange, 500);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      clearInterval(pollInterval);
    };
  }, []);

  // Watch for current user changes and reload completed tasks
  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    if (currentUser.email) {
      const completedTasksKey = `completedTasks_${currentUser.email}`;
      const savedCompletedTasks = localStorage.getItem(completedTasksKey);
      if (savedCompletedTasks) {
        try {
          const parsedTasks = JSON.parse(savedCompletedTasks);
          const now = Date.now();
          const twentyFourHours = 24 * 60 * 60 * 1000;
          const validTasks: Record<number, number> = {};
          
          for (const [taskId, timestamp] of Object.entries(parsedTasks)) {
            const timeDiff = now - (timestamp as number);
            if (timeDiff < twentyFourHours) {
              validTasks[parseInt(taskId)] = timestamp as number;
            }
          }
          
          setCompletedTasks(validTasks);
        } catch (e) {
          setCompletedTasks({});
        }
      } else {
        setCompletedTasks({});
      }
    }
  }, []);

  // Timer for updating remaining time display
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerTick(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => {
        setCountdown(countdown - 1);
      }, 1000);
      return () => clearTimeout(timer);
    } else if (isWaiting && countdown === 0 && selectedTask) {
      setIsWaiting(false);
      setBalance((prev) => {
        const newBalance = prev + selectedTask.reward;
        const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
        const userKey = `balance_${currentUser.email}`;
        localStorage.setItem(userKey, newBalance.toString());
        return newBalance;
      });
      
      const newCompletedTasks = { ...completedTasks, [selectedTask.id]: Date.now() };
      setCompletedTasks(newCompletedTasks);
      
      // Save completed tasks with timestamps to localStorage
      const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
      const completedTasksKey = `completedTasks_${currentUser.email}`;
      localStorage.setItem(completedTasksKey, JSON.stringify(newCompletedTasks));
      
      if (audioRef.current) {
        audioRef.current.play().catch(() => {
          console.log("Audio playback failed");
        });
      }
    }
  }, [countdown, isWaiting, selectedTask, completedTasks]);

  const handleTaskClick = (task: typeof tasks[0]) => {
    if (!isOnline) {
      alert("অফলাইন অবস্থায় এই ফিচার কাজ করে না। অনলাইনে আসুন।");
      return;
    }
    if (!isTaskAvailable(task.id)) {
      alert("এই কাজ ইতিমধ্যে সম্পন্ন হয়েছে। ২४ ঘন্টা পর আবার করতে পারবেন।");
      return;
    }
    playClickSound();
    setAdLoading(true);
    setSelectedTask(task);
    setIsWaiting(true);
    setCountdown(15);
  };

  return (
    <Layout>
      <audio ref={audioRef} src={notificationSound} />
      <audio ref={clickAudioRef} src={clickSound} />


      {/* Tasks List */}
      <div className="space-y-3 w-full">
        {/* Task Counter Header */}
        <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
          <div className="flex items-center justify-center gap-4">
            <div className="text-center">
              <p className="text-xs text-amber-600 dark:text-amber-400">সম্পন্ন</p>
              <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{Object.keys(completedTasks).length}</p>
            </div>
            <div className="w-px h-8 bg-amber-300"></div>
            <div className="text-center">
              <p className="text-xs text-amber-600 dark:text-amber-400">মোট</p>
              <p className="text-lg font-bold text-amber-700 dark:text-amber-300">{tasks.length}</p>
            </div>
          </div>
        </div>

        {tasks.map((task) => {
          const remainingTime = getRemainingTime(task.id);
          const isCompleted = !!completedTasks[task.id];
          return (
          <Card
            key={task.id}
            onClick={() => handleTaskClick(task)}
            className={`cursor-pointer transition-all hover:shadow-lg w-full ${
              !isTaskAvailable(task.id)
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:border-primary'
            }`}
          >
            <CardContent className="p-4 w-full overflow-hidden">
              <div className="flex items-center justify-between gap-2 w-full min-w-0">
                {/* Countdown Timer on Left */}
                {isCompleted && remainingTime && (
                  <div className="flex-shrink-0 bg-red-50 dark:bg-red-950/30 rounded-lg px-3 py-2 border border-red-200 dark:border-red-800 min-w-fit">
                    <div className="text-xs font-semibold text-red-600 dark:text-red-400">২৪ ঘণ্টা</div>
                    <div className="text-lg font-bold text-red-600 dark:text-red-400 font-mono">{remainingTime}</div>
                  </div>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium ${!isTaskAvailable(task.id) ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                    {task.title}
                  </p>
                </div>
                
                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Reward */}
                  <div className="flex items-center gap-1">
                    <span className="text-lg font-bold text-amber-600">⊘</span>
                    <span className="font-semibold">{(task.reward ?? 1).toFixed(1)}</span>
                  </div>

                  {/* Timer */}
                  <div className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm font-medium">{task.time}</span>
                  </div>

                  {/* Info Button */}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="rounded-full h-8 w-8"
                    disabled={!isTaskAvailable(task.id)}
                  >
                    <Info className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
          );
        })}
      </div>

      {/* Task Modal Dialog */}
      <Dialog open={!!selectedTask} onOpenChange={(open) => {
        if (!open) {
          setSelectedTask(null);
          setIsWaiting(false);
          setCountdown(0);
        }
      }}>
        <DialogContent className="max-w-md">
          <div className="space-y-4 text-center">
            <div className="inline-flex items-center justify-center gap-2 bg-primary/10 rounded-full px-4 py-2">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-sm font-semibold text-primary">
                {isWaiting ? `${countdown} সেকেন্ড বাকি` : 'সম্পন্ন!'}
              </span>
            </div>

            {isWaiting ? (
              <div className="space-y-4">
                <div className="py-12">
                  <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 animate-pulse">
                    <div className="text-4xl">⏳</div>
                  </div>
                  <p className="mt-4 font-semibold text-foreground">অপেক্ষা করুন...</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    কাজ সম্পন্ন হতে {countdown} সেকেন্ড বাকি
                  </p>
                </div>

                {/* Advertisement */}
                <div className="border-2 border-blue-300 rounded-lg overflow-hidden bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 p-2 relative" style={{ height: '250px' }}>
                  {adLoading && (
                    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-blue-400 via-blue-500 to-blue-700 z-10">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-12 h-12 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
                        <p className="text-white text-sm font-semibold">লোড হচ্ছে...</p>
                      </div>
                    </div>
                  )}
                  <iframe
                    src={selectedTask?.id === 2 || selectedTask?.id === 3 ? "https://otieu.com/4/10260912" : "https://www.effectivegatecpm.com/h7ysxfjp7?key=3b515f2b6f57adb171918577f2e74167"}
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      borderRadius: '6px',
                      visibility: adLoading ? 'hidden' : 'visible',
                    }}
                    title="Advertisement"
                    onLoad={() => setAdLoading(false)}
                    onError={() => setAdLoading(false)}
                  />
                </div>
              </div>
            ) : (
              <div className="py-12">
                <div className="text-5xl mb-4">✅</div>
                <p className="font-semibold text-foreground">সম্পন্ন!</p>
                <p className="text-sm text-muted-foreground mt-2">
                  আপনি <span className="font-bold text-primary">{((selectedTask?.reward ?? 1)).toFixed(1)} পয়েন্ট</span> অর্জন করেছেন
                </p>
              </div>
            )}

            <Button
              onClick={() => {
                setSelectedTask(null);
                setIsWaiting(false);
                setCountdown(0);
              }}
              className="w-full"
              variant={isWaiting ? 'outline' : 'default'}
            >
              {isWaiting ? 'বন্ধ করুন' : 'সম্পন্ন'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
