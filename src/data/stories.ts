// Historias que cuenta la gente si se le escucha (botón «Escucharle», cuesta
// minutos de reloj). Se cuentan en serio: aquí no hay chiste.
// Cada una sirve para unos orígenes ('*' = cualquiera) y, a veces, solo a partir de cierta edad.

export interface LifeStory { origins: string[]; hint: string; lines: string[]; minAge?: 0 | 1 | 2; sex?: 'M' | 'F' }

export const STORIES: LifeStory[] = [
  {
    origins: ['marruecos', 'senegal', 'nigeria'], hint: 'Se le ve cansado/a. Mira mucho el reloj de la pared, como si contara algo.',
    lines: [
      'Vine en una patera desde Tarfaya. Éramos cuarenta y tres. Llegamos treinta y nueve.',
      'Uno era mi primo Ismael. Tenía diecisiete años. Se le cayó el agua del bidón y fue a por ella.',
      'Su madre todavía me escribe para preguntarme si estoy seguro. Le digo que no. Es mentira, pero le digo que no.',
      'Por eso vengo a todas las ventanillas que me dicen. Él no pudo hacer cola. Yo la hago por los dos.',
    ],
  },
  {
    origins: ['ucrania'], hint: 'Da un respingo cada vez que suena el timbre de la ventanilla.',
    lines: [
      'En Járkov vivíamos en un noveno. Cuando sonaban las sirenas bajábamos al metro con los gatos en una bolsa de deporte.',
      'Una noche no bajamos porque mi madre no podía con las escaleras. Esa noche cayó en el edificio de enfrente.',
      'Mi marido se quedó. Hablamos por vídeo los domingos, si hay cobertura. Hace tres domingos que no hay cobertura.',
      'Perdone. El timbre de su ventanilla suena igual que la alarma del móvil de entonces. Ya está. Ya se me pasa.',
    ],
  },
  {
    origins: ['*'], sex: 'F', hint: 'Lleva gafas de sol dentro del edificio. Debajo se adivina un moratón amarillento.',
    lines: [
      'Me fui de casa hace dos meses. Con la niña, una mochila y el cargador del móvil. El cargador se me olvidó.',
      'Él sigue en el piso. El piso está a su nombre. La denuncia, a la mía. Así son las cosas.',
      'En la casa de acogida me dijeron que pidiera esta ayuda. Que con esto y lo del comedor podía alquilar una habitación.',
      'No le cuento esto para que me dé pena. Se lo cuento porque si me lo deniega, la próxima vez que me lo pregunten igual vuelvo. Y no quiero volver.',
    ],
  },
  {
    origins: ['local', 'spain', 'gitano'], hint: 'Lleva el pelo húmedo y una bolsa de plástico con papeles dentro de otra bolsa.',
    lines: [
      'Lo de la riada. Teníamos el bajo en la calle del barranco. El agua subió en veinte minutos.',
      'Subí a mi padre a la mesa, luego al armario. El armario flotó. Mi padre no sabía nadar y yo tampoco, pero yo tuve suerte.',
      'Los papeles los guardo ahora en dos bolsas. Las fotos no se salvaron. Tengo una de él que me mandó mi prima por WhatsApp. Está pixelada.',
      'El seguro dice que el bajo «no era vivienda habitual». Vivíamos allí treinta años. Yo qué sé qué es habitual.',
    ],
  },
  {
    origins: ['*'], minAge: 1, hint: 'Lleva una carpeta muy gastada, con una foto de un chaval sujeta con un clip.',
    lines: [
      'Es mi hijo. Bueno, era. Se llama Álex. Se llamaba. Todavía no me sale el pasado.',
      'Una moto, una rotonda, un camión que no le vio. Tenía veintidós años y un contrato de prácticas.',
      'Desde entonces no trabajo bien. Me despidieron «por bajo rendimiento». Tenían razón: rindo poco. Me levanto y ya he gastado lo del día.',
      'Le enseño la foto porque así existe un rato más. Perdone. Ya puede seguir.',
    ],
  },
  {
    origins: ['venezuela', 'colombia', 'ecuador'], hint: 'Le tiembla la voz al dar el nombre. Repite su fecha de nacimiento como quien se la ha aprendido de memoria.',
    lines: [
      'Crucé el Darién con mi hermana. Ocho días de selva. Ella llevaba al bebé en una mochila al revés, por delante.',
      'El cuarto día vimos a un señor sentado contra un árbol. Pensamos que descansaba. No descansaba.',
      'Desde entonces no puedo dormir con la luz apagada. En el piso compartido se quejan. Pago yo la luz, les digo.',
      'Aquí la gente se queja de las colas. Yo hago colas encantado/a. En una cola nadie se muere.',
    ],
  },
  {
    origins: ['*'], hint: 'Tiene las manos llenas de cortes viejos y una venda nueva.',
    lines: [
      'Me caí de un andamio en una obra. Tercer piso. Sin arnés, porque el arnés «retrasaba».',
      'El encargado me llevó al hospital y dijo que me había caído en mi casa. Que si decía la verdad, no volvía a trabajar en ninguna obra del pueblo.',
      'Dije la verdad. No he vuelto a trabajar en ninguna obra del pueblo.',
      'La empresa sigue construyendo. Ahora hace las viviendas sociales. Qué cosas.',
    ],
  },
  {
    origins: ['*'], minAge: 2, hint: 'Lleva un abrigo demasiado grande. Huele a residencia: lejía y colonia de baño.',
    lines: [
      'Mi mujer murió en la residencia, en lo del virus. No me dejaron entrar. La vi por una tablet que sujetaba una auxiliar muy joven.',
      'La auxiliar lloraba más que yo. Le dije «no llore, hija». Fue lo último que oyó mi mujer de mí: «no llore, hija», a otra.',
      'Ahora vivo en su piso, que era de alquiler. El casero dice que el contrato era de ella.',
      'Tenemos cincuenta y un años de casados y el contrato era de ella. Mire usted.',
    ],
  },
  {
    origins: ['*'], hint: 'Se le escapa una risa nerviosa en mitad de las frases, sin venir a cuento.',
    lines: [
      'Dormí en el coche siete meses. Un Seat Ibiza. Con mi hijo de nueve años detrás, en una esterilla de playa.',
      'Por las mañanas lo llevaba al colegio y le decía que no se lo contara a nadie. Se lo contó a la profesora. Menos mal.',
      'Los servicios sociales nos encontraron un cuarto. El cuarto es de un señor que cobra cuatrocientos por una cama y un enchufe.',
      'Me río por no… bueno. Ya sabe. Me río.',
    ],
  },
  {
    origins: ['rumania', 'nigeria', 'colombia'], sex: 'F', hint: 'No mira a los ojos. Cuando alguien de la cola alza la voz, se encoge.',
    lines: [
      'Me trajeron con una oferta de trabajo en un hotel. No había hotel. Había un piso y un hombre con mi pasaporte en el bolsillo.',
      'Tres años. Salí gracias a una enfermera del centro de salud que se dio cuenta. Se llamaba Pilar. Le debo la vida a una tal Pilar.',
      'Ahora estoy en un programa. Me enseñan a hacer currículums. El mío tiene un hueco de tres años que no sé cómo explicar.',
      'Usted no lo ponga en ningún sitio, por favor. Solo quería que alguien de un despacho lo supiera.',
    ],
  },
  {
    origins: ['pakistan', 'china', 'marruecos'], hint: 'Lleva un parche en la ceja y la camisa abotonada hasta arriba.',
    lines: [
      'Me pegaron a la salida del metro. Tres chavales. Me llamaron cosas y luego me rompieron la nariz.',
      'En comisaría me preguntaron si tenía los papeles en regla. Antes de preguntarme quién me había pegado.',
      'Mi hijo nació aquí. Esa noche me preguntó si nos íbamos a ir. Le dije que no. Luego me encerré en el baño.',
      'Sigo abriendo la tienda todos los días. Si cierro, ganan ellos. Si abro, a lo mejor también. Pero abro.',
    ],
  },
  {
    origins: ['local', 'spain'], hint: 'Viste de traje, pero el traje es de otra época y le queda grande.',
    lines: [
      'Fui director de una sucursal bancaria veinte años. Firmé hipotecas a gente que no podía pagarlas porque me lo mandaban.',
      'Luego me echaron a mí. Luego me desahuciaron a mí. Con una hipoteca que firmé yo mismo, con mi propio boli.',
      'Mi mujer se fue. Mis hijos no me hablan. Al último que desahucié lo veo a veces en el parque. Me saluda. No sé por qué me saluda.',
      'Supongo que vengo a que me pase lo que les hacía yo. Haga lo que tenga que hacer.',
    ],
  },
  {
    origins: ['*'], hint: 'Trae un informe médico doblado en cuatro, muy sobado, que no le ha pedido nadie.',
    lines: [
      'Tengo cáncer. Mama. Estoy en el segundo ciclo de quimio. Esto es una peluca, por si se lo preguntaba. Es buena, ¿eh?',
      'En el trabajo me renovaron hasta que se enteraron. «Reestructuración», dijeron. Reestructuraron solo mi puesto.',
      'El médico dice que voy bien. El casero dice que voy dos meses tarde. Los dos tienen razón.',
      'No quiero la ayuda por pena. La quiero porque el día de la quimio no puedo ir a limpiar escaleras. El resto de días, sí.',
    ],
    sex: 'F',
  },
  {
    origins: ['gitano'], hint: 'Lleva una foto de carné de un crío en la funda del móvil, muy gastada.',
    lines: [
      'A mi Rafi lo pararon los municipales cuatro veces en un mes. Por mirar. Por estar. Por ser.',
      'La quinta vez echó a correr del miedo. Se cayó por las escaleras del puente. Se rompió la cadera con diecinueve años.',
      'Ahora camina con muleta y nadie le para. Ya no hace falta, dice él. Ya se ve de lejos que no va a correr.',
      'Le cuento esto para que sepa que cuando dicen «los de siempre», hablan de mi Rafi.',
    ],
  },
  {
    origins: ['*'], minAge: 1, hint: 'Huele un poco a alcohol, pero es de la colonia barata. Lo dice antes de que usted lo piense.',
    lines: [
      'Estuve en la calle un año y medio. Dormía en el cajero del Sabadell. Me despertaba el guardia a las seis para que no lo vieran los clientes.',
      'Una noche me quemaron los cartones unos chavales. Por grabarlo. El vídeo tiene muchas visitas, me dijeron.',
      'Llevo once meses en un piso de una ONG. Once meses sin beber. Tengo una medalla de plástico. Quiero llegar a la de metal.',
      'Esta ayuda es la diferencia entre la medalla de metal y el cajero. No exagero. Ojalá exagerara.',
    ],
  },
];

/** Elige una historia para alguien (o ninguna). */
export function storyFor(r: () => number, origin: string, sex: 'M' | 'F', age: 0 | 1 | 2): LifeStory | undefined {
  const pool = STORIES.filter((s) => (s.origins.includes('*') || s.origins.includes(origin)) && (!s.sex || s.sex === sex) && (s.minAge === undefined || age >= s.minAge));
  if (!pool.length) return undefined;
  // las específicas de su origen, un poco más probables
  const specific = pool.filter((s) => !s.origins.includes('*'));
  const from = specific.length && r() < 0.55 ? specific : pool;
  return from[Math.floor(r() * from.length)];
}

/** «cansado/a» → la forma que toca. */
export const gendered = (t: string, sex: 'M' | 'F') => t.replace(/(\p{L}+)o\/a\b/gu, (_, stem) => stem + (sex === 'F' ? 'a' : 'o'));
