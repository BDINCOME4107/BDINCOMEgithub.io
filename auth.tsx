import { useState } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const authSchema = z.object({
  email: z.string().email("সঠিক ইমেল ঠিকানা দিন"),
  password: z.string().min(6, "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে"),
});

const registerSchema = z.object({
  name: z.string().min(1, "নাম দিন"),
  email: z.string().email("সঠিক ইমেল ঠিকানা দিন"),
  password: z.string().min(6, "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে"),
});

type AuthFormValues = z.infer<typeof authSchema>;
type RegisterFormValues = z.infer<typeof registerSchema>;

export default function AuthPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const loginForm = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
  });

  const registerForm = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const handleLogin = async (data: AuthFormValues) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const existingUser = users.find((u: any) => u.email === data.email);
    
    if (!existingUser) {
      setIsLoading(false);
      toast({
        title: "ত্রুটি",
        description: "এই ইমেইলে কোন অ্যাকাউন্ট নেই। প্রথমে রেজিস্ট্রেশন করুন।",
        variant: "destructive",
      });
      return;
    }

    if (existingUser.password !== data.password) {
      setIsLoading(false);
      toast({
        title: "ত্রুটি",
        description: "পাসওয়ার্ড ভুল। আবার চেষ্টা করুন।",
        variant: "destructive",
      });
      return;
    }

    if (existingUser.status === "blocked") {
      setIsLoading(false);
      toast({
        title: "অ্যাক্সেস নেই",
        description: "আপনার অ্যাকাউন্টটি ব্লক করা হয়েছে।",
        variant: "destructive",
      });
      return;
    }

    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("currentUser", JSON.stringify({ email: data.email, name: existingUser.name }));

    setIsLoading(false);
    toast({
      title: "🎉 স্বাগতম!",
      description: "✨ সফলভাবে লগ ইন হয়েছে। এখন শুরু করুন আয় করতে!",
      className: "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-l-4 border-green-500",
    });
    setTimeout(() => setLocation("/"), 500);
  };

  const handleRegister = async (data: RegisterFormValues) => {
    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const existingUser = users.find((u: any) => u.email === data.email);
    
    if (existingUser) {
      setIsLoading(false);
      toast({
        title: "ত্রুটি",
        description: "এই ইমেইলে ইতিমধ্যে অ্যাকাউন্ট আছে। লগ ইন করুন।",
        variant: "destructive",
      });
      return;
    }

    users.push({
      name: data.name,
      email: data.email,
      password: data.password,
      status: "active",
      joinedAt: new Date().toISOString(),
      balance: 0
    });
    localStorage.setItem("users", JSON.stringify(users));

    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("currentUser", JSON.stringify({ email: data.email, name: data.name }));

    setIsLoading(false);
    toast({
      title: "🎊 অ্যাকাউন্ট তৈরি সম্পন্ন!",
      description: "✨ স্বাগতম! এখন লগ ইন করুন এবং আয় শুরু করুন।",
      className: "bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950 dark:to-cyan-950 border-l-4 border-blue-500",
    });
    setTimeout(() => setLocation("/"), 500);
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/30">
          <Wallet className="h-7 w-7" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-foreground">FinDash</h1>
      </div>

      <Tabs defaultValue="login" className="w-full max-w-md">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="login">লগ ইন</TabsTrigger>
          <TabsTrigger value="register">রেজিস্ট্রেশন</TabsTrigger>
        </TabsList>

        <TabsContent value="login">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>অ্যাকাউন্টে প্রবেশ করুন</CardTitle>
              <CardDescription>
                আপনার ইমেল এবং পাসওয়ার্ড দিয়ে লগ ইন করুন
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={loginForm.handleSubmit(handleLogin)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">ইমেল</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    {...loginForm.register("email")}
                  />
                  {loginForm.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {loginForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">পাসওয়ার্ড</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="********"
                    {...loginForm.register("password")}
                  />
                  {loginForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {loginForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full font-bold shadow-md shadow-primary/20"
                  disabled={isLoading}
                >
                  {isLoading ? "অপেক্ষা করুন..." : "লগ ইন করুন"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="register">
          <Card className="border-none shadow-xl">
            <CardHeader>
              <CardTitle>নতুন অ্যাকাউন্ট তৈরি করুন</CardTitle>
              <CardDescription>
                আমাদের সাথে যোগ দিতে নিচের তথ্যগুলো দিন
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <form onSubmit={registerForm.handleSubmit(handleRegister)} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="reg-name">নাম</Label>
                  <Input 
                    id="reg-name" 
                    placeholder="আপনার নাম"
                    {...registerForm.register("name")}
                  />
                  {registerForm.formState.errors.name && (
                    <p className="text-xs text-destructive">
                      {registerForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-email">ইমেল</Label>
                  <Input
                    id="reg-email"
                    type="email"
                    placeholder="name@example.com"
                    {...registerForm.register("email")}
                  />
                  {registerForm.formState.errors.email && (
                    <p className="text-xs text-destructive">
                      {registerForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="reg-password">পাসওয়ার্ড</Label>
                  <Input
                    id="reg-password"
                    type="password"
                    placeholder="********"
                    {...registerForm.register("password")}
                  />
                  {registerForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {registerForm.formState.errors.password.message}
                    </p>
                  )}
                </div>
                <Button
                  type="submit"
                  className="w-full font-bold shadow-md shadow-primary/20"
                  disabled={isLoading}
                >
                  {isLoading ? "অপেক্ষা করুন..." : "রেজিস্ট্রেশন করুন"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="mt-6">
        <Button 
          variant="outline" 
          className="text-muted-foreground hover:text-foreground"
          onClick={() => setLocation("/admin")}
        >
          এডমিন প্যানেল লগ ইন
        </Button>
      </div>
    </div>
  );
}
