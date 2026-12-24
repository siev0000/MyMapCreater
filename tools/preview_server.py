"""Local Windows preview for MyMapCreater. No uploads or directory listings."""
import ctypes
import io
import re
import json
from ctypes import wintypes
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import ip_interface, ip_address
import os
from pathlib import Path
import subprocess
import sys
import threading
import webbrowser

ROOT = Path(__file__).resolve().parents[1]
PORT = 8123
PAGE = "/tools/effect-creator/"
PC = f"http://127.0.0.1:{PORT}"
TYPES = set(".html .css .js .json .png .webp .jpg .svg .wav .mp3 .ogg .flac .woff2".split())
QR_DIR = Path(os.environ["LOCALAPPDATA"]) / "MyMapCreater" / "qr"


def private_lan():
    # Only use an active private interface, never a public network or wildcard.
    command = """
    Get-NetConnectionProfile -NetworkCategory Private -ErrorAction SilentlyContinue |
      Sort-Object @{Expression={$_.IPv4Connectivity -eq 'Internet'};Descending=$true} |
      ForEach-Object {
        Get-NetIPAddress -InterfaceIndex $_.InterfaceIndex -AddressFamily IPv4 -AddressState Preferred |
          Where-Object { !$_.SkipAsSource } |
          ForEach-Object { "$($_.IPAddress)/$($_.PrefixLength)" }
      }
    """
    try:
        result = subprocess.run(["powershell.exe", "-NoProfile", "-Command", command],
                                capture_output=True, timeout=10, creationflags=subprocess.CREATE_NO_WINDOW)
        for line in result.stdout.decode("ascii", "ignore").splitlines():
            nic = ip_interface(line.strip())
            if nic.ip.is_private and not nic.ip.is_loopback and not nic.ip.is_link_local:
                return nic
    except (ValueError, OSError, subprocess.TimeoutExpired):
        pass
    return None


GAME = ROOT.parent / "fantasy_Strategy"


def skill_reference():
    # Only the fixed game export and sheet names are read. No caller-supplied paths.
    source = GAME / "data/source/export/json/スキル一覧.json"
    rows = json.loads(source.read_text(encoding="utf-8-sig"))
    fields = "名前 ルビ 行動 系統 Lv 攻撃手段 射程 範囲 高度 方向 炸裂 効果 アニメ 詳細 効果説明".split()
    if not isinstance(rows, list) or not all(isinstance(row, dict) for row in rows):
        raise ValueError("Invalid skill list")
    skills = [{k: row[k] for k in fields if k in row} for row in rows if row.get("名前")]
    base = GAME / "assets/effect"
    images = None
    try:
        items = json.loads((base / "manifest.json").read_text(encoding="utf-8-sig"))["items"]
        by_file = {item["file"]: item for item in items}
        by_id = {item["id"]: item for item in items}
        sheets = base / "sheets"
        if sheets.is_dir():
            images = {}
            names = {r["名前"] for r in skills}
            files = {p for p in sheets.glob("*.webp") if p.is_file()}
            # Match v39-effect-player's activation / single sheet naming.
            for f in files | set(base.glob("*.webp")):
                nested = f.parent == sheets
                item = by_file.get("sheets/" + f.name) if nested else by_id.get(f.stem)
                if item:
                    if not nested and base / item["file"] in files:
                        continue
                    if item["variant"] not in ("single", "activation"):
                        continue
                    name = item["name"]
                elif nested and not f.stem.endswith(("（持続）", "（攻撃）")):
                    name = f.stem.removesuffix("（発動）")
                else:
                    continue
                if name not in names:
                    name = re.sub(r"（1回）$|・[0-9]+連撃$", "", name)
                if name in names:
                    images.setdefault(name, []).append(f.name)
    except (OSError, ValueError, KeyError, TypeError):
        images = None
    return json.dumps(dict(skills=skills, images=images, updated=source.stat().st_mtime),
                      ensure_ascii=False).encode()


class Files(SimpleHTTPRequestHandler):
    def send_head(self):
        if self.headers.get("Host") not in {f"{self.server.server_address[0]}:{PORT}", f"localhost:{PORT}"}:
            return self.send_error(403)
        if self.path == "/api/battle-runtime.js" or self.path.startswith(("/api/battle-effect/", "/api/battle-game/assets/effect/")):
            if not ip_address(self.client_address[0]).is_loopback:
                return self.send_error(403)
            if self.path == "/api/battle-runtime.js":
                try:
                    body = subprocess.run(["node", str(ROOT / "tools/build-battle-preview.cjs")],
                                          cwd=ROOT, stdout=subprocess.PIPE, check=True, timeout=30).stdout
                except (OSError, subprocess.SubprocessError):
                    return self.send_error(503)
                mime = "text/javascript; charset=utf-8"
            else:
                from urllib.parse import unquote
                key = unquote(self.path.split("/effect/", 1)[-1].removeprefix("/api/battle-effect/"))
                if not re.fullmatch(r"(?:(?:sheets|320×240|アニメーション1|アニメーション追記)/)?[^/\\:]+\.webp", key):
                    return self.send_error(404)
                base = (GAME / "assets/effect").resolve()
                file = (base / key).resolve()
                if not file.is_relative_to(base) or not file.is_file():
                    return self.send_error(404)
                body, mime = file.read_bytes(), "image/webp"
            self.send_response(200)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return io.BytesIO(body)
        unit = re.fullmatch(r"/api/unit-reference/([0-9]{1,4})", self.path)
        if unit:
            if not ip_address(self.client_address[0]).is_loopback:
                return self.send_error(403)
            # The client selects a manifest index, never a filesystem path.
            try:
                manifest = ROOT / "assets/unit-reference/manifest.json"
                name = json.loads(manifest.read_text(encoding="utf-8"))["files"][int(unit[1])]["file"]
                folder = (GAME / "assets/images/units/1ファイルまとめ").resolve()
                image = (folder / name).resolve()
                if image.parent != folder or image.suffix.lower() != ".webp":
                    return self.send_error(404)
                body = image.read_bytes()
            except (OSError, IndexError, KeyError, TypeError, ValueError):
                return self.send_error(404)
            self.send_response(200)
            self.send_header("Content-Type", "image/webp")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return io.BytesIO(body)
        if self.path == "/api/skill-reference":
            if not ip_address(self.client_address[0]).is_loopback:
                return self.send_error(403)
            try:
                body = skill_reference()
            except (OSError, ValueError):
                return self.send_error(503)
            self.send_response(200)
            self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            return io.BytesIO(body)
        path = Path(self.translate_path(self.path))
        if path.is_dir():
            path /= "index.html"
        path = path.resolve()
        # Supply the production tools and their static assets only.
        allowed = path == ROOT / "index.html" or any(
            path.is_relative_to(ROOT / folder) for folder in ("tools", "shared", "rebuild", "assets"))
        if not allowed or path.suffix.lower() not in TYPES or not path.is_file():
            return self.send_error(404)
        del self.headers["If-Modified-Since"]
        return super().send_head()

    def list_directory(self, path):
        return self.send_error(404)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *args):
        pass


