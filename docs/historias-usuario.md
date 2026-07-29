# Historias de usuario — BoardRutines

Formato: historia (Como/Quiero/Para) + escenarios en Gherkin + requerimientos técnicos + pruebas sugeridas.
Todas estas historias ya están **implementadas** (documentadas como evidencia del trabajo realizado).

---

## Épica 1: App base de rutinas

### HU-01: Ver rutinas del día
**Como** niño/a, **quiero** ver mis rutinas del día en una pantalla, **para** saber qué tengo que hacer.

```gherkin
Escenario: Ver lista de rutinas del día
  Dado que inicié sesión y seleccioné mi perfil
  Cuando entro a la pantalla de inicio
  Entonces veo mis rutinas de hoy ordenadas por hora, con nombre, color y estado

Escenario: Ver progreso del día
  Dado que tengo rutinas asignadas
  Cuando algunas ya están completadas
  Entonces veo una barra de progreso con el conteo completadas/total
```

**Requerimientos técnicos**
- `home.tsx`: filtra `routines` por `childId` y ordena por `time`.
- `ProgressBar.tsx`: calcula `completed/total`.
- Estado en `useAppStore` (Zustand), en memoria.

**Pruebas sugeridas**
- Las rutinas se muestran ordenadas por hora.
- El conteo de la barra coincide con `completedToday === true`.
- Las rutinas de otro niño no aparecen en la lista.

---

### HU-02: Crear rutina con imagen de referencia
**Como** papá/mamá, **quiero** crear una rutina con nombre, hora, color e imagen, **para** personalizar las tareas de mi hijo/a.

```gherkin
Escenario: Crear rutina exitosamente
  Dado que soy papá/mamá y estoy en la pantalla de inicio
  Cuando presiono "+" y completo nombre, hora, color e imagen
  Entonces la rutina se guarda y aparece un nuevo nodo en el tablero

Escenario: Validación de nombre vacío
  Dado que estoy en el formulario de crear rutina
  Cuando dejo el nombre vacío y presiono "Agregar rutina"
  Entonces veo una alerta pidiendo el nombre

Escenario: Acceso restringido
  Dado que soy niño/a
  Cuando intento entrar a la pantalla de crear rutina
  Entonces soy redirigido de vuelta a inicio
```

**Requerimientos técnicos**
- `RoutineForm.tsx`: campos `name`, `time`, `color`, `photoUri`.
- `expo-image-picker` para elegir la imagen (queda como URI local, no se sube a ningún servidor).
- `@react-native-community/datetimepicker` para la hora.
- `create-routine.tsx` → `addRoutine()` en `useAppStore`; redirige si `role !== 'parent'`.

**Pruebas sugeridas**
- Crear rutina sin imagen (debe mostrar el emoji por defecto).
- Crear rutina con imagen y verificar que se muestra en el nodo del tablero.
- Intentar guardar sin nombre y validar el mensaje de error.
- Verificar que un niño no puede acceder a esta pantalla.

---

### HU-03: Selección de perfil
**Como** miembro de la familia, **quiero** elegir mi perfil antes de ver mis rutinas, **para** que cada quien vea las suyas.

```gherkin
Escenario: Seleccionar un perfil
  Dado que inicié sesión
  Cuando veo la lista de perfiles de mi familia
  Entonces puedo tocar uno para ver sus rutinas

Escenario: Botón visible solo para el rol parent
  Dado que soy papá/mamá
  Cuando estoy en la pantalla de perfiles
  Entonces veo el botón "Agregar niño/a" (un niño/a no lo ve)
```

**Requerimientos técnicos**
- `profiles.tsx` con `useFocusEffect` + `listFamilyChildren(familyId)` (consulta Firestore).
- `useAppStore.setFamilyChildren()` sincroniza la lista real al estado local.

**Pruebas sugeridas**
- Un niño no ve el botón de agregar.
- La lista se actualiza al volver a la pantalla tras agregar un niño nuevo.
- Se muestra un indicador de carga mientras responde Firestore.

---

## Épica 2: Autenticación con Firebase

### HU-04: Iniciar sesión
**Como** usuario, **quiero** iniciar sesión con correo y contraseña, **para** que solo mi familia acceda a la información.

