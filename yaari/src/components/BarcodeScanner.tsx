import { useEffect, useRef, useState } from 'react';
import { Button } from './ui/button';
import { Camera, X, Image as ImageIcon } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
}

// Allowed formats we care about
const BARCODE_DETECTOR_FORMATS = [
  'ean_13',
  'ean_8',
  'upc_a',
  'upc_e',
  'code_128',
  'code_39',
] as const;

type DetectorFormat = (typeof BARCODE_DETECTOR_FORMATS)[number];

export function BarcodeScanner({ onScan }: BarcodeScannerProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [manualBarcode, setManualBarcode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const zxingReaderRef = useRef<any | null>(null);
  const barcodeDetectorRef = useRef<any | null>(null);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLiveScan();
    };
  }, []);

  const stopLiveScan = () => {
    try {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      if (zxingReaderRef.current) {
        try {
          zxingReaderRef.current.reset();
        } catch (e) {
          // ignore
        }
        zxingReaderRef.current = null;
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    } finally {
      setIsScanning(false);
    }
  };

  const startLiveScan = async () => {
    setError(null);
    // Ensure the <video> exists by rendering it first
    setIsScanning(true);
    // Wait one frame so the ref attaches
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const videoEl = videoRef.current;
    if (!videoEl) {
      setError('Video element not ready.');
      setIsScanning(false);
      return;
    }

    // Prefer native BarcodeDetector if available
    const hasBarcodeDetector = typeof (window as any).BarcodeDetector !== 'undefined';

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      videoEl.srcObject = stream;
      await videoEl.play();

      if (hasBarcodeDetector) {
        // Use native detector
        const Detector = (window as any).BarcodeDetector;
        const isFormatSupported = typeof Detector.getSupportedFormats === 'function'
          ? await Detector.getSupportedFormats()
          : BARCODE_DETECTOR_FORMATS;

        const formatsToUse = BARCODE_DETECTOR_FORMATS.filter((f) =>
          (isFormatSupported as DetectorFormat[]).includes(f as DetectorFormat)
        );

        barcodeDetectorRef.current = new Detector({ formats: formatsToUse });

        const tick = async () => {
          if (!videoRef.current || !barcodeDetectorRef.current) return;
          try {
            const results = await barcodeDetectorRef.current.detect(videoRef.current);
            if (results && results.length > 0) {
              const value = results[0].rawValue || results[0].rawText || results[0].value;
              if (value) {
                stopLiveScan();
                onScan(String(value));
                return;
              }
            }
          } catch {}
          rafRef.current = requestAnimationFrame(tick);
        };
        rafRef.current = requestAnimationFrame(tick);
      } else {
        // Fallback to ZXing for live video
        const { BrowserMultiFormatReader } = await import('@zxing/library');
        const reader = new BrowserMultiFormatReader();
        zxingReaderRef.current = reader;

        await reader.decodeFromVideoDevice(undefined, videoEl, (result: any) => {
          if (result && result.getText) {
            stopLiveScan();
            onScan(String(result.getText()));
          }
          // Ignore NotFoundException or empty frames
        });
      }
    } catch (e: any) {
      // Map common camera errors
      const message =
        e?.name === 'NotAllowedError'
          ? 'Camera permission was denied.'
          : e?.name === 'NotFoundError'
          ? 'No suitable camera found.'
          : e?.name === 'NotReadableError'
          ? 'Camera is in use by another application.'
          : e?.name === 'SecurityError'
          ? 'Camera access blocked by browser/security settings.'
          : 'Unable to access camera. Try Photo Scan instead.';
      setError(message);
      stopLiveScan();
    }
  };

  const handleManualLookup = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (manualBarcode.trim()) {
      onScan(manualBarcode.trim());
      setManualBarcode('');
    }
  };

  const onPhotoSelected = async (file: File) => {
    setError(null);
    try {
      // Load image element
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = reject;
        image.src = url;
      });

      // Prefer native detector if available
      if (typeof (window as any).BarcodeDetector !== 'undefined') {
        const Detector = (window as any).BarcodeDetector;
        const detector = new Detector({ formats: BARCODE_DETECTOR_FORMATS });
        const results = await detector.detect(img as any);
        if (results && results.length > 0) {
          const value = results[0].rawValue || results[0].rawText || results[0].value;
          if (value) {
            onScan(String(value));
            return;
          }
        }
      }

      // Fallback to ZXing decode from image
      const { BrowserMultiFormatReader } = await import('@zxing/library');
      const reader = new BrowserMultiFormatReader();
      const result = await reader.decodeFromImage(img);
      if (result?.getText) {
        onScan(String(result.getText()));
        return;
      }

      setError('No barcode found in photo. Try another angle or better lighting.');
    } catch (e) {
      setError('Failed to read barcode from photo.');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        {!isScanning ? (
          <Button type="button" variant="outline" onClick={startLiveScan} className="flex-1">
            <Camera className="h-4 w-4 mr-2" />
            Live Scan
          </Button>
        ) : (
          <Button type="button" variant="destructive" onClick={stopLiveScan} className="flex-1">
            <X className="h-4 w-4 mr-2" />
            Stop
          </Button>
        )}
      </div>

      <div className={`rounded-lg overflow-hidden border ${isScanning ? '' : 'hidden'}`}>
        <video ref={videoRef} className="w-full h-auto" playsInline muted />
      </div>

      {error && (
        <p className="text-sm text-destructive">{error}</p>
      )}

      <div className="flex gap-2">
        <input
          type="text"
          placeholder="Or enter barcode manually (e.g., 8809615055007)"
          value={manualBarcode}
          onChange={(e) => setManualBarcode(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleManualLookup();
            }
          }}
          className="flex-1 px-3 py-2 rounded-md border border-input bg-background text-sm"
        />
        <Button type="button" variant="secondary" onClick={() => handleManualLookup()} disabled={!manualBarcode.trim()}>
          Lookup
        </Button>
      </div>
    </div>
  );
}
