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
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ShieldCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const adminAuthSchema = z.object({
  username: z.string().min(1, "ইউজারনেম দিন"),
  password: z.string().min(1, "পাসওয়ার্ড দিন"),
});

type AdminAuthFormValues = z.infer<typeof adminAuthSchema>;

export default function AdminAuthPage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const form = useForm<AdminAuthFormValues>({
    resolver: zodResolver(adminAuthSchema),
  });

  const onSubmit = async (data: AdminAuthFormValues) => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    
    if (data.username === "admin" && data.password === "@Lelin@77") {
      setIsLoading(false);
      toast({
        title: "স্বাগতম এডমিন!",
        description: "সফলভাবে লগ ইন হয়েছে।",
      });
      setLocation("/admin/dashboard");
    } else {
      setIsLoading(false);
      toast({
        title: "ত্রুটি",
        description: "ভুল ইউজারনেম বা পাসওয়ার্ড।",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted/30 p-4">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive text-destructive-foreground shadow-lg shadow-destructive/30">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="font-heading text-3xl font-bold text-foreground">Admin Panel</h1>
      </div>

      <Card className="w-full max-w-md border-none shadow-xl">
        <CardHeader>
          <CardTitle>এডমিন লগ ইন</CardTitle>
          <CardDescription>
            শুধুমাত্র এডমিনদের জন্য অনুমোদিত
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="username">ইউজারনেম</Label>
              <Input
                id="username"
                placeholder="admin"
                {...form.register("username")}
              />
              {form.formState.errors.username && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.username.message}
                </p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">পাসওয়ার্ড</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...form.register("password")}
              />
              {form.formState.errors.password && (
                <p className="text-xs text-destructive">
                  {form.formState.errors.password.message}
                </p>
              )}
            </div>
            <Button
              type="submit"
              className="w-full font-bold shadow-md shadow-primary/20"
              disabled={isLoading}
              variant="destructive"
            >
              {isLoading ? "অপেক্ষা করুন..." : "লগ ইন করুন"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