```gherkin
Escenario: Login exitoso
  Dado que tengo una cuenta registrada
  Cuando ingreso mi correo y contraseña correctos
  Entonces entro a la pantalla de selección de perfil

Escenario: Credenciales incorrectas
  Dado que ingreso una contraseña incorrecta
  Cuando presiono "Entrar"
  Entonces veo un mensaje de error claro (sin tecnicismos de Firebase)
```

**Requerimientos técnicos**
- `index.tsx`: `signInWithEmailAndPassword` (`@react-native-firebase/auth`).
- `lib/authErrors.ts`: traduce códigos de error de Firebase a mensajes legibles.

**Pruebas sugeridas**
- Login con credenciales válidas.
- Login con contraseña incorrecta / usuario inexistente.
- Campo de correo con `autoCapitalize="none"` (no falla por mayúsculas accidentales).

---

### HU-06: Sesión no persistente
**Como** familia que comparte el dispositivo, **quiero** que la app siempre pida credenciales al abrirla, **para** que no quede una sesión abierta por accidente.

```gherkin
Escenario: Reapertura de la app
  Dado que cerré completamente la app (no solo minimizada)
  Cuando la vuelvo a abrir
  Entonces veo la pantalla de login, sin sesión activa
```

**Requerimientos técnicos**
- `_layout.tsx`: fuerza `signOut(auth)` en cada montaje, antes de suscribirse a `onAuthStateChanged`.

**Pruebas sugeridas**
- Cerrar la app por completo (quitar de recientes) y reabrir: debe pedir login.
- Confirmar que minimizar (sin cerrar) no desloguea (comportamiento esperado de una sesión activa en curso).

---

### HU-07: Registro de cuenta familiar
**Como** papá/mamá nuevo, **quiero** registrar una cuenta familiar, **para** empezar a usar la app desde cero.

```gherkin
Escenario: Registro exitoso
  Dado que no tengo cuenta
  Cuando completo correo y contraseña (y su confirmación) en Registro
  Entonces se crea mi cuenta con rol "parent" y entro a selección de perfil

Escenario: Contraseñas no coinciden
  Dado que estoy en el formulario de registro
  Cuando la contraseña y su confirmación no coinciden
  Entonces veo un mensaje de error y no se crea la cuenta
```

**Requerimientos técnicos**
- `register.tsx`: `createUserWithEmailAndPassword` + `createParentFamily(uid)` (crea el doc `familyMembers/{uid}` con `role: "parent"`, `familyId: uid`).
- Fija el rol en el store inmediatamente tras el registro (evita condición de carrera con el listener de `_layout.tsx`).

**Pruebas sugeridas**
- Registrar cuenta nueva y verificar que aparece el botón "Agregar niño/a" (confirma rol parent).
- Intentar registrar con contraseñas distintas.
- Verificar en Firebase Console que se creó el documento `familyMembers/{uid}`.

---

## Épica 3: Roles reales por familia

### HU-08: Papá/mamá crea la cuenta de su hijo/a
**Como** papá/mamá, **quiero** crear la cuenta de mi hijo/a desde mi propia sesión sin cerrarla, **para** no tener que salir y volver a entrar.

```gherkin
Escenario: Crear cuenta de niño/a
  Dado que estoy logeado como parent
  Cuando completo nombre, correo y contraseña en "Agregar niño/a"
  Entonces se crea la cuenta del niño/a y yo sigo logeado como parent

Escenario: Acceso restringido
  Dado que soy niño/a
  Cuando intento entrar a "Agregar niño/a"
  Entonces soy redirigido a la pantalla de perfiles
```

**Requerimientos técnicos**
- `lib/secondaryAuth.ts`: crea una **app secundaria de Firebase** (`initializeApp` con nombre único) para registrar al niño sin afectar la sesión activa del padre; se destruye (`deleteApp`) al terminar.
- `add-child.tsx` → `createUserWithoutSigningOut()` + `addChildToFamily(childUid, familyId, name)`.

**Pruebas sugeridas**
- Crear un niño y confirmar que el padre sigue logeado (no hay que reingresar credenciales).
- Verificar en Firebase Console el nuevo usuario de Auth + el documento `familyMembers/{childUid}`.
- Verificar que un niño no puede acceder a esta pantalla.

---

### HU-09: Rol validado en el backend
**Como** sistema, **quiero** que el rol (parent/child) se valide en Firestore y no solo en la app, **para** que los permisos de editar/eliminar rutinas sean reales y seguros.

