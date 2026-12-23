"""Test the local exercise without granting microphone or camera access."""
import http.server
import threading
from playwright.sync_api import sync_playwright,expect

server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    page=browser.new_page(locale='ja-JP')
    for width in (375,1366):
        page.set_viewport_size({'width':width,'height':850})
        page.goto('http://127.0.0.1:%d/docs/network/' % server.server_port)
        assert page.evaluate('document.documentElement.scrollWidth')<=width
        page.click('#connect')
        page.click('#q1')
        page.click('#invalid')
        expect(page.locator('#desk')).to_have_text('入口はどこ？')
        page.click('#close')
        page.click('#connect')
        expect(page.locator('#reply')).to_be_disabled()
        page.click('#q2')
        page.click('#reply')
        expect(page.locator('#guest')).to_have_text('上映は14時です')
        page.locator('select').first.select_option(index=6)
        with page.expect_download() as download:
            page.click('#save')
        data=download.value.path().read_text()
        assert '別端末2台でのWebRTC通信　未実施' in data and '拒否' in data
        assert '同じ端末の2画面でのWebRTC通信　再接続後も返信を確認' in data
        print(width,'pass')
    browser.close()
