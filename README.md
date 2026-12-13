# NEXO Live · instaladores

NEXO Live es un estudio de streaming local con canal y comunidad propios. Esta es la **edición gratuita**: el estudio, la emisión, la grabación, el canal personalizable y la comunidad funcionan en tu ordenador, sin cuentas de terceros ni servicios de pago.

Este repositorio solo publica los instaladores y la página de descarga. El código fuente no está aquí.

## Descargar

**Página de descarga: https://elmerra.github.io/nexo-live-releases/** (elige tu sistema y descarga la última versión).

Abre la **[última versión](https://github.com/elMerra/nexo-live-releases/releases/latest)** y descarga el archivo de tu sistema (`<versión>` es el número de la release):

| Sistema | Archivo |
| --- | --- |
| macOS con Apple Silicon (M1 o posterior) | `NEXO-Live-<versión>-arm64-sin-firma.dmg` |
| Linux x64, cualquier distribución | `NEXO-Live-<versión>-linux-x86_64.AppImage` |
| Linux x64, Debian/Ubuntu | `NEXO-Live-<versión>-linux-amd64.deb` |
| Windows x64 (**prueba**) | `NEXO-Live-<versión>-windows-x64-sin-firma.exe` (portátil) o `.zip` |

Si una release todavía no incluye el archivo de tu sistema, usa la versión anterior que sí lo tenga. No hay paquetes publicados aquí para Mac Intel.

**Windows es una versión de prueba**: se ha construido desde Linux y todavía no se ha comprobado en un PC con Windows real (ver `verification-windows-x64.json`). No es un instalador: el `.exe` portátil se abre sin instalar nada y el `.zip` se descomprime y se abre `NEXO Live.exe`.

## Comprobar la descarga

Cada release incluye `SHA256SUMS-<versión>.txt` con el SHA-256 de cada archivo. Descárgalo en la misma carpeta que el instalador y ejecuta:

```sh
# macOS
shasum -a 256 -c --ignore-missing SHA256SUMS-<versión>.txt
# Linux
sha256sum -c --ignore-missing SHA256SUMS-<versión>.txt
```

En Windows (PowerShell), ejecuta `(Get-FileHash NEXO-Live-<versión>-windows-x64-sin-firma.exe).Hash.ToLower()` y compara el resultado con la línea del archivo en `SHA256SUMS-<versión>.txt`.

Debe responder `OK` para el archivo descargado. Si la release incluye también `SHA256SUMS-<versión>.txt.sig`, es la firma del editor sobre esa lista; la propia app la comprueba al actualizarse cuando está configurada.

## Abrir NEXO Live por primera vez

Los paquetes llevan **firma ad hoc, sin certificado Developer ID de Apple ni notarización**, y los de Linux y Windows no van firmados. Es decir: el SHA-256 prueba que el archivo es el publicado en la release, pero macOS no puede identificar a quien lo publica.

**macOS.** Abre el DMG y arrastra **NEXO Live.app** a Aplicaciones. La primera vez que la abras, macOS puede bloquearla. En ese caso, ve a *Ajustes del Sistema → Privacidad y seguridad*; en la parte inferior aparece el aviso sobre NEXO Live con el botón **Abrir igualmente**. Confirma y, a partir de ahí, se abre con normalidad. No desactives Gatekeeper ni otras protecciones del sistema para abrirla. El comportamiento exacto cambia según la versión de macOS y no se ha comprobado en todas.

**Linux AppImage.** Dale permiso de ejecución (`chmod +x NEXO-Live-<versión>-linux-x86_64.AppImage`) y ábrelo.

**Linux .deb.** Instálalo con `sudo apt install ./NEXO-Live-<versión>-linux-amd64.deb`.

**Windows (prueba, sin comprobar aún en un PC real).** Al no estar firmado, lo normal es que SmartScreen avise de que el archivo no es reconocido: pulsa **Más información** y después **Ejecutar de todas formas**. El `.exe` portátil suele descomprimirse en cada apertura y puede tardar unos segundos; con el `.zip`, descomprime la carpeta y abre `NEXO Live.exe`.

La primera vez que uses la cámara, el micrófono o la captura de pantalla, el sistema te pedirá permiso. Esos permisos son tuyos: NEXO Live no captura nada hasta que eliges una fuente.

## Actualizaciones

Una vez instalada, NEXO Live se actualiza desde **Configuración → Canal → Actualizaciones**: **Buscar actualizaciones** consulta este repositorio; si hay una versión nueva, la app la descarga cuando se lo pides, comprueba su SHA-256 y la instala tras pedir confirmación. No necesitas cuenta de GitHub. La app no consulta nada por su cuenta salvo que actives **Comprobar al abrir**, y no se actualiza mientras emites o grabas. En Linux `.deb`, la app descarga y verifica el instalador, y lo instalas tú. En Windows (prueba) la actualización es manual y todavía no se ha comprobado: descarga la versión nueva desde aquí.

Las versiones 1.1.0 y 1.1.1 buscaban las actualizaciones en otro sitio: si tienes una de ellas, instala a mano una vez la versión más reciente desde aquí.

Tus datos (cuenta, canal, grabaciones y ajustes) se guardan en tu ordenador y no se tocan al actualizar.
