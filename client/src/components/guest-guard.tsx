import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";

interface GuestGuardProps {
  action?: string;
  isOpen: boolean;
  onClose: () => void;
}

export function GuestGuard({ action = "interact with this content", isOpen, onClose }: GuestGuardProps) {
  const { login } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogin = () => {
    setLocation("/onboarding");
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Citizen Access Only</AlertDialogTitle>
          <AlertDialogDescription>
            You are currently browsing as a Guest. To {action}, you need to enter the system fully.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Stay as Guest</AlertDialogCancel>
          <AlertDialogAction onClick={handleLogin}>Log In / Sign Up</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
