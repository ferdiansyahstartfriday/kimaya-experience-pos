import { useEffect, useRef, useState } from 'react';
import { Modal } from './ui';

type Detector = { detect: (v: HTMLVideoElement) => Promise<{ rawValue: string }[]> };
type DetectorCtor = new (o: { formats: string[] }) => Detector;

// Scan QR lewat kamera memakai BarcodeDetector bawaan browser (Chrome Android/macOS). Scanner USB tidak perlu ini:
// ia mengetik kode ke kolom input seperti keyboard. Browser tanpa BarcodeDetector diberi tahu supaya mengetik kodenya.
export default function ScanKode({ onKode, onClose }: { onKode: (kode: string) => void; onClose: () => void }) {
    const video = useRef<HTMLVideoElement>(null);
    const [pesan, setPesan] = useState('Arahkan kamera ke QR pada struk voucher.');

    useEffect(() => {
        const Detektor = (window as unknown as { BarcodeDetector?: DetectorCtor }).BarcodeDetector;
        if (!Detektor || !navigator.mediaDevices?.getUserMedia) {
            setPesan('Browser ini belum mendukung scan kamera. Ketik kodenya atau pakai scanner USB.');
            return;
        }
        let stream: MediaStream | undefined;
        let timer: number | undefined;
        const d = new Detektor({ formats: ['qr_code'] });
        navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } }).then(async (s) => {
            stream = s;
            if (!video.current) return;
            video.current.srcObject = s;
            await video.current.play();
            timer = window.setInterval(async () => {
                const hit = video.current ? await d.detect(video.current).catch(() => []) : [];
                if (hit[0]) { window.clearInterval(timer); onKode(hit[0].rawValue); }
            }, 300);
        }).catch(() => setPesan('Kamera tidak bisa dibuka. Izinkan akses kamera di browser, atau ketik kodenya.'));

        return () => { window.clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
    }, []);

    return (
        <Modal title="Scan QR voucher" sub={pesan} onClose={onClose}>
            <video ref={video} muted playsInline className="aspect-video w-full rounded-2xl bg-[#1F1A16]" />
        </Modal>
    );
}