```gherkin
Escenario: Un niño no puede escribir el rol de otro
  Dado las reglas de seguridad de Firestore
  Cuando un usuario intenta crear un documento familyMembers que no es el suyo (y no es parent de esa familia)
  Entonces Firestore rechaza la escritura
```

**Requerimientos técnicos**
- Reglas de seguridad de Firestore con `get()` para verificar que quien escribe un `familyMembers/{childUid}` es efectivamente el parent de ese `familyId`.
- `role` y `familyId` se leen del store (`useAuthStore`), nunca de un toggle manual local.

**Pruebas sugeridas**
- Revisar (en Firebase Console → Rules Playground) que un usuario `child` no puede crear otro documento `familyMembers`.
- Confirmar que `useAppStore` ya no tiene un campo de rol manual (`activeRole` fue eliminado).

---

### HU-10: Ver los niños reales de la familia
**Como** papá/mamá, **quiero** ver en perfiles a todos los niños reales de mi familia (no datos de prueba), **para** seleccionar el correcto.

```gherkin
Escenario: Lista actualizada
  Dado que acabo de crear un niño/a
  Cuando vuelvo a la pantalla de perfiles
  Entonces veo su tarjeta en la lista, con avatar y nombre
```

**Requerimientos técnicos**
- `lib/family.ts` → `listFamilyChildren(familyId)`: query a `familyMembers` por `familyId` y `role == "child"`.
- Avatar (emoji + color) asignado de forma determinística según el `uid` (hash simple), ya que Firestore no guarda un avatar propio.

**Pruebas sugeridas**
- Crear dos niños y verificar que ambos aparecen con avatares distintos.
- Verificar que las estrellas (`stars`) de un niño ya existente no se reinician al refrescar la lista.

---

## Épica 4: Tablero de rutinas animado

### HU-11: Tablero tipo mapa de mundo
**Como** niño/a, **quiero** ver mis rutinas como un tablero con un camino curvo, **para** que se sienta como un juego.

```gherkin
Escenario: Ver el tablero
  Dado que tengo rutinas asignadas para hoy
  Cuando entro a inicio
  Entonces veo un nodo por cada rutina, conectados por un camino curvo
```

**Requerimientos técnicos**
- `RoutineBoard.tsx` + `react-native-svg` (`Svg`, `Path`) para el camino curvo (bezier entre nodos alternados izquierda/derecha).
- Posiciones calculadas dinámicamente según el número de rutinas (no son fijas).

**Pruebas sugeridas**
- Agregar una rutina y verificar que aparece un nodo nuevo, conectado al camino.
- Eliminar una rutina y verificar que su nodo desaparece y el camino se recalcula.

---

### HU-12: Avatar que avanza al completar tareas
**Como** niño/a, **quiero** que un muñequito camine/salte hacia la siguiente tarea al completarla, **para** tener una recompensa visual.
s
```gherkin
Escenario: Completar una rutina
  Dado que el muñequito está en la casilla de la rutina actual
  Cuando toco esa casilla para marcarla como completada
  Entonces veo la animación de celebración y el muñequito se mueve a la siguiente casilla pendiente

Escenario: Todas las rutinas completadas
  Dado que ya completé todas mis rutinas del día
  Cuando reviso el tablero
  Entonces el muñequito queda en la última casilla, marcada como completada
```

**Requerimientos técnicos**
- `react-native-reanimated`: `useSharedValue` + `withTiming` para mover el avatar, `withRepeat`/`withSequence` para el salto continuo.
- `Celebration.tsx` (Moti) reutilizado para el efecto de confeti al completar.
- Cálculo de "casilla actual" = primera rutina no completada (o la última, si todas lo están).

**Pruebas sugeridas**
- Completar rutinas en orden y verificar que el avatar se mueve a cada siguiente casilla pendiente.
- Completar una rutina "salteada" (no la primera pendiente) y verificar que el avatar recalcula bien la siguiente casilla actual.
- Verificar el auto-scroll del tablero hacia la casilla actual.

---

### HU-13: Editar y eliminar desde el tablero
**Como** papá/mamá, **quiero** seguir pudiendo editar y eliminar rutinas desde el nuevo tablero, **para** no perder el control que ya tenía con la lista anterior.

