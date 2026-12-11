import os
import time
import json
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.remote.client_config import ClientConfig

TOOL_JS_PATH = os.path.join(os.path.dirname(__file__), "tool.js")

def run_register_job(game_url, name, bank, bank_name, pin, phone, proxy, on_log=None):
    def log(msg):
        if on_log: on_log(msg)
        print(f"[LOG] {msg}")

    driver = None
    try:
        opts = Options()
        opts.binary_location = os.environ.get("CHROME_BIN", "/usr/bin/chromium")
        opts.add_argument("--headless=new")
        opts.add_argument("--no-sandbox")
        opts.add_argument("--disable-dev-shm-usage")
        opts.add_argument("--disable-gpu")
        opts.add_argument("--window-size=1280,800")
        opts.add_argument("--disable-blink-features=AutomationControlled")
        opts.add_experimental_option("excludeSwitches", ["enable-automation"])
        opts.add_experimental_option("useAutomationExtension", False)
        opts.add_argument(
            "user-agent=Mozilla/5.0 (Linux; Android 13; Pixel 7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) "
            "Chrome/122.0.0.0 Mobile Safari/537.36"
        )
        if proxy:
            opts.add_argument(f"--proxy-server={proxy}")

        service = Service(executable_path=os.environ.get("CHROMEDRIVER_BIN", "/usr/bin/chromedriver"))
        driver = webdriver.Chrome(service=service, options=opts)

        # Anti-detection
        driver.execute_cdp_cmd("Page.addScriptToEvaluateOnNewDocument", {
            "source": "Object.defineProperty(navigator, 'webdriver', {get: () => undefined});"
        })

        log(f"Đang mở: {game_url}")
        driver.get(game_url)
        time.sleep(8)

        # Inject dữ liệu
        js_data = (
            f"window.INJECTED_NAME='{name}';"
            f"window.INJECTED_BANK_ACC='{bank}';"
            f"window.INJECTED_BANK_NAME='{bank_name}';"
            f"window.INJECTED_PIN='{pin}';"
            f"window.INJECTED_PHONE='{phone}';"
            f"window.INJECTED_PROXY='{proxy}';"
        )
        driver.execute_script(js_data)

        # Inject tool.js
        if os.path.exists(TOOL_JS_PATH):
            with open(TOOL_JS_PATH, "r", encoding="utf-8") as f:
                driver.execute_script(f.read())
            log("Đã inject tool.js")
        else:
            raise Exception("Không tìm thấy tool.js")

        # Chờ tool lưu localStorage
        user = pass_ = None
        for i in range(30):
            time.sleep(2)
            user = driver.execute_script("return localStorage.getItem('__AF_USER__');")
            pass_ = driver.execute_script("return localStorage.getItem('__AF_PASS__');")
            log(f"[{i*2}s] user={user}")
            if user and pass_:
                break

        if not user or not pass_:
            raise Exception("Hết thời gian chờ tool trả kết quả (có thể bị captcha/chặn)")

        return {"user": user, "pass": pass_, "phone": phone}

    finally:
        if driver:
            try:
                driver.quit()
            except:
                pass
