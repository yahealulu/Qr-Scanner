import { useState } from "react";
import QRScanner from "@/components/QRScanner";
import { Scan, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { apiLogout } from "@/lib/auth";
import { toast } from "sonner";

const Index = () => {
  const [scanResult, setScanResult] = useState<boolean | null>(null);
  const navigate = useNavigate();

  const handleScanSuccess = (isCheckedIn: boolean) => {
    // Update state with check-in status
    setScanResult(isCheckedIn);
    
    // Reset after a short delay to allow for new scans if needed
    setTimeout(() => {
      setScanResult(null);
    }, 3000);
  };

  const handleLogout = async () => {
    try {
      await apiLogout();
      toast.success("Logged out successfully");
      navigate("/qr/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Error logging out");
      // Still navigate to login even if API call fails
      navigate("/qr/login");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 py-8 px-4">
      <div className="max-w-2xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-between items-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl border border-primary/20">
              <Scan className="w-8 h-8 text-primary" />
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            QR Code Scanner
          </h1>
          <p className="text-muted-foreground text-lg max-w-md mx-auto">
            Scan any QR code using your device camera
          </p>
        </div>

        {/* Scanner */}
        <QRScanner onScanSuccess={handleScanSuccess} />

        {/* Status Display */}
        {scanResult !== null && (
          <div className="text-center p-4 rounded-lg bg-primary/10 border border-primary/20">
            <p className="text-lg font-semibold">
              {scanResult ? "✅ Checked In Successfully" : "❌ Not Checked In"}
            </p>
          </div>
        )}

        {/* Info */}
        <div className="text-center text-sm text-muted-foreground">
          <p>Point your camera at a QR code to scan</p>
        </div>
      </div>
    </div>
  );
};

export default Index;