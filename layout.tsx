import { useState, useRef, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Wallet,
  ArrowDownToLine,
  LogOut,
  Menu,
  User,
  Sun,
  Moon,
  Wifi,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import clickSound from "@assets/mixkit-long-pop-2358_1764482906531.wav";

interface LayoutProps {
  children: React.ReactNode;
}

function convertTobengaliDigits(num: number): string {
  const bengaliDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).split('').map(digit => bengaliDigits[parseInt(digit)]).join('');
}

export default function Layout({ children }: LayoutProps) {
  const [location, setLocation] = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [userName, setUserName] = useState("ব্যবহারকারী");
  const [userEmail, setUserEmail] = useState("user@example.com");
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [balance, setBalance] = useState(0);
  const { theme, setTheme } = useTheme();
  const clickAudioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    setMounted(true);
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}");
    if (currentUser.name) {
      setUserName(currentUser.name);
    }
    if (currentUser.email) {
      setUserEmail(currentUser.email);
      // Load balance
      const userKey = `balance_${currentUser.email}`;
      const savedBalance = localStorage.getItem(userKey);
      if (savedBalance) {
        const parsedBalance = parseFloat(savedBalance);
        setBalance(isNaN(parsedBalance) ? 0 : parsedBalance);
      } else {
        setBalance(0);
      }
    }

    // Clock update and balance check - Bangladesh Time (UTC+6)
    const updateTime = () => {
      const now = new Date();
      const bangladeshTime = new Date(now.toLocaleString('en-US', { timeZone: 'Asia/Dhaka' }));
      let hours = bangladeshTime.getHours();
      const minutes = String(bangladeshTime.getMinutes()).padStart(2, '0');
      const seconds = String(bangladeshTime.getSeconds()).padStart(2, '0');
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12;
      hours = hours ? hours : 12;
      const hoursStr = String(hours).padStart(2, '0');
      setCurrentTime(`${convertTobengaliDigits(parseInt(hoursStr))}:${convertTobengaliDigits(parseInt(minutes))}:${convertTobengaliDigits(parseInt(seconds))} ${ampm}`);
      
      // Also check balance updates
      const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
      if (user.email) {
        const key = `balance_${user.email}`;
        const newBalance = localStorage.getItem(key);
        if (newBalance) {
          const parsedBalance = parseFloat(newBalance);
          setBalance(isNaN(parsedBalance) ? 0 : parsedBalance);
        }
      }
    };
    
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Online/Offline detection with Toast notifications
    const handleOnline = () => {
      setIsOnline(true);
      toast.success("আপনি অনলাইন", {
        description: "হুরে! ইন্টারনেট সংযুক্ত।",
        icon: <Wifi className="h-5 w-5 text-green-500" />,
        duration: 3000,
      });
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.error("আপনি অফলাইন", {
        description: "ওপস! ইন্টারনেট সংযোগ বিচ্ছিন্ন।",
        icon: <WifiOff className="h-5 w-5 text-gray-500" />,
        duration: 5000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      clearInterval(interval);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const playClickSound = () => {
    try {
      if (clickAudioRef.current) {
        clickAudioRef.current.currentTime = 0;
        const playPromise = clickAudioRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {
            console.log("Click sound failed to play");
          });
        }
      }
    } catch (error) {
      console.log("Error playing sound:", error);
    }
  };

  const handleLogout = () => {
    playClickSound();
    localStorage.removeItem("isAuthenticated");
    localStorage.removeItem("currentUser");
    setLocation("/auth");
  };

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "ড্যাশবোর্ড" },
    { href: "/withdraw", icon: ArrowDownToLine, label: "টাকা উত্তোলন" },
  ];

  const NavContent = () => (
    <div className="flex flex-col gap-2 p-4">
      <div className="mb-8 flex items-center gap-2 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
          <Wallet className="h-6 w-6" />
        </div>
        <span className="font-heading text-xl font-bold text-primary">BD LNCOME</span>
      </div>
      {navItems.map((item) => {
        const isActive = location === item.href;
        const handleNavClick = () => {
          playClickSound();
        };
        return (
          <Link key={item.href} href={item.href} onClick={handleNavClick}>
            <div
              className={`group flex cursor-pointer items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all hover:bg-accent ${
                isActive
                  ? "bg-primary text-primary-foreground hover:bg-primary/90"
                  : "text-muted-foreground hover:text-foreground"
              }`}
              data-testid={`nav-${item.label}`}
            >
              <item.icon
                className={`h-5 w-5 ${
                  isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-foreground"
                }`}
              />
              {item.label}
            </div>
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background overflow-x-hidden w-screen">
      <audio ref={clickAudioRef} src={clickSound} />
      
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 border-r bg-card lg:block">
        <NavContent />
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col w-full overflow-hidden">
        {/* Clock Bar */}
        <div className="flex items-center justify-center bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 border-b py-2">
          <div className="font-heading text-lg font-bold text-primary">⏰ {currentTime}</div>
        </div>

        {/* Header */}
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b bg-card/50 px-4 md:px-6 backdrop-blur-sm">
          <div className="flex items-center gap-4 lg:hidden">
            <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="-ml-2">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-64 p-0">
                <NavContent />
              </SheetContent>
            </Sheet>
            <div className="flex flex-col -space-y-1">
              <span className="font-heading text-lg font-bold text-primary leading-tight">BD</span>
              <span className="font-heading text-lg font-normal text-primary leading-tight">INCOME</span>
            </div>

            {/* Balance Display */}
            <div className="flex items-center gap-3 bg-white/80 dark:bg-gray-800/50 rounded-full px-4 py-2 shadow-sm">
              <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-br from-amber-400 to-orange-500">
                <span className="text-white font-bold text-sm">C</span>
              </div>
              <span className="font-bold text-gray-800 dark:text-amber-300 text-lg">{Math.floor(balance)}</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {mounted && (
              <Button 
                variant="ghost" 
                size="icon"
                onClick={() => {
                  playClickSound();
                  setTheme(theme === "dark" ? "light" : "dark");
                }}
                className="h-10 w-10"
              >
                {theme === "dark" ? (
                  <Sun className="h-5 w-5" />
                ) : (
                  <Moon className="h-5 w-5" />
                )}
              </Button>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button 
                  variant="ghost" 
                  className="relative h-10 w-10 rounded-full"
                  onClick={playClickSound}
                >
                  <Avatar className="h-10 w-10 border-2 border-primary/10">
                    <AvatarImage src="https://github.com/shadcn.png" />
                    <AvatarFallback>JD</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <div className="flex items-center justify-start gap-2 p-2">
                  <div className="flex flex-col space-y-1 leading-none">
                    <p className="font-medium">{userName}</p>
                    <p className="w-[200px] truncate text-sm text-muted-foreground">
                      {userEmail}
                    </p>
                  </div>
                </div>
                <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive cursor-pointer">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>লগআউট</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 md:p-6 w-full">
          <div className="w-full mx-auto animate-in fade-in duration-500 slide-in-from-bottom-4">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
