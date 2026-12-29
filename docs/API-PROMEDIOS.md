# API de promedios (para el sitio de Fede)

`GET https://www.utnrep.app/api/promedios` con el encabezado `Authorization: Bearer <clave>`.

Devuelve, para cada materia que tiene cursos cargados, su promedio y cantidad de reseñas y los de cada curso, con los links a UTN REP. No trae textos de reseñas ni datos de usuarios.

## Qué tiene que hacer Pato (una sola vez)

1. **Inventar la clave.** Con el generador de contraseñas del navegador o el de passwords.google.com: 40 letras y números, sin símbolos. No la pegues en el chat ni en el repositorio.
2. **Cargarla en Vercel.** https://vercel.com, proyecto de UTN REP, **Settings**, **Environment Variables**. En **Key** escribí `PROMEDIOS_CLAVE`, en **Value** la clave, en **Environments** dejá marcado solo **Production** y tocá **Save**. Tiene que verse la fila `PROMEDIOS_CLAVE` con "Production".
3. **Dejar pasar la ruta en el Firewall.** Si no, la Bot Protection le contesta 429 al servidor de Fede, como pasaba con el cron. Vercel, proyecto, pestaña **Firewall**, la regla **"Telegram webhook y cron de mails"** (la de tipo Bypass), **Edit**. Sumá una condición más: **Request Path**, **Equals**, `/api/promedios`, con **OR** como las otras. Tocá **Save** y después **Review Changes** y **Publish**. La regla tiene que mostrar las cuatro rutas.
4. **Mergear** el pedido de merge. Al mergear a `main` se arma el deploy de producción y la variable ya queda tomada.
5. **Probar.** En Postman: `GET https://www.utnrep.app/api/promedios`, pestaña **Authorization**, tipo **Bearer Token**, pegá la clave y **Send**. Tiene que dar 200 con `"materias": [...]`. Sin clave da 401 `No autorizado.`
6. **Pasarle a Fede** la dirección y la clave por un canal privado (no por mail ni grupos).

Si un día hay que cambiar la clave: cambiás el valor en Vercel, hacés un push o merge (no "Redeploy") y le pasás la nueva a Fede.

## Formato

```json
{
  "actualizado": "2027-01-15T04:00:00.000Z",
  "escala": { "min": 1, "max": 5 },
  "fuente": "UTN REP: reseñas de estudiantes de Ingeniería en Sistemas, UTN FRC. Sitio no oficial.",
  "materias": [
    {
      "id": 2,
      "nombre": "Álgebra y Geometría Analítica",
      "anio": 1,
      "electiva": false,
      "url": "https://www.utnrep.app/materia/2",
      "promedio": 3.4,
      "cantidad": 41,
      "dictados": [
        { "id": 8, "comision": "1K1", "url": "https://www.utnrep.app/dictado/8", "promedio": 3.0, "cantidad": 6 }
      ]
    }
  ]
}
```

- `promedio`: de 1 a 5, con un decimal, igual al que muestra la página. Sin reseñas: `null` (y `cantidad` 0).
- Materia: el promedio de todas las reseñas de sus cursos (no el promedio de los promedios).
- `comision`: como se ve en el sitio. Los K van como en el horario (`1K1`, `1K9B`, `4K1A`); los intensivos van con su comisión, `1H10/50` (el horario dice "1H10 / Comisión 50").
- `anio`: de 1 a 5. Las electivas (`electiva: true`) son de 3.º, 4.º y 5.º.
- `actualizado`: el momento de la consulta (los datos son los de ese momento).
