// ─────────────────────────────────────────────────────────────────────────────
// nextjs-full.ts — Next.js fullstack con NextAuth v5 integrado
// ─────────────────────────────────────────────────────────────────────────────
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs-extra';
import ora from 'ora';
import { replaceVarsInDir, type TemplateVars } from '../utils/replace-vars.js';
import { logger } from '../utils/logger.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_DIR = path.resolve(__dirname, '../../templates/nextjs-fullstack');

export async function generateNextjsFull(
  destDir: string,
  vars: TemplateVars,
): Promise<void> {
  const spinner = ora('Copiando template Next.js fullstack...').start();

  try {
    await fs.copy(TEMPLATE_DIR, destDir, { overwrite: false });
    spinner.text = 'Personalizando variables del proyecto...';

    await replaceVarsInDir(destDir, vars);

    const gitignoreSrc = path.join(destDir, '.gitignore.template');
    const gitignoreDst = path.join(destDir, '.gitignore');
    if (await fs.pathExists(gitignoreSrc)) {
      await fs.rename(gitignoreSrc, gitignoreDst);
    }

    spinner.succeed('Template Next.js fullstack copiado y configurado.');
    logger.info(`Variables de entorno en: ${path.join(destDir, '.env.local.example')}`);
    logger.warn('Copia .env.local.example → .env.local y configura AUTH_SECRET antes de iniciar.');
  } catch (err) {
    spinner.fail('Error al copiar el template Next.js fullstack.');
    throw err;
  }
}
