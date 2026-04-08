// ─────────────────────────────────────────────────────────────────────────────
// install.ts — Ejecuta instalación de dependencias y git init
// ─────────────────────────────────────────────────────────────────────────────
import { spawnSync } from 'child_process';
import path from 'path';
import ora from 'ora';
import { logger } from './logger.js';

export type PackageManager = 'npm' | 'pnpm' | 'yarn' | 'bun';

/** Instala dependencias JS en el directorio dado */
export function installDeps(dir: string, pm: PackageManager): boolean {
  const spinner = ora(`Instalando dependencias con ${pm}...`).start();

  const cmd  = pm;
  const args = pm === 'yarn' ? [] : ['install'];

  const result = spawnSync(cmd, args, {
    cwd: dir,
    stdio: 'pipe',
    shell: true,
  });

  if (result.status !== 0) {
    spinner.fail(`Error al instalar dependencias en ${path.basename(dir)}`);
    if (result.stderr) logger.error(result.stderr.toString());
    return false;
  }

  spinner.succeed(`Dependencias instaladas en ${path.basename(dir)}`);
  return true;
}

/** Inicializa un repositorio git en el directorio raíz del proyecto */
export function gitInit(destRoot: string): void {
  const spinner = ora('Inicializando repositorio git...').start();

  const result = spawnSync('git', ['init'], {
    cwd: destRoot,
    stdio: 'pipe',
    shell: true,
  });

  if (result.status !== 0) {
    spinner.warn('No se pudo inicializar git (¿está instalado?)');
    return;
  }

  // Commit inicial vacío para tener un punto de partida limpio
  spawnSync('git', ['add', '-A'], { cwd: destRoot, shell: true });
  spawnSync('git', ['commit', '-m', 'chore: initial commit from create-mystack'], {
    cwd: destRoot,
    shell: true,
    stdio: 'pipe',
  });

  spinner.succeed('Repositorio git inicializado');
}
