import Layout from "@/components/layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PlusCircle, Search } from "lucide-react";
import { useState } from "react";

export default function IncomePage() {
  const [open, setOpen] = useState(false);

  const incomes = [
    { id: 1, source: "বেতন", amount: "৳২৫,০০০", date: "৩০ নভেম্বর, ২০২৪", status: "সম্পন্ন" },
    { id: 2, source: "ফ্রিল্যান্সিং", amount: "৳১৫,০০০", date: "২৫ নভেম্বর, ২০২৪", status: "সম্পন্ন" },
    { id: 3, source: "বোনাস", amount: "৳৫,০০০", date: "২০ নভেম্বর, ২০২৪", status: "সম্পন্ন" },
    { id: 4, source: "অন্যান্য", amount: "৳২,০০০", date: "১৫ নভেম্বর, ২০২৪", status: "প্রক্রিয়াধীন" },
  ];

  return (
    <Layout>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-heading text-3xl font-bold text-foreground">ইনকাম</h1>
          <p className="text-sm text-muted-foreground">
            আপনার আয়ের ইতিহাস এবং নতুন আয় যোগ করুন
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <PlusCircle className="h-4 w-4" />
              নতুন আয় যোগ করুন
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>নতুন আয় যোগ করুন</DialogTitle>
              <DialogDescription>
                আপনার নতুন আয়ের উৎস এবং পরিমাণ লিখুন।
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="source">উৎস</Label>
                <Input id="source" placeholder="যেমন: ফ্রিল্যান্সিং" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="amount">পরিমাণ (টাকা)</Label>
                <Input id="amount" type="number" placeholder="৫০০০" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="date">তারিখ</Label>
                <Input id="date" type="date" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" onClick={() => setOpen(false)}>
                সেভ করুন
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="mb-6">
        <CardContent className="flex items-center p-4">
          <Search className="mr-2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="আয়ের উৎস খুঁজুন..."
            className="border-none bg-transparent shadow-none focus-visible:ring-0"
          />
        </CardContent>
      </Card>
    </Layout>
  );
}
