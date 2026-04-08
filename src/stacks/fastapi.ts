// ─────────────────────────────────────────────────────────────────────────────
// fastapi.ts — Copia el template de FastAPI y reemplaza las variables
// ─────────────────────────────────────────────────────────────────────────────
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import ora from 'ora';
import { replaceVarsInDir, type TemplateVars } from '../utils/replace-vars.js';
import { logger } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(__dirname, '../../templates/fastapi');

export async function generateFastAPI(
  destDir: string,
  vars: TemplateVars,
): Promise<void> {
  const spinner = ora('Copiando template FastAPI...').start();

  try {
    await fs.copy(TEMPLATE_DIR, destDir, { overwrite: false });
    spinner.text = 'Personalizando variables del proyecto...';

    await replaceVarsInDir(destDir, vars);

    const gitignoreSrc = path.join(destDir, '.gitignore.template');
    const gitignoreDst = path.join(destDir, '.gitignore');
    if (await fs.pathExists(gitignoreSrc)) {
      await fs.rename(gitignoreSrc, gitignoreDst);
    }

    spinner.succeed('Template FastAPI copiado y configurado.');
    logger.info(`Alembic config en: ${path.join(destDir, 'alembic.ini')}`);
    logger.info(`Variables de entorno en: ${path.join(destDir, '.env.example')}`);
  } catch (err) {
    spinner.fail('Error al copiar el template FastAPI.');
    throw err;
  }
}