```gherkin
Escenario: Editar una rutina
  Dado que soy parent
  Cuando toco el ícono ✏️ de un nodo
  Entonces voy al formulario de edición de esa rutina

Escenario: Eliminar una rutina
  Dado que soy parent
  Cuando toco el ícono 🗑️ de un nodo y confirmo
  Entonces la rutina se elimina y su nodo desaparece del tablero

Escenario: Niño/a sin acceso a edición
  Dado que soy niño/a
  Cuando veo el tablero
  Entonces no veo los íconos de editar/eliminar (solo puedo completar la tarea)
```

**Requerimientos técnicos**
- `RoutineBoard.tsx`: botones ✏️/🗑️ renderizados solo si `isParent`.
- `Alert.alert` de confirmación antes de eliminar (`deleteRoutine` en `useAppStore`).

**Pruebas sugeridas**
- Editar el nombre/hora/color/imagen de una rutina y confirmar que el nodo se actualiza.
- Eliminar una rutina y cancelar la alerta (no debe borrarse).
- Confirmar que un niño no ve los botones de editar/eliminar.

---

## Épica 5: Calidad de código y documentación

### HU-14: Separar estilos del código de los componentes
**Como** desarrollador, **quiero** separar los estilos (`StyleSheet`) del código de cada componente en archivos propios, **para** que el código sea más fácil de mantener.

```gherkin
Escenario: Estructura de carpetas
  Dado el código fuente del proyecto
  Cuando reviso src/app y src/components
  Entonces cada pantalla/componente importa sus estilos desde src/styles/ o src/components/styles/, sin StyleSheet.create inline
```

**Requerimientos técnicos**
- 11 archivos `*.styles.ts` creados; `src/styles/` para pantallas (fuera del árbol que escanea Expo Router), `src/components/styles/` para componentes.
- Sin cambios de funcionalidad ni de UI.

**Pruebas sugeridas**
- `npx tsc --noEmit` sin errores.
- La app se ve y funciona igual que antes del refactor (verificado en dispositivo físico).
- Ningún archivo `.styles.ts` quedó dentro de `src/app/` directamente (para no romper el ruteo).

---

### HU-15: Documentar el flujo con un diagrama de secuencia
**Como** desarrollador, **quiero** un diagrama de secuencia del flujo de autenticación, roles y tablero, **para** documentar la arquitectura del proyecto.

```gherkin
Escenario: Consultar la documentación
  Dado que alguien nuevo se une al proyecto
  Cuando abre docs/flujo-implementacion.puml
  Entonces entiende el flujo completo: registro, login, creación de niños, selección de perfil y tablero
```

**Requerimientos técnicos**
- Diagrama en PlantUML (`docs/flujo-implementacion.puml`), visualizable con la extensión PlantUML de VS Code.

**Pruebas sugeridas**
- Renderizar el `.puml` y confirmar que no tiene errores de sintaxis.
- Revisar que cada flujo del diagrama corresponde a código real existente en el repo.

---

## Épica 6: Diseño responsivo

### HU-16: Layout adaptativo según tamaño de pantalla
**Como** usuario en cualquier dispositivo (celular o tablet), **quiero** que la app distribuya sus elementos según el espacio disponible, **para** que se vea organizada tanto en pantallas pequeñas como grandes.

```gherkin
Escenario: Perfiles en una tablet
  Dado que abro la app en una pantalla ancha (tablet)
  Cuando entro a "¿Quién eres?"
  Entonces los perfiles se organizan en varias columnas en vez de una sola lista angosta

Escenario: Tablero de rutinas en una tablet
  Dado que abro la app en una pantalla ancha
  Cuando entro a inicio
  Entonces el tablero (nodos, camino, muñequito) escala proporcionalmente sin verse diminuto ni descentrado

Escenario: Formularios en cualquier tamaño
  Dado que estoy en login, registro o crear/editar rutina
  Cuando la pantalla es angosta o ancha
  Entonces el margen lateral se ajusta proporcionalmente, sin contenido pegado a los bordes ni estirado de forma extraña

Escenario: Rotación o cambio de tamaño de ventana
  Dado que la app está abierta
  Cuando cambia el ancho disponible (rotación, modo split-screen)
  Entonces el layout se recalcula solo, sin necesidad de reiniciar la app
```

