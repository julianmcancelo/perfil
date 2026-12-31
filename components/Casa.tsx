'use client';
import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
export default function Casa() {
  const r = useRef<HTMLElement>(null), q = useReducedMotion(), { scrollYProgress: s } = useScroll({ target: r, offset: ['start end', 'center center'] }), corte = useTransform(s, [0, 1], q ? ['inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)'] : ['inset(22% 26% 22% 26%)', 'inset(0% 0% 0% 0%)']), zoom = useTransform(s, [0, 1], q ? [1, 1] : [1.25, 1]);
  return <section ref={r} id="casa" className="casa" data-tono="claro"><motion.a href={process.env.NEXT_PUBLIC_CASA ?? '/casa'} style={{ clipPath: corte }}><motion.img src="./casa-3d.jpg" alt="Escritorio de Julián modelado en 3D, con su computadora, el televisor y sus cuadros" width={1280} height={900} style={{ scale: zoom }} /><span className="pie"><strong>También modelé mi casa en 3D</strong><span>Se recorre en el navegador, con la computadora y la tele funcionando.</span><span className="boton lleno">Recorrer la casa</span></span></motion.a></section>;
}