class Preview(ThreadingHTTPServer):
    allow_reuse_address = False

    def __init__(self, nic):
        self.network = nic.network
        super().__init__((str(nic.ip), PORT), partial(Files, directory=str(ROOT)))

    def verify_request(self, request, address):
        return ip_address(address[0]) in self.network


# Windows session events avoid PID files, killing unrelated processes or a remote stop URL.
kernel = ctypes.WinDLL("kernel32", use_last_error=True)
kernel.CreateEventW.argtypes = [ctypes.c_void_p, wintypes.BOOL, wintypes.BOOL, wintypes.LPCWSTR]
kernel.CreateEventW.restype = wintypes.HANDLE
kernel.SetEvent.argtypes = [wintypes.HANDLE]
kernel.WaitForSingleObject.argtypes = [wintypes.HANDLE, wintypes.DWORD]


def event(name):
    handle = kernel.CreateEventW(None, False, False, "Local\\MyMapCreater.8123." + name)
    if not handle:
        raise ctypes.WinError(ctypes.get_last_error())
    return handle, ctypes.get_last_error() == 183  # ERROR_ALREADY_EXISTS


def show_panel(lan, stop):
    import tkinter as tk
    window = tk.Tk()
    window.title("制作ツール ｜ プレビュー")
    window.resizable(False, False)
    window.configure(padx=22, pady=16)
    window.protocol("WM_DELETE_WINDOW", lambda: kernel.SetEvent(stop))
    for title, url in (("エフェクト作成", PC + PAGE), ("制作ツール一覧", PC + "/")):
        tk.Button(window, text=title, command=partial(webbrowser.open, url),
                  font=("Meiryo UI", 12)).pack(fill="x", pady=3)
    if lan:
        tk.Label(window, text="スマホ用（同じLAN内）", font=("Meiryo UI", 11)).pack(pady=(12, 0))
        sys.path.insert(0, str(QR_DIR))
        try:
            import qrcode
            qr = qrcode.QRCode(border=4)
            qr.add_data(lan)
            matrix = qr.get_matrix()
            size = 6 * len(matrix)
            image = tk.Canvas(window, width=size, height=size, bg="white", highlightthickness=0)
            for y, row in enumerate(matrix):
                for x, dark in enumerate(row):
                    if dark:
                        image.create_rectangle(x*6, y*6, x*6+6, y*6+6, fill="black", outline="")
            image.pack(pady=6)
        except ImportError:
            tk.Label(window, text="QR未導入。下のURLから開けます。").pack()
        field = tk.Entry(window, width=len(lan)+2, font=("Consolas", 11))
        field.insert(0, lan)
        field.configure(state="readonly")
        field.pack()
    else:
        tk.Label(window, text="PCのみで起動中（プライベートLAN未接続または使用不可）").pack(pady=10)
    tk.Button(window, text="サーバー停止", command=lambda: kernel.SetEvent(stop)).pack(fill="x", pady=(14, 0))
    return window


def main():
    stop, running = event("stop")
    if "--stop" in sys.argv:
        if running:
            kernel.SetEvent(stop)
        print("停止を要求しました。" if running else "すでに停止しています。")
        return
    show, _ = event("show")
    if running:
        if "--background" not in sys.argv:
            kernel.SetEvent(show)
        print("起動済みです。")
        return
    servers = [Preview(ip_interface("127.0.0.1/32"))]
    nic = private_lan()
    lan = None
    if nic:
        try:
            servers.append(Preview(nic))
            lan = f"http://{nic.ip}:{PORT}{PAGE}"
        except OSError as exc:
            print("スマホ用の配信を開始できません。", exc)
    for server in servers:
        threading.Thread(target=server.serve_forever, args=(.08,), daemon=True).start()
    print(PC + PAGE, lan or "PCのみ", flush=True)
    panel = None
    if "--background" not in sys.argv:
        kernel.SetEvent(show)
    try:
        while kernel.WaitForSingleObject(stop, 60 if panel else 250) != 0:
            if kernel.WaitForSingleObject(show, 0) == 0:
                if panel is None:
                    panel = show_panel(lan, stop)
                panel.deiconify()
                panel.lift()
                webbrowser.open(PC + PAGE)
            if panel:
                panel.update()
    finally:
        for server in servers:
            server.shutdown()
            server.server_close()
        if panel:
            panel.destroy()


if __name__ == "__main__":
    main()
