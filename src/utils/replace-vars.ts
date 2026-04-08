// ─────────────────────────────────────────────────────────────────────────────
// replace-vars.ts — Reemplaza placeholders {{VARIABLE}} en todos los archivos
//                   copiados desde los templates hacia el destino.
// ─────────────────────────────────────────────────────────────────────────────
import fs from 'fs-extra';
import path from 'path';

/** Mapa de variables a reemplazar en los templates */
export interface TemplateVars {
  PROJECT_NAME: string;
  DB_NAME: string;
  BACKEND_PORT: string;
  FRONTEND_PORT: string;
  DB_PASSWORD: string;
}

/**
 * Extensiones de archivo en las que se realiza el reemplazo de variables.
 * Los archivos binarios o de imagen son ignorados automáticamente.
 */
const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.json', '.env', '.md', '.yml', '.yaml',
  '.toml', '.ini', '.cfg', '.txt', '.prisma', '.py', '.sh', '.html', '.css',
  '.example', '.gitignore', '.dockerignore',
]);

/**
 * Reemplaza todos los placeholders {{KEY}} en un string dado.
 */
export function replaceVars(content: string, vars: TemplateVars): string {
  return content
    .replace(/\{\{PROJECT_NAME\}\}/g, vars.PROJECT_NAME)
    .replace(/\{\{DB_NAME\}\}/g, vars.DB_NAME)
    .replace(/\{\{BACKEND_PORT\}\}/g, vars.BACKEND_PORT)
    .replace(/\{\{FRONTEND_PORT\}\}/g, vars.FRONTEND_PORT)
    .replace(/\{\{DB_PASSWORD\}\}/g, vars.DB_PASSWORD);
}

/**
 * Recorre recursivamente un directorio y reemplaza placeholders en todos
 * los archivos de texto encontrados.
 */
export async function replaceVarsInDir(dirPath: string, vars: TemplateVars): Promise<void> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      await replaceVarsInDir(fullPath, vars);
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      // Incluir archivos sin extensión si el nombre es reconocido (.gitignore, .env, etc.)
      const baseName = entry.name.toLowerCase();
      const isTextFile =
        TEXT_EXTENSIONS.has(ext) ||
        baseName === '.gitignore' ||
        baseName === '.dockerignore' ||
        baseName === '.env' ||
        baseName === '.env.example' ||
        baseName === '.env.local' ||
        baseName === '.env.local.example' ||
        baseName === 'makefile' ||
        baseName === 'dockerfile';

      if (isTextFile) {
        try {
          const content = await fs.readFile(fullPath, 'utf-8');
          const replaced = replaceVars(content, vars);
          if (replaced !== content) {
            await fs.writeFile(fullPath, replaced, 'utf-8');
          }
        } catch {
          // Ignora archivos que no se puedan leer como texto
        }
      }
    }
  }
}
