// 在项目指定的 WSL 环境中核验带原生动画的课件。导入检查由 Windows 的 build.mjs 单独执行。
import path from 'node:path';
import fs from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';

const [, , skill, edition = 'verified'] = process.argv;
if (!skill || !/^verified(-[0-9]+)?$/.test(edition)) {
  throw Error('请传入 WSL 演示文稿技能目录，版本名可用 verified 或 verified-2 等。');
}
const pkg = path.resolve(skill, 'container_tools');
const { finalizePresentation } = await import(pathToFileURL(path.join(pkg, 'artifact_tool_utils.mjs')));
const root = fileURLToPath(new URL('../../', import.meta.url));
const dir = path.join(root, 'build', 'ppt-tex');
const owners = [2, 3, 5, 6, 7];
await fs.mkdir(path.join(dir, edition), { recursive: true });
const result = await finalizePresentation({
  workspaceDir: root,
  candidatePath: path.join(dir, edition + '-input.pptx'),
  finalPath: path.join(dir, edition, '项目汇报.pptx'),
  receiptPath: path.join(dir, edition + '.json'),
  pythonExecutable: '/mnt/d/Mathmatics/.venv/bin/python',
  integrityValidatorPath: path.join(pkg, 'inspect_presentation_package_integrity.py'),
  layoutValidatorPath: path.join(pkg, 'inspect_presentation_layout_geometry.py'),
  explicitTotalSlideCount: 8,
  requiredNativeTableOwnerSlides: owners,
  requiredNativeChartOwnerSlides: [],
  layoutArgs: [
    '--expected-slide-size-emu', '12192000,6858000', '--validate-bullet-geometry',
    ...owners.flatMap(i => ['--require-native-table-slide', String(i)]),
  ],
  fontPolicy: { basis: 'design', families: ['Microsoft YaHei'] },
  verifyArtifactToolImport: false,
});
console.log(result.finalPath, result.receiptPath, result.finalSha256);
