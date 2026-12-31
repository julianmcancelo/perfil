import Barra from '@/components/Barra';
import Frente from '@/components/Frente';
import Edificio from '@/components/Edificio';
import Recorrido from '@/components/Recorrido';
import Tecnologias from '@/components/Tecnologias';
import Contacto from '@/components/Contacto';
import Ficha from '@/components/Ficha';
export default function Inicio() { return <><a className="saltar" href="#proyectos">Ir a los proyectos</a><Barra /><main><Frente /><Edificio /><Recorrido /><Tecnologias /><Contacto /></main><Ficha /></>; }
