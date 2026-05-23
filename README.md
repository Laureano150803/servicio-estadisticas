# Servicio de Estadísticas de URL

Este servicio es parte de un sistema de acortador de URLs, encargado de recopilar y mostrar las estadísticas de clics para cada código de URL generado. Está construido siguiendo una **Arquitectura Hexagonal (Puertos y Adaptadores)** y desplegado de forma serverless en AWS.

## 🚀 Arquitectura y Tecnologías

El proyecto está organizado en capas para asegurar el desacoplamiento:
- **Dominio**: Modelos e interfaces del negocio.
- **Aplicación**: Casos de uso (`GetStatsUseCase`).
- **Infraestructura**: Adaptadores para DynamoDB y puntos de entrada para AWS Lambda.

### Stack Tecnológico:
- **Lenguaje**: TypeScript
- **Runtime**: Node.js 20.x
- **Infraestructura**: AWS Lambda, Amazon API Gateway, Amazon DynamoDB.
- **IaC**: Terraform
- **Bundler**: esbuild

## 📋 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:
- [Node.js](https://nodejs.org/) (v20 o superior recomendado)
- [Terraform](https://www.terraform.io/)
- [AWS CLI](https://aws.amazon.com/cli/) configurado con las credenciales adecuadas.

## 🛠️ Instalación y Configuración

1. Instalar las dependencias de Node.js:
   ```bash
   npm install
   ```

2. Inicializar Terraform:
   ```bash
   terraform init
   ```

## 📦 Despliegue

Para desplegar el servicio en AWS, sigue estos pasos:

1. **Compilar y empaquetar el código**:
   Este comando genera el bundle de la Lambda y lo comprime en `deploy.zip`.
   ```bash
   npm run deploy
   ```

2. **Aplicar la infraestructura**:
   ```bash
   terraform apply
   ```
   *Nota: Revisa el plan y confirma escribiendo `yes`.*

Al finalizar, Terraform mostrará el `api_endpoint`.

## 📖 Uso de la API

El servicio expone un endpoint para consultar las estadísticas:

### Obtener Estadísticas
**URL**: `GET /stats/{codigo}`

#### Parámetros de Ruta:
- `codigo` (Requerido): El ID único de la URL acortada.

#### Parámetros de Consulta (Opcional):
- `fecha`: Filtra los resultados para una fecha específica (Formato: `YYYY-MM-DD`).

#### Ejemplo de Respuesta:
```json
{
  "codigo": "abc123",
  "totalVisitas": 150,
  "visitasPorDia": {
    "2026-05-20": 45,
    "2026-05-21": 80,
    "2026-05-22": 25
  }
}
```

## 📂 Estructura del Proyecto

```text
src/
├── application/      # Casos de uso (Lógica de negocio)
├── domain/           # Modelos e interfaces
└── infrastructure/   # Adaptadores (DynamoDB) y Entry Points (Lambda)
main.tf               # Definición de infraestructura en AWS
package.json          # Scripts y dependencias
```

## 🛡️ Licencia
ISC
