# EduMath ML

Sistema web basado en Machine Learning para el rendimiento académico en matemáticas en estudiantes de 1.º, 2.º y 3.º de secundaria en Carabayllo 2026.

## ¿Qué incluye?

- Página de inicio con acceso al sistema.
- Registro de estudiantes.
- Registro de notas de pretest y postest.
- Cálculo de mejora académica.
- Predicción demostrativa de riesgo académico.
- Módulo de examen online con links de pretest y postest.
- Chatbot IA demostrativo por grado y área.
- Recomendación de videos para:
  - Aritmética
  - Álgebra
  - Razonamiento Matemático
  - Geometría
  - Trigonometría
- Dashboard con gráficos.
- Reporte exportable a CSV.

## Usuario de prueba

Usuario: `docente`  
Contraseña: `123456`

## Cómo publicar en GitHub Pages

1. Entra a GitHub.
2. Crea un repositorio nuevo, por ejemplo: `edumath-ml`.
3. Sube estos archivos:
   - `index.html`
   - `styles.css`
   - `app.js`
   - `.nojekyll`
   - carpeta `assets`
4. Entra al repositorio y abre **Settings**.
5. En el menú izquierdo entra a **Pages**.
6. En **Build and deployment**, selecciona:
   - Source: `Deploy from a branch`
   - Branch: `main`
   - Folder: `/root`
7. Guarda los cambios.
8. GitHub te dará un enlace parecido a:
   `https://tuusuario.github.io/edumath-ml/`

## Cómo cambiar los links del examen

Dentro de la página, entra al módulo **Examen online** y pega tus links reales de Google Forms, Microsoft Forms, Quizizz o Moodle.

También puedes editar directamente `app.js` y cambiar:

```js
const defaultExamLinks = {
  pretest: "https://forms.gle/COLOCA-TU-LINK-PRETEST",
  postest: "https://forms.gle/COLOCA-TU-LINK-POSTEST"
};
```

## Nota técnica

Esta versión es estática para GitHub Pages. La predicción ML es demostrativa con JavaScript.
Para implementar Machine Learning real con Python, se recomienda crear un backend con Flask o FastAPI y conectar el modelo entrenado con la página web.