**Requerimientos técnicos**
- `useScreenMetrics()` (`src/hooks/useScreenMetrics.ts`): hook que expone ancho/alto de pantalla (`useWindowDimensions`) y un margen lateral (`gutter`) calculado como proporción del ancho disponible, no un valor fijo.
- `profiles.tsx`: número de columnas de la grilla calculado dividiendo el ancho disponible entre un ancho mínimo cómodo de tarjeta (200px) — no hay breakpoints fijos tipo "600px = 2 columnas".
- `RoutineBoard.tsx`: función `computeSizes()` deriva el tamaño del nodo, alto de fila, grosor del camino, tipografía y separaciones a partir de un único factor de escala calculado del ancho real disponible, manteniendo las proporciones del diseño original.
- Se eliminó el objeto `Layout` de anchos máximos fijos que existía en `theme.ts`.

**Pruebas sugeridas**
- Probar en un celular (angosto) y una tablet (Galaxy Tab S10 Lite, ancha) y confirmar que ambos se ven organizados, sin elementos cortados ni excesivamente estirados.
- Rotar el dispositivo o usar modo split-screen y confirmar que el layout se recalcula sin errores.
- Confirmar que el número de columnas en "¿Quién eres?" cambia según el ancho disponible real.
- Confirmar que el tablero de rutinas mantiene sus proporciones (nodo, camino, texto) en distintos tamaños de pantalla.

---

## Épica 7: Persistencia de datos

### HU-17: Persistencia de rutinas y completado del día en Firestore
**Como** papá/mamá o niño/a, **quiero** que las rutinas y su estado de completado sobrevivan a cerrar la app, **para** no perder el progreso del día ni tener que recrear las rutinas cada vez.

```gherkin
Escenario: La rutina sobrevive a reabrir la app
  Dado que soy parent y creo una rutina nueva
  Cuando cierro la app por completo y la vuelvo a abrir
  Entonces la rutina sigue apareciendo en el tablero

Escenario: El completado sobrevive a reabrir la app
  Dado que completé una rutina hoy
  Cuando cierro la app por completo y la vuelvo a abrir
  Entonces la rutina sigue marcada como completada (círculo y letrero en verde)

Escenario: Editar y eliminar persisten
  Dado que soy parent
  Cuando edito o elimino una rutina desde el tablero
  Entonces el cambio se refleja también después de reabrir la app

Escenario: Estrellas basadas en datos reales
  Dado que completé rutinas hoy
  Cuando veo el badge de estrellas en inicio o la tarjeta del niño en "¿Quién eres?"
  Entonces el número coincide con las rutinas realmente completadas hoy (no un contador que se resetea)
```

**Requerimientos técnicos**
- `src/lib/routines.ts`: dos colecciones — `routines` (definición: nombre, hora, color, días, sin fecha) y `routineCompletions` (un documento por rutina + fecha `YYYY-MM-DD`, con `completed: boolean`). Esta separación permite que la rutina se vea todos los días, mientras el historial de cumplimiento queda listo para el calendario futuro sin rediseñar el modelo.
- `useAppStore`: `addRoutine`/`updateRoutine`/`deleteRoutine` ahora son async y escriben a Firestore; `toggleRoutineCompleted` actualiza el estado local de inmediato (para que la animación no espere a la red) y persiste en segundo plano.
- `home.tsx`: `useFocusEffect` trae `listRoutinesForChild` + `getTodayCompletions` del niño activo y las combina en un solo array para el tablero.
- `RoutineForm.tsx`: estado de "Guardando..." y manejo de errores al crear/editar.
- Reglas de seguridad de Firestore: solo el rol `parent` crea/edita/elimina rutinas de su familia; ambos roles leen y marcan completado — todo validado cruzando contra `familyMembers`. Las consultas de lista filtran también por `familyId` (no solo por `childId`), requisito de Firestore para que la regla sea "comprobable" en una consulta.
- Las "estrellas" dejan de ser un contador local: se calculan como la cantidad de `routineCompletions` de hoy con `completed: true`, tanto en `home.tsx` (niño activo) como en `profiles.tsx` (por cada niño de la familia).
- Fuera de alcance por ahora: no se persiste `photoUri` (la imagen no sobrevive un reinicio) ni hay repetición por días (`days` se guarda pero no se usa para filtrar todavía).

