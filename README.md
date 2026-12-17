# Portafolio profesional · Bryan Ramos Borjas (Alexis)

Portafolio web de **Bryan Ramos Borjas**, desarrollador Full Stack en Lima, Perú. La portada es un mini mundo isométrico donde un personaje camina por un cuarto y cada objeto lleva a una sección del portafolio.

**Ver en vivo:** https://portafolio-profesional-one-rho.vercel.app

## Qué incluye

- **Mini mundo isométrico** dibujado en Canvas 2D: se recorre con teclado (WASD o flechas), clic o joystick táctil en celulares. Cada objeto abre una sección: Proyectos, Sobre mí, Skills, Certificados, Contacto, Redes, Veyqora, un rompecabezas y música.
- **Proyectos** con capturas, filtros por categoría y enlaces a cada repositorio.
- **Certificaciones** de Cisco (DevNet Associate, IT Essentials, Packet Tracer) con su PDF.
- **Núcleo 3D** interactivo hecho con three.js, que se carga solo al llegar a su sección.
- **Fluido en cualquier dispositivo**: el mini mundo ajusta su calidad según el equipo (resolución, sombras) para ir suave en iPhone, Android, tablets y PC, en Chrome, Safari, Firefox, Edge y Brave.

## Tecnologías

| Área | Herramientas |
| --- | --- |
| Interfaz | React 18, Vite 5, CSS propio |
| Animación | Framer Motion, Canvas 2D |
| 3D | three.js, @react-three/fiber |
| Íconos | react-icons |
| Calidad | ESLint |
| Despliegue | Vercel (se publica solo al subir a `main`) |

## Estructura

```
├── public/
│   ├── certificados/        PDF e imágenes de las certificaciones
│   ├── proyectos/           capturas de cada proyecto (p1.jpg … p10.jpg)
│   ├── webs/iskra/          sitio estático de ejemplo enlazado desde proyectos
│   └── *.jpg                fotos de perfil y del rompecabezas
├── src/
│   ├── components/
│   │   ├── secciones/       una por sección: Header, Hero, Manifesto, Projects,
│   │   │                    About, Skills, Certs, Contact, Footer
│   │   └── ui/              piezas reutilizables: Reveal, Tilt, Seal, ViewSwitch,
│   │                        icons, Orb (núcleo 3D)
│   ├── mundo/               el mini mundo: motor (engine.js), vista (Mundo.jsx) y estilos
│   ├── hooks/               useScroll, useClock
│   ├── lib/vuesax/          botón "copiar correo" (web component)
│   ├── data.js              todo el contenido editable: perfil, proyectos, skills, certificados
│   ├── App.jsx              arma la página y la transición mundo → portafolio
│   ├── main.jsx             punto de entrada
│   └── index.css            estilos globales
├── index.html
├── vite.config.js
└── package.json
```

Para cambiar textos, proyectos o certificados basta con editar `src/data.js`.

## Correr en local

Requisitos: Node.js 18 o superior.

```bash
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm run build      # versión de producción en dist/
npm run preview    # sirve la versión de producción
npm run lint       # revisa el código con ESLint
```

## Despliegue

El repositorio está conectado a Vercel. Cada cambio que se sube a la rama `main` se publica automáticamente en https://portafolio-profesional-one-rho.vercel.app.

## Contacto

- GitHub: [@Veyqora-alexis](https://github.com/Veyqora-alexis)
- El correo, WhatsApp y redes están en la sección **Contacto** del portafolio.
