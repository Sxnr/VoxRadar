# Guion de la reunión de demostración (versión 1)

Fuente: `src/core/meeting-script.js` (frases, hablantes y tiempos) y `src/core/simulation.js` (regla de "Turno libre").

- Reunión: **Junta de vecinos (demostración)**, duración total **92 s**.
- Ubicación: ángulo de cada persona en el radar (0° = al frente, arriba; crece en sentido horario) y la dirección que muestra la app (`directionLabel` en `src/core/speakers.js`). "Tú" estás al centro.
- **Turno libre:** la app lo muestra cuando pasan **1,5 s** sin que nadie hable (`PAUSE_MS = 1500`). Las pausas no están escritas en el guion; se deducen de los huecos entre frases y se marcan abajo como filas aparte.
- Los segundos son a velocidad normal (`velocidad=1`). Con `?t=48#/radar` la reunión empieza justo antes de la pausa más larga (51,5 s).

## Personas

| Persona | Ángulo | Ubicación en el radar |
| --- | --- | --- |
| Persona 1 | 0° | al frente |
| Persona 2 | 70° | a la derecha |
| Persona 3 | 140° | atrás a la derecha |
| Persona 4 | 220° | atrás a la izquierda |
| Persona 5 | 295° | adelante a la izquierda |

## Guion

| Segundo | Persona | Ubicación en el radar | Frase |
| --- | --- | --- | --- |
| 0 – 6 | Persona 1 | al frente (0°) | Bueno, empecemos. Hoy tenemos que decidir la fecha de la once de fin de año. |
| 7 – 12 | Persona 2 | a la derecha (70°) | Yo propongo el sábado 20, porque el 27 mucha gente sale de viaje. |
| 11,5 – 16 | Persona 3 | atrás a la derecha (140°) | ¿El 20? Ese día hay feria en la plaza. |
| 12,5 – 17 | Persona 4 | atrás a la izquierda (220°) | Podríamos hacerlo en la tarde, después de la feria. |
| 18 – 24 | Persona 1 | al frente (0°) | Ordenémonos un poco. ¿Quién está de acuerdo con el sábado 20 en la tarde? |
| 25 – 29 | Persona 5 | adelante a la izquierda (295°) | Yo estoy de acuerdo, pero hay que ver quién trae qué. |
| 29,5 – 34 | Persona 2 | a la derecha (70°) | Yo puedo llevar las bebidas. |
| 30,5 – 33,5 | Persona 3 | atrás a la derecha (140°) | Y yo me encargo del pan amasado. |
| **35,5 – 36** | **— PAUSA · Turno libre —** | — | *(0,5 s; nadie habla desde el segundo 34)* |
| 36 – 42 | Persona 4 | atrás a la izquierda (220°) | Falta definir el lugar. La sede está ocupada hasta las seis. |
| 42,5 – 47 | Persona 1 | al frente (0°) | Entonces empezamos a las siete en la sede. |
| 47,5 – 50 | Persona 3 | atrás a la derecha (140°) | Me parece bien. |
| **51,5 – 56** | **— PAUSA · Turno libre —** | — | *(4,5 s; nadie habla desde el segundo 50)* |
| 56 – 62 | Persona 5 | adelante a la izquierda (295°) | Otra cosa: hay que avisarles a los vecinos que no vinieron hoy. |
| 62,5 – 68 | Persona 2 | a la derecha (70°) | Yo mando un mensaje al grupo de WhatsApp. |
| 63,5 – 67 | Persona 4 | atrás a la izquierda (220°) | Y yo pego un aviso en el almacén. |
| **69,5 – 70** | **— PAUSA · Turno libre —** | — | *(0,5 s; nadie habla desde el segundo 68)* |
| 70 – 76 | Persona 1 | al frente (0°) | Perfecto. ¿Alguien más quiere agregar algo antes de cerrar? |
| **77,5 – 84** | **— PAUSA · Turno libre —** | — | *(6,5 s; nadie habla desde el segundo 76)* |
| 84 – 90 | Persona 1 | al frente (0°) | Bueno, muchas gracias a todos. Nos vemos el sábado 20 a las siete. |
| **91,5 – 92** | **— PAUSA · Turno libre —** | — | *(nadie habla desde el segundo 90; la reunión termina en el segundo 92)* |

## Notas para la prueba

- Hay habla superpuesta en 11,5–16 s (Personas 2, 3 y 4), 29,5–34 s (Personas 2 y 3) y 62,5–68 s (Personas 2 y 4). En esos tramos el radar marca como hablante principal a quien empezó primero.
- Si la persona activa **"Avisarme en la pausa"**, el aviso de Turno libre (pantalla y vibración) salta en la **primera pausa que empiece después** de activarlo. Por ejemplo, si lo activa entre los segundos 36 y 51, el aviso salta en el **51,5**.
- Las pausas de 35,5 s y 69,5 s duran solo medio segundo, así que el indicador "Turno libre" se ve apenas un instante.