**Pruebas sugeridas**
- Crear una rutina, cerrar la app por completo y reabrirla: la rutina debe seguir ahí.
- Completar una rutina, cerrar y reabrir: debe seguir marcada en verde y las estrellas deben coincidir.
- Editar y eliminar una rutina, confirmar que el cambio persiste tras reabrir.
- Verificar que un niño no puede crear/editar/eliminar rutinas (solo completar) — probar contra las reglas de Firestore.
- Verificar en Firebase Console que se crean los documentos en `routines` y `routineCompletions` con los campos esperados.

---

## Épica 8: Seguridad de acceso y personalización

### HU-18: Un niño/a solo ve su propio perfil y datos
**Como** niño/a, **quiero** entrar directo a mis rutinas sin ver los perfiles de mis hermanos, **para** que cada quien vea solo lo suyo. **Como** papá/mamá, **quiero** seguir viendo y gestionando las rutinas de todos mis hijos.

```gherkin
Escenario: Niño/a entra directo a sus rutinas
  Dado que inicio sesión con un rol child
  Cuando la app carga
  Entonces paso directo a /home con mi propio nombre/avatar, sin ver la lista de perfiles

Escenario: Un niño no puede leer datos de un hermano
  Dado las reglas de Firestore
  Cuando un usuario child intenta leer routines/routineCompletions de otro childId
  Entonces la operación es rechazada (permission-denied)

Escenario: El parent sigue viendo todo
  Dado que inicio sesión como parent
  Cuando entro a "¿Quién eres?"
  Entonces veo y puedo seleccionar cualquier perfil de niño/a de mi familia
```

**Requerimientos técnicos**
- `profiles.tsx`: si `role === 'child'`, se trae solo el propio perfil (`getSelfChild` en `lib/family.ts`) y se redirige directo a `/home`, sin listar ni cargar a los hermanos.
- Reglas de Firestore de `routines`/`routineCompletions`: el `read`/`create`/`update` ahora exige `childId == request.auth.uid` **o** rol `parent` de la misma familia (antes solo validaba la familia, sin distinguir entre hermanos).

**Pruebas sugeridas**
- Entrar como niño/a y confirmar que nunca aparece la lista de perfiles.
- Intentar (vía consola o reglas simuladas) que un niño lea datos de otro `childId` y confirmar que se rechaza.
- Confirmar que el parent conserva acceso completo a todos los perfiles.

---

### HU-19: Identidad visual de la app (ícono, nombre y fondo del tablero)
**Como** dueño del proyecto, **quiero** que la app tenga un ícono, nombre y ambientación propios, **para** que se sienta como un producto terminado y no como la plantilla por defecto.

```gherkin
Escenario: Ícono y nombre personalizados
  Dado que instalo la app en mi dispositivo
  Cuando la busco en el cajón de aplicaciones
  Entonces aparece como "BoardRutines" con un ícono de sol/luna (día y noche), no el ícono/nombre por defecto de Expo

Escenario: Fondo ilustrado en el tablero
  Dado que entro a "Mi Tablero de Rutinas"
  Cuando veo el área de tareas
  Entonces tiene de fondo una ilustración de un camino de jardín, repetida en mosaico de borde a borde (sin estirarse ni dejar espacios), con una capa clara encima para que los nodos sigan legibles
```

**Requerimientos técnicos**
- `app.json`: `name: "BoardRutines"`, íconos regenerados (`assets/images/icon.png`, `android-icon-foreground/background/monochrome.png`, `favicon.png`, `splash-icon.png`), color de fondo del ícono adaptativo y del splash actualizado a `#0B2559`.
- `RoutineBoard.tsx`: nueva imagen `assets/images/backgroundImageTabRoutines.png` repetida en mosaico (sin distorsión) para cubrir todo el alto del área de tareas; el tablero ahora ocupa el ancho completo de su contenedor (sin el padding lateral del resto de la pantalla) para que el fondo llegue de borde a borde.

**Pruebas sugeridas**
- Confirmar el ícono y nombre nuevos tras una instalación limpia (desinstalar/reinstalar si el launcher cachea el anterior).
- Verificar que el fondo del tablero llega a ambos bordes de la pantalla, en celular y tablet.
- Agregar varias rutinas (scroll largo) y confirmar que el mosaico se repite sin cortes ni espacios en blanco.
