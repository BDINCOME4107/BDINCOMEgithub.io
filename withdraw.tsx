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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ArrowRight, History, CheckCircle, Ban, Coins, Gift, Zap } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import clickSound from "@assets/mixkit-long-pop-2358_1764482906531.wav";

export default function WithdrawPage() {
  const { toast } = useToast();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("");
  const [account, setAccount] = useState("");
  const [balance, setBalance] = useState(0);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [currentUserEmail, setCurrentUserEmail] = useState("");
  const [withdrawAdLoaded, setWithdrawAdLoaded] = useState(false);
  const clickAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    setCurrentUserEmail(currentUser.email || "");
    const userKey = `balance_${currentUser.email}`;
    const savedBalance = localStorage.getItem(userKey);
    if (savedBalance) {
      setBalance(parseInt(savedBalance));
    }
    
    // Load withdrawals for this user
    const allWithdrawals = JSON.parse(localStorage.getItem("withdrawals") || "[]");
    const userWithdrawals = allWithdrawals.filter((w: any) => w.userEmail === currentUser.email);
    setWithdrawals(userWithdrawals);
  }, []);


  const playClickSound = () => {
    if (clickAudioRef.current) {
      clickAudioRef.current.currentTime = 0;
      clickAudioRef.current.play().catch(() => {
        console.log("Click sound failed");
      });
    }
  };

  const handleWithdraw = (e: React.FormEvent) => {
    playClickSound();
    e.preventDefault();
    
    if (!method || !account) {
      toast({
        title: "ত্রুটি",
        description: "সব তথ্য পূরণ করুন",
        variant: "destructive",
      });
      return;
    }

    if (balance < 500) {
      toast({
        title: "ত্রুটি",
        description: "সর্বনিম্ন ৫০০ পয়েন্ট থাকতে হবে",
        variant: "destructive",
      });
      return;
    }

    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    const withdrawals = JSON.parse(localStorage.getItem("withdrawals") || "[]");
    
    withdrawals.push({
      id: Date.now(),
      userEmail: currentUser.email || "user@example.com",
      amount: balance.toString(),
      method: method,
      account: account,
      status: "pending",
      date: new Date().toISOString(),
    });

    localStorage.setItem("withdrawals", JSON.stringify(withdrawals));
    localStorage.removeItem(`balance_${currentUser.email}`);
    setBalance(0);

    toast({
      title: "সফল!",
      description: "উত্তোলনের অনুরোধ পাঠানো হয়েছে। এডমিন অনুমোদন করলে টাকা পাবেন।",
    });

    setAccount("");
    setMethod("");
    
    // Reload withdrawals
    setTimeout(() => {
      const allWithdrawals = JSON.parse(localStorage.getItem("withdrawals") || "[]");
      const userWithdrawals = allWithdrawals.filter((w: any) => w.userEmail === currentUser.email);
      setWithdrawals(userWithdrawals);
    }, 500);
  };

  const getStatusBadge = (status: string) => {
    if (status === "pending") {
      return <Badge className="bg-yellow-500 hover:bg-yellow-600">পেন্ডিং</Badge>;
    } else if (status === "approved") {
      return <Badge className="bg-green-600 hover:bg-green-700">অনুমোদিত</Badge>;
    } else if (status === "rejected") {
      return <Badge className="bg-red-600 hover:bg-red-700">বাতিল</Badge>;
    }
    return <Badge>{status}</Badge>;
  };

  return (
    <Layout>
      <audio ref={clickAudioRef} src={clickSound} />
      <div className="mb-6">
        <h1 className="font-heading text-3xl font-bold text-foreground">
          টাকা উত্তোলন
        </h1>
        <p className="text-sm text-muted-foreground">
          আপনার ব্যালেন্স থেকে টাকা উত্তোলন করুন
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="h-fit shadow-lg">
          <CardHeader>
            <CardTitle>উত্তোলন ফর্ম</CardTitle>
            <CardDescription>
              নিচের তথ্যগুলো পূরণ করে উত্তোলনের অনুরোধ করুন
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form className="space-y-4" onSubmit={handleWithdraw}>
              <div className="space-y-2">
                <Label>পেমেন্ট মেথড</Label>
                <Select onValueChange={setMethod} value={method}>
                  <SelectTrigger>
                    <SelectValue placeholder="মেথড সিলেক্ট করুন" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="bkash">বিকাশ</SelectItem>
                    <SelectItem value="nagad">নগদ</SelectItem>
                    <SelectItem value="rocket">রকেট</SelectItem>
                    <SelectItem value="bank">ব্যাংক ট্রান্সফার</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="account">অ্যাকাউন্ট নাম্বার</Label>
                <Input 
                  id="account" 
                  placeholder="017XXXXXXXX" 
                  value={account}
                  onChange={(e) => setAccount(e.target.value)}
                />
              </div>
              <div className="flex items-center gap-3 p-3 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/20">
                  <Coins className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-foreground">৫০০ কয়েনে ২০ টাকা পাবেন</p>
                  <p className="text-xs text-muted-foreground">এডমিন অনুমোদনের পর টাকা পাবেন</p>
                </div>
              </div>
              <Button className="w-full gap-2" size="lg" type="submit">
                উত্তোলন করুন <ArrowRight className="h-4 w-4" />
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card className="bg-primary text-primary-foreground">
            <CardHeader>
              <CardTitle className="text-primary-foreground">
                বর্তমান পয়েন্ট
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold">{balance.toLocaleString("bn-BD")} পয়েন্ট</div>
            </CardContent>
          </Card>

          <Card className="shadow-lg overflow-hidden">
            <CardContent className="p-0">
              <div className="w-full h-64 rounded-lg overflow-hidden bg-muted relative">
                <iframe
                  src="https://www.effectivegatecpm.com/q63596j24?key=32d24ef08863538700df1383fea53880"
                  className="w-full h-full border-none"
                  allow="autoplay"
                  onLoad={() => setWithdrawAdLoaded(true)}
                  onError={() => setWithdrawAdLoaded(false)}
                />
                {!withdrawAdLoaded && (
                  <img
                    src="/ad-placeholder.jpg"
                    alt="Ad placeholder"
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <History className="h-5 w-5" />
                উত্তোলনের ইতিহাস
              </CardTitle>
              <CardDescription>
                আপনার সব উত্তোলনের অনুরোধ এবং স্ট্যাটাস
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {withdrawals.length === 0 ? (
                  <p className="text-center text-muted-foreground py-4">কোন উত্তোলনের অনুরোধ নেই</p>
                ) : (
                  withdrawals.map((withdrawal) => (
                    <div
                      key={withdrawal.id}
                      className="flex flex-col gap-2 border-b pb-3 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium">{withdrawal.amount} পয়েন্ট</p>
                          <p className="text-xs text-muted-foreground">
                            {withdrawal.method} - {withdrawal.account}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(withdrawal.date).toLocaleString("bn-BD")}
                          </p>
                        </div>
                        <div>{getStatusBadge(withdrawal.status)}</div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
