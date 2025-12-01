import Layout from "@/components/layout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Users, Activity, CreditCard, Ban, CheckCircle, Trash2, Wallet, Power, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const defaultTasks = [
  { id: 1, title: "বিট্রু রেফারেল প্রোগ্রাম" },
  { id: 2, title: "XRP এবং TRX আয়" },
  { id: 3, title: "USDT আয়" },
  { id: 4, title: "প্রিমিয়াম সদস্যপদ" },
  { id: 5, title: "বন্ধু আমন্ত্রণ" },
];

export default function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>(defaultTasks);
  const [taskToggle, setTaskToggle] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const loadedUsers = JSON.parse(localStorage.getItem("users") || "[]");
    const loadedWithdrawals = JSON.parse(localStorage.getItem("withdrawals") || "[]");
    const loadedTasks = JSON.parse(localStorage.getItem("tasks") || JSON.stringify(defaultTasks));
    const loadedTaskToggle = JSON.parse(localStorage.getItem("taskToggle") || "{}");
    
    setUsers(loadedUsers);
    setWithdrawals(loadedWithdrawals);
    setTasks(loadedTasks);
    
    // Initialize all tasks as enabled (true) if not in storage
    const initialToggle: Record<number, boolean> = {};
    loadedTasks.forEach((task: any) => {
      initialToggle[task.id] = loadedTaskToggle[task.id] !== false;
    });
    setTaskToggle(initialToggle);
  }, []);

  const toggleTask = (taskId: number) => {
    const newToggle = { ...taskToggle, [taskId]: !taskToggle[taskId] };
    setTaskToggle(newToggle);
    localStorage.setItem("taskToggle", JSON.stringify(newToggle));
  };

  const resetAllCompletedTasks = () => {
    // Get all users and clear their completed tasks
    users.forEach(user => {
      const completedTasksKey = `completedTasks_${user.email}`;
      localStorage.removeItem(completedTasksKey);
    });
    
    // Enable all tasks by default
    const allTasksEnabled: Record<number, boolean> = {};
    tasks.forEach(task => {
      allTasksEnabled[task.id] = true;
    });
    setTaskToggle(allTasksEnabled);
    localStorage.setItem("taskToggle", JSON.stringify(allTasksEnabled));
    
    alert("সব সম্পন্ন কাজ রিসেট হয়েছে! সব কাজ চালু করা হয়েছে।");
  };

  const enableAllTasks = () => {
    const allTasksEnabled: Record<number, boolean> = {};
    tasks.forEach(task => {
      allTasksEnabled[task.id] = true;
    });
    setTaskToggle(allTasksEnabled);
    localStorage.setItem("taskToggle", JSON.stringify(allTasksEnabled));
    alert("সব কাজ চালু করা হয়েছে!");
  };

  const addTask = () => {
    const taskName = prompt("নতুন কাজের নাম লিখুন:");
    if (taskName && taskName.trim()) {
      const newId = Math.max(...tasks.map(t => t.id), 0) + 1;
      const newTask = { id: newId, title: taskName.trim(), reward: 1, time: 15 };
      const updatedTasks = [...tasks, newTask];
      setTasks(updatedTasks);
      localStorage.setItem("tasks", JSON.stringify(updatedTasks));
      
      // Enable new task by default
      const newToggle = { ...taskToggle, [newId]: true };
      setTaskToggle(newToggle);
      localStorage.setItem("taskToggle", JSON.stringify(newToggle));
      alert("নতুন কাজ যোগ করা হয়েছে!");
    }
  };

  const deleteTask = (taskId: number) => {
    if (confirm("এই কাজ মুছে ফেলবেন?")) {
      const updatedTasks = tasks.filter(t => t.id !== taskId);
      setTasks(updatedTasks);
      localStorage.setItem("tasks", JSON.stringify(updatedTasks));
      
      // Remove toggle for this task
      const newToggle = { ...taskToggle };
      delete newToggle[taskId];
      setTaskToggle(newToggle);
      localStorage.setItem("taskToggle", JSON.stringify(newToggle));
      alert("কাজ মুছে ফেলা হয়েছে!");
    }
  };

  const getUserBalance = (email: string) => {
    const balance = localStorage.getItem(`balance_${email}`);
    return balance ? parseFloat(balance) : 0;
  };

  const updateUserBalance = (email: string, amount: number) => {
    const currentBalance = getUserBalance(email);
    const newBalance = Math.max(0, currentBalance + amount);
    localStorage.setItem(`balance_${email}`, newBalance.toString());
  };

  const increaseUserBalance = (email: string) => {
    updateUserBalance(email, 1);
  };

  const decreaseUserBalance = (email: string) => {
    updateUserBalance(email, -1);
  };

  const updateTaskReward = (taskId: number, newReward: number) => {
    const updatedTasks = tasks.map(task => {
      if (task.id === taskId) {
        return { ...task, reward: Math.max(0.1, newReward) };
      }
      return task;
    });
    setTasks(updatedTasks);
    localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  };

  const increaseTaskReward = (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTaskReward(taskId, (task.reward ?? 1) + 0.1);
    }
  };

  const decreaseTaskReward = (taskId: number) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      updateTaskReward(taskId, Math.max(0.1, (task.reward ?? 1) - 0.1));
    }
  };

  const toggleUserStatus = (email: string) => {
    const updatedUsers = users.map(user => {
      if (user.email === email) {
        return { ...user, status: user.status === "active" ? "blocked" : "active" };
      }
      return user;
    });
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
  };

  const deleteUser = (email: string) => {
    const updatedUsers = users.filter(user => user.email !== email);
    setUsers(updatedUsers);
    localStorage.setItem("users", JSON.stringify(updatedUsers));
    localStorage.removeItem(`balance_${email}`);
  };

  const updateWithdrawalStatus = (id: number, status: string) => {
    const updatedWithdrawals = withdrawals.map(w => {
      if (w.id === id) {
        return { ...w, status };
      }
      return w;
    });
    setWithdrawals(updatedWithdrawals);
    localStorage.setItem("withdrawals", JSON.stringify(updatedWithdrawals));
  };

  const deleteWithdrawal = (id: number) => {
    const updatedWithdrawals = withdrawals.filter(w => w.id !== id);
    setWithdrawals(updatedWithdrawals);
    localStorage.setItem("withdrawals", JSON.stringify(updatedWithdrawals));
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          এডমিন ড্যাশবোর্ড
        </h1>
        <p className="text-sm text-muted-foreground">
          সিস্টেমের ওভারভিউ এবং ম্যানেজমেন্ট
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card className="border-l-4 border-l-primary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              মোট ব্যবহারকারী
            </CardTitle>
            <Users className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{users.length}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-secondary shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              মোট উত্তোলন অনুরোধ
            </CardTitle>
            <Activity className="h-4 w-4 text-secondary" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{withdrawals.length}</div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-destructive shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              পেন্ডিং পেমেন্ট
            </CardTitle>
            <CreditCard className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {withdrawals.filter(w => w.status === "pending").length}
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3 mb-4 h-auto">
          <TabsTrigger value="users" className="text-xs sm:text-sm py-2">
            <span className="hidden sm:inline">ব্যবহারকারী তালিকা</span>
            <span className="sm:hidden">ব্যবহারকারী</span>
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="text-xs sm:text-sm py-2">
            <span className="hidden sm:inline">উত্তোলন অনুরোধ</span>
            <span className="sm:hidden">উত্তোলন</span>
          </TabsTrigger>
          <TabsTrigger value="tasks" className="text-xs sm:text-sm py-2">
            <span className="hidden sm:inline">কাজ নিয়ন্ত্রণ</span>
            <span className="sm:hidden">কাজ</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>নিবন্ধিত ব্যবহারকারী</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {users.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">কোন ব্যবহারকারী নেই</p>
                ) : (
                  users.map((user, index) => (
                    <div
                      key={index}
                      className="border rounded-lg p-4 bg-card hover:bg-accent/50 transition-colors space-y-3"
                    >
                      {/* Header */}
                      <div>
                        <p className="font-semibold text-lg">{user.name || user.email}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>

                      {/* Status Badge */}
                      <div className="flex items-center gap-2">
                        <Badge variant={user.status === "active" ? "default" : "destructive"}>
                          {user.status === "active" ? "সক্রিয়" : "ব্লকড"}
                        </Badge>
                        <span className="text-xs text-muted-foreground">
                          যোগ: {new Date(user.joinedAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Balance Section */}
                      <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Wallet className="h-5 w-5 text-amber-600" />
                            <div>
                              <p className="text-xs text-amber-700 dark:text-amber-400">ব্যালেন্স</p>
                              <p className="font-bold text-lg text-amber-800 dark:text-amber-300">{getUserBalance(user.email).toLocaleString("bn-BD")} পয়েন্ট</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1">
                          </div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2">
                        <Button
                          variant={user.status === "active" ? "destructive" : "outline"}
                          size="sm"
                          onClick={() => toggleUserStatus(user.email)}
                          className="w-full text-xs"
                        >
                          {user.status === "active" ? (
                            <>
                              <Ban className="mr-1 h-3 w-3" /> ব্লক করুন
                            </>
                          ) : (
                            <>
                              <CheckCircle className="mr-1 h-3 w-3" /> আনব্লক করুন
                            </>
                          )}
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => deleteUser(user.email)}
                          className="w-full text-xs"
                        >
                          <Trash2 className="mr-1 h-3 w-3" /> ডিলিট
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="withdrawals">
          <Card>
            <CardHeader>
              <CardTitle>উত্তোলনের অনুরোধ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {withdrawals.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">কোন অনুরোধ নেই</p>
                ) : (
                  withdrawals.map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="flex flex-col md:flex-row md:items-center justify-between border-b pb-4 last:border-0 last:pb-0 gap-4"
                    >
                      <div>
                        <p className="font-medium">{withdrawal.amount} পয়েন্ট</p>
                        <p className="text-sm text-muted-foreground">
                          ব্যবহারকারী: {withdrawal.userEmail}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {withdrawal.method} - {withdrawal.account}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(withdrawal.date).toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        {withdrawal.status === "pending" ? (
                          <>
                            <Button 
                              size="sm" 
                              className="bg-green-600 hover:bg-green-700"
                              onClick={() => updateWithdrawalStatus(withdrawal.id, "approved")}
                            >
                              <CheckCircle className="mr-2 h-4 w-4" /> অনুমোদন
                            </Button>
                            <Button 
                              size="sm" 
                              variant="destructive"
                              onClick={() => updateWithdrawalStatus(withdrawal.id, "rejected")}
                            >
                              <Ban className="mr-2 h-4 w-4" /> বাতিল
                            </Button>
                          </>
                        ) : (
                          <Badge variant={withdrawal.status === "approved" ? "default" : "destructive"}>
                            {withdrawal.status === "approved" ? "অনুমোদিত" : "বাতিল"}
                          </Badge>
                        )}
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => deleteWithdrawal(withdrawal.id)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" /> ডিলিট
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>কাজ উপলব্ধতা নিয়ন্ত্রণ</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="mb-4 space-y-3">
                <div className="p-3 sm:p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <p className="text-xs sm:text-sm text-blue-900 dark:text-blue-300 mb-2 sm:mb-3">
                    সব সম্পন্ন কাজ রিসেট করতে ক্লিক করুন
                  </p>
                  <button
                    onClick={resetAllCompletedTasks}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-xs sm:text-sm"
                  >
                    কাজ রিসেট করুন
                  </button>
                </div>

                <div className="p-3 sm:p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 rounded-lg">
                  <p className="text-xs sm:text-sm text-green-900 dark:text-green-300 mb-2 sm:mb-3">
                    সব কাজ চালু করতে ক্লিক করুন
                  </p>
                  <button
                    onClick={enableAllTasks}
                    className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-3 rounded-lg transition-colors text-xs sm:text-sm"
                  >
                    সব কাজ চালু করুন
                  </button>
                </div>
              </div>

              <div className="flex gap-2 mb-4">
                <button
                  onClick={addTask}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white font-semibold py-2 sm:py-3 px-2 sm:px-4 rounded-lg transition-colors flex items-center justify-center gap-1 sm:gap-2 text-xs sm:text-sm"
                >
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                  <span className="hidden sm:inline">নতুন কাজ যোগ করুন</span>
                  <span className="sm:hidden">নতুন কাজ</span>
                </button>
              </div>

              <div className="space-y-3">
                {tasks.map((task) => (
                  <div
                    key={task.id}
                    className="border rounded-lg p-3 sm:p-4 bg-card hover:bg-accent/50 transition-colors space-y-3"
                  >
                    {/* Title */}
                    <div>
                      <p className="font-semibold text-sm sm:text-base">{task.title}</p>
                    </div>

                    {/* Status and Reward */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-xs sm:text-sm text-muted-foreground">
                        {taskToggle[task.id] ? "✅ সক্রিয়" : "❌ নিষ্ক্রিয়"}
                      </p>
                      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 px-2 py-1 rounded">
                        <span className="text-xs sm:text-sm font-semibold text-blue-900 dark:text-blue-300">রিওয়ার্ড: {(task.reward ?? 1).toFixed(1)}টাকা</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-1 sm:gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm"
                        onClick={() => decreaseTaskReward(task.id)}
                      >
                        <Minus className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="flex-1 sm:flex-none h-8 sm:h-9 text-xs sm:text-sm"
                        onClick={() => increaseTaskReward(task.id)}
                      >
                        <Plus className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                      <Button
                        onClick={() => toggleTask(task.id)}
                        variant={taskToggle[task.id] ? "default" : "outline"}
                        className="flex-1 h-8 sm:h-9 text-xs sm:text-sm gap-1"
                        size="sm"
                      >
                        <Power className="h-3 w-3 sm:h-4 sm:w-4" />
                        <span className="hidden sm:inline">{taskToggle[task.id] ? "চালু" : "বন্ধ"}</span>
                      </Button>
                      <Button
                        onClick={() => deleteTask(task.id)}
                        variant="destructive"
                        className="h-8 sm:h-9 w-8 sm:w-9 p-0"
                        size="sm"
                      >
                        <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </Layout>
  );
}
