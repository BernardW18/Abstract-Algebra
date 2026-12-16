"""生成课程报告和可独立运行的程序附件。使用项目 WSL 虚拟环境运行。"""

import argparse
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

REPORT = Path(__file__).resolve().parent
ROOT = REPORT.parent
LATEX = REPORT / "latex"
OUTPUT = REPORT / "output"
TITLE = "有限域上线性码的代数构造——循环码与理想的联系"

GUIDE = f"""{TITLE}
编码仿真程序

请解压后在本文件所在目录打开终端。用 Python 3.12 运行，仅使用标准库。
如系统的 Python 3 命令是 python3，请将下列命令的 python 换成 python3。

1. 查看第七位单错和前两位双错的译码过程
   python -B -m simulation.codec
2. 穷举 16 条消息的 464 种传输情形
   python -B -m simulation.experiment
3. 运行全部测试
   python -B -m unittest discover -s simulation/tests -v
4. 生成码字表、校验子表、传输统计和双错位置图
   python -B -m simulation.export

输出位于 results/tables/ 和 results/figures/，再次导出会覆盖同名文件。
CSV 中的消息、码字和校验子均按低次项在前排列。请按文本导入以保留前导零。
"""


def run_python(cwd, *args):
    subprocess.run([sys.executable, "-B", *args], cwd=cwd, check=True)


def verified_program(target):
    """只收录仿真源文件和测试，在空目录中复现以排除对工程绝对路径的依赖。"""
    files = [ROOT / "simulation" / name for name in ("codec.py", "experiment.py", "export.py")]
    files += sorted((ROOT / "simulation/tests").glob("test_*.py"))
    with ZipFile(target, "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr("README.txt", GUIDE.encode("utf-8-sig"))
        for path in files:
            archive.write(path, path.relative_to(ROOT).as_posix())
    with tempfile.TemporaryDirectory() as tmp, ZipFile(target) as archive:
        work = Path(tmp) / "编码仿真 test"
        archive.extractall(work)
        for module in ("codec", "experiment", "export"):
            run_python(work, "-m", f"simulation.{module}")
        run_python(work, "-m", "unittest", "discover", "-s", "simulation/tests")
        for path in ("tables/codewords.csv", "tables/syndromes.csv",
                     "tables/transmissions.csv", "figures/double_errors.svg"):
            if (work / "results" / path).read_bytes() != (ROOT / "results" / path).read_bytes():
                raise ValueError(f"程序附件输出与报告使用的文件不一致：{path}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--program-only", action="store_true", help="只打包并验证程序")
    args = parser.parse_args()
    OUTPUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir=OUTPUT) as tmp:
        program = Path(tmp) / "编码仿真程序.zip"
        verified_program(program)
        if not args.program_only:
            run_python(LATEX, "prepare_results.py")
            subprocess.run(["latexmk", "-xelatex", "-synctex=1", "-interaction=nonstopmode",
                            "-file-line-error", "-halt-on-error", "-outdir=build", "main.tex"],
                           cwd=LATEX, check=True)
            pdf = Path(tmp) / f"{TITLE}.pdf"
            shutil.copyfile(LATEX / "build/main.pdf", pdf)
            pdf.replace(OUTPUT / pdf.name)
        program.replace(OUTPUT / program.name)
    print(f"输出目录  {OUTPUT}")


if __name__ == "__main__":
    main()
