'use client';
import { useState } from 'react';
export default function Copiar({ texto }: { texto: string }) { const [si, setSi] = useState(false); return <button type="button" className="boton" onClick={() => void navigator.clipboard.writeText(texto).then(() => { setSi(true); setTimeout(() => setSi(false), 2000); }).catch(() => {})}><span aria-live="polite">{si ? 'Copiado' : 'Copiar'}</span></button>; }
