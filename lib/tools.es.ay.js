/* Spanish (US) translations - batch AY (Roman Numeral Converter).
   Schema mirrors lib/tools.js but uses calcKey instead of calculate,
   plus slug/enSlug for hreflang mapping. */
export const TOOLS_ES_AY = [
  {
    slug: 'convertidor-de-numeros-romanos',
    enSlug: 'roman-numeral-converter',
    lastReviewed: '2026-12-03',
    name: 'Convertidor de Números Romanos',
    tagline: 'Convierte cualquier número del 1 al 3999 en números romanos y al revés, con desglose de símbolos, validación estricta, modo fecha para tatuajes y monumentos, tabla del 1 al 100 y modo masivo. 100% en tu navegador, sin registro.',
    category: 'Herramientas de texto',
    badge: 'Rn',
    calcKey: 'romanStats',
    customComponent: 'roman-roman-numeral',
    inputs: [],
    metaTitle: 'Convertidor de Números Romanos en Línea Gratis [Número a Romano y al Revés]',
    metaDescription:
      'Convertidor gratis de números romanos en línea: convierte cualquier número del 1 al 3999 a números romanos y al revés, con desglose de símbolos, validación estricta, modo fecha y conversión masiva. 100% en tu navegador, sin registro.',
    keywords: 'convertidor de números romanos, número a romano, convertir número a romano, convertidor de numerales romanos, traductor de números romanos, romano a número, tabla de números romanos, convertidor de fecha romana, MCMXCIV convertidor',
    explainer:
      'Los números romanos usan siete símbolos: I es 1, V es 5, X es 10, L es 50, C es 100, D es 500 y M es 1000. Se leen de izquierda a derecha y se suman los valores, del mayor al menor, así que MDCLXVI suma 1666. Seis pares sustractivos mantienen cortas las cadenas largas: IV es 4, IX es 9, XL es 40, XC es 90, CD es 400 y CM es 900, así que un símbolo menor antes de uno mayor se resta en vez de sumarse. Solo I, X y C pueden restar, y solo de los dos valores superiores siguientes, por eso 49 es XLIX y nunca IL. Este conversor muestra el desglose de cada resultado: 1994 se lee como M más CM más XC más IV, o sea, 1000 más 900 más 90 más 4. Escribe un número del 1 al 3999, o pega un numeral y el número vuelve, con cada paso a la vista.\n\nLeer un año es la habilidad que la mayoría necesita de verdad. Divídelo en miles, centenas, decenas y unidades, y convierte cada parte: MCMXCIV es M por 1000, CM por 900, XC por 90 e IV por 4, que suman 1994, y MMXXVI es MM por 2000, XX por 20 y VI por 6, es decir, 2026. La misma regla explica la única excepción famosa que verás en la calle: las esferas de los relojes casi siempre escriben IIII para el 4 en vez de IV, una tradición que los relojeros mantuvieron por el equilibrio visual frente al VIII del otro lado de la esfera, y porque cuatro trazos idénticos eran más fáciles de leer de un vistazo. También verás números romanos en capítulos de libros, monarcas como Isabel II, años de copyright de películas, el Super Bowl, esquemas, piedras angulares y tatuajes, por eso el modo fecha convierte un día, un mes y un año en una fecha romana con puntos, por ejemplo 30/11/2026 se convierte en XXX.XI.MMXXVI.\n\nDos límites honestos dan forma al sistema. No hay cero ni símbolo por encima de M, así que el rango se detiene en 3999. El conversor es estricto con la forma a propósito: IIII se rechaza y sugiere IV, VV se rechaza y sugiere X, e IC, IL y VX también se rechazan, porque cada uno rompe la regla sustractiva. La tabla del 1 al 100 carga cualquier fila con un clic, y el modo masivo convierte un valor por línea en cualquier dirección, así que una lista entera de años se convierte de una sola vez. Todo corre en tu navegador y nada de lo que escribes se sube. Usa el Convertidor de Timestamp Unix cuando una fecha necesite un valor epoch en vez de letras romanas, el Convertidor de Binario a Texto para el otro sistema numérico clásico, y el Convertidor de Mayúsculas para ordenar las mayúsculas de un numeral pegado desde un documento.',
    faqs: [
      { q: '¿Cómo convierto un número a número romano?', a: 'Escribe un número entero del 1 al 3999 en el campo de número y el numeral romano aparece en vivo, con su desglose de símbolos debajo. Prueba con 1994 y obtienes MCMXCIV, mostrado como M más CM más XC más IV. Copia el resultado con un clic, o usa un valor de ejemplo para ver un año famoso convertido.' },
      { q: '¿Cómo convierto un número romano de vuelta a número?', a: 'Pega o escribe el numeral en el campo romano y el número aparece en vivo. Las minúsculas también funcionan: mcmxciv se convierte en 1994. El conversor es estricto con la forma, así que un numeral no estándar como IIII se rechaza y se sugiere la forma estándar IV.' },
      { q: '¿Por qué el 4 se escribe IV y no IIII?', a: 'Los números romanos usan la resta para evitar repetir un símbolo cuatro veces: IV significa 5 menos 1, es decir, 4. La misma regla da IX para el 9, XL para el 40, XC para el 90, CD para el 400 y CM para el 900. Solo I, X y C pueden restar, y solo de los dos valores superiores siguientes, por eso 49 es XLIX y nunca IL.' },
      { q: '¿Cuál es el número romano más grande que puedo convertir?', a: '3999, que es MMMCMXCIX. No hay símbolo por encima de M para 1000 ni cero en el sistema, así que 4000 y más no se pueden escribir en numerales romanos estándar. El conversor rechaza los números fuera del 1 al 3999 con un mensaje claro en vez de adivinar.' },
      { q: '¿Cómo escribo una fecha en números romanos?', a: 'Cambia al modo fecha, escribe el día, el mes y el año, y la herramienta devuelve una fecha romana con puntos. Por ejemplo, 30/11/2026 se convierte en XXX.XI.MMXXVI. Esta es la forma usada en tatuajes, monumentos, piedras angulares y esferas de reloj, donde cada parte de la fecha se convierte por separado y se une con puntos.' },
      { q: '¿Por qué los relojes muestran IIII en vez de IV?', a: 'Es una tradición relojera, no un error. Cuatro trazos idénticos equilibran el VIII del otro lado de la esfera, y IIII era más fácil de fundir y de leer de un vistazo en las primeras esferas de reloj. El conversor usa la forma estándar moderna IV, y marca IIII como no estándar cuando la pegas.' },
    ],
  },
];
