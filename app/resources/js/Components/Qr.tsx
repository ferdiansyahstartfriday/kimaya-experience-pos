import QRCode from 'qrcode';
import { useEffect, useState } from 'react';

// QR sebagai SVG (tajam di layar dan di cetakan struk). Isinya teks apa adanya, mis. kode voucher.
export default function Qr({ value, size = 96, className = '' }: { value: string; size?: number; className?: string }) {
    const [svg, setSvg] = useState('');
    useEffect(() => { QRCode.toString(value, { type: 'svg', margin: 0 }).then(setSvg); }, [value]);

    return <div style={{ width: size, height: size }} className={`[&>svg]:size-full ${className}`} dangerouslySetInnerHTML={{ __html: svg }} />;
}
