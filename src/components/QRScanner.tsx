import { useEffect, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Camera, XCircle, CheckCircle, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";

// Use environment variable for base URL, with fallback to localhost
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8088";

interface QRScannerProps {
  onScanSuccess: (isCheckedIn: boolean) => void;
}

const QRScanner = ({ onScanSuccess }: QRScannerProps) => {
  const [isScanning, setIsScanning] = useState(false);
  const [scannerError, setScannerError] = useState<string>("");
  const [scanStatus, setScanStatus] = useState<"idle" | "processing" | "success" | "error">("idle");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const qrCodeRegionId = "qr-reader";

  // Function to parse QR code data and send to backend
  const processScanData = async (scannedData: string) => {
    // Prevent multiple scans
    if (scanStatus === "processing") return;
    
    setScanStatus("processing");
    
    try {
      // Parse the scanned data (format: AID:xxx|UUID:yyy)
      const parts = scannedData.split('|');
      if (parts.length !== 2) {
        throw new Error('Invalid QR code format');
      }

      const aidPart = parts[0].split(':');
      const uuidPart = parts[1].split(':');
      
      if (aidPart.length !== 2 || uuidPart.length !== 2) {
        throw new Error('Invalid QR code format');
      }

      const aid = aidPart[1];
      const uuid = uuidPart[1];

      // Send data to backend API with the exact body format
      const response = await apiFetch(`${API_BASE_URL}/appointments/api/admin/scanner/scan/`, {    
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          aid: aid,
          uuid: uuid
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      console.log("Scan data sent successfully:", data);
      
      // Show success message
      toast.success("Checked in successfully!");
      
      // Wait for 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Stop scanning and notify parent component with success status
      await stopScanner();
      setScanStatus("success");
      onScanSuccess(true); // true means checked in
    } catch (error) {
      console.error("Error processing scan data:", error);
      toast.error("Not checked in");
      
      // Wait for 2 seconds
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Reset to allow another scan
      setScanStatus("error");
      // Don't stop scanner on error, allow retry
      setTimeout(() => {
        if (scanStatus === "error") {
          setScanStatus("idle");
        }
      }, 2000);
    }
  };

  const startScanner = async () => {
    try {
      setScannerError("");
      setScanStatus("idle");
      
      if (!scannerRef.current) {
        scannerRef.current = new Html5Qrcode(qrCodeRegionId);
      }

      const config = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      await scannerRef.current.start(
        { facingMode: "environment" },
        config,
        async (decodedText) => {
          // Process the scanned data only once
          if (scanStatus === "idle") {
            await processScanData(decodedText);
          }
        },
        (errorMessage) => {
          // Silent error - scanning in progress
        }
      );

      setIsScanning(true);
    } catch (err) {
      const error = err as Error;
      setScannerError(error.message || "Failed to start camera");
      toast.error("Camera access denied or unavailable");
      console.error("Scanner error:", error);
    }
  };

  const stopScanner = async () => {
    if (scannerRef.current && isScanning) {
      try {
        await scannerRef.current.stop();
        setIsScanning(false);
      } catch (err) {
        console.error("Error stopping scanner:", err);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (scannerRef.current) {
        scannerRef.current.stop().catch(console.error);
      }
    };
  }, []);

  return (
    <div className="w-full max-w-md mx-auto space-y-4">
      <Card className="overflow-hidden border-2 border-primary/20 bg-card/50 backdrop-blur">
        <div className="relative">
          <div
            id={qrCodeRegionId}
            className={`w-full min-h-[300px] ${isScanning ? "bg-black" : "bg-muted"}`}
          />
          
          {!isScanning && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center space-y-4 p-6">
                <Camera className="w-16 h-16 mx-auto text-primary animate-pulse-glow" />
                <p className="text-muted-foreground">
                  Click start to begin scanning
                </p>
              </div>
            </div>
          )}

          {isScanning && scanStatus === "processing" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center space-y-4 p-6">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-white mx-auto"></div>
                <p className="text-white text-lg">Processing...</p>
              </div>
            </div>
          )}

          {isScanning && scanStatus === "success" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center space-y-4 p-6">
                <CheckCircle className="w-16 h-16 mx-auto text-green-500" />
                <p className="text-white text-lg">Checked In!</p>
              </div>
            </div>
          )}

          {isScanning && scanStatus === "error" && (
            <div className="absolute inset-0 flex items-center justify-center bg-black/70">
              <div className="text-center space-y-4 p-6">
                <X className="w-16 h-16 mx-auto text-red-500" />
                <p className="text-white text-lg">Not Checked In</p>
              </div>
            </div>
          )}

          {isScanning && scanStatus === "idle" && (
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute inset-0 border-2 border-accent/50 rounded-lg m-6">
                <div className="absolute inset-x-0 h-0.5 bg-accent/80 animate-scan-line" />
              </div>
            </div>
          )}
        </div>

        {scannerError && (
          <div className="p-4 bg-destructive/10 border-t border-destructive/20">
            <div className="flex items-center gap-2 text-destructive">
              <XCircle className="w-5 h-5" />
              <p className="text-sm">{scannerError}</p>
            </div>
          </div>
        )}
      </Card>

      <Button
        onClick={isScanning ? stopScanner : startScanner}
        className="w-full h-12 text-lg font-semibold"
        variant={isScanning ? "destructive" : "default"}
        disabled={scanStatus === "processing"}
      >
        {isScanning ? (
          <>
            <XCircle className="w-5 h-5 mr-2" />
            Stop Scanning
          </>
        ) : (
          <>
            <Camera className="w-5 h-5 mr-2" />
            Start Scanning
          </>
        )}
      </Button>
    </div>
  );
};

export default QRScanner;