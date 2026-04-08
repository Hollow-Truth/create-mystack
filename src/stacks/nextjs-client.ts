// ─────────────────────────────────────────────────────────────────────────────
// nextjs-client.ts — Next.js conectado a un backend externo (NestJS o FastAPI)
// ─────────────────────────────────────────────────────────────────────────────
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import ora from 'ora';
import { replaceVarsInDir, type TemplateVars } from '../utils/replace-vars.js';
import { logger } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(__dirname, '../../templates/nextjs-client');

export async function generateNextjsClient(
  destDir: string,
  vars: TemplateVars,
): Promise<void> {
  const spinner = ora('Copiando template Next.js + backend...').start();

  try {
    await fs.copy(TEMPLATE_DIR, destDir, { overwrite: false });
    spinner.text = 'Personalizando variables del proyecto...';

    await replaceVarsInDir(destDir, vars);

    const gitignoreSrc = path.join(destDir, '.gitignore.template');
    const gitignoreDst = path.join(destDir, '.gitignore');
    if (await fs.pathExists(gitignoreSrc)) {
      await fs.rename(gitignoreSrc, gitignoreDst);
    }

    spinner.succeed('Template Next.js + backend copiado y configurado.');
    logger.info(`API wrapper en: ${path.join(destDir, 'lib/api.ts')}`);
    logger.info(`Variables de entorno en: ${path.join(destDir, '.env.local.example')}`);
  } catch (err) {
    spinner.fail('Error al copiar el template Next.js cliente.');
    throw err;
  }
}
