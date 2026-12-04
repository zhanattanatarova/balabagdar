"""Integration regression: run with a temporary admin auth-session on localhost.

Uses real storage files, removes all fixtures, and never prints session credentials.
"""
import asyncio
from pathlib import Path
from playwright.async_api import async_playwright
from lovable_playwright_defaults import signed_in_context


async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        admin = await signed_in_context(browser)
        page = await admin.new_page()
        await page.goto("http://localhost:8080/admin", wait_until="networkidle")
        await page.get_by_role("button", name="Видео", exact=False).click()
        await page.get_by_role("button", name="Добавить видео", exact=True).wait_for()
        await page.evaluate("""async () => {
          const {supabase} = await import('/src/integrations/supabase/client.ts');
          const {data} = await supabase.auth.getUser();
          if (!data.user) throw Error('Expected signed-in admin');
          window.coverTest = {client:supabase,paths:[],id:null};
          for (const kind of ['draft','unused']) {
            const path = `security-check-${crypto.randomUUID()}-${kind}.png`;
            const bytes = Uint8Array.from(atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+j8ioAAAAASUVORK5CYII='), c=>c.charCodeAt(0));
            const {error} = await supabase.storage.from('video-covers').upload(path,bytes,{contentType:'image/png'});
            if (error) throw error;
            window.coverTest.paths.push(path);
          }
          const {data:video,error} = await supabase.from('videos').insert({instagram_url:'https://instagram.com/reel/SecurityCoverCheck/',title:'Проверка обложки',city:'Актау',cover_url:window.coverTest.paths[0],is_published:false,sort_order:-9999}).select('id').single();
          if (error) throw error;
          window.coverTest.id=video.id;
        }""")
        guest = await browser.new_context()
        visitor = await guest.new_page()
        await visitor.goto("http://localhost:8080", wait_until="networkidle")
        paths = await page.evaluate("window.coverTest.paths")

        async def can_sign(target, path):
            return await target.evaluate("""async path => {
              const {supabase} = await import('/src/integrations/supabase/client.ts');
              const {data,error} = await supabase.storage.from('video-covers').createSignedUrl(path,60);
              if(error || !data?.signedUrl) return false;
              return (await fetch(data.signedUrl)).ok;
            }""", path)

        try:
            assert await can_sign(page, paths[0]), "Admin cannot preview draft"
            assert await can_sign(page, paths[1]), "Admin cannot preview unused upload"
            assert not await can_sign(visitor, paths[0]), "Guest can download draft"
            assert not await can_sign(visitor, paths[1]), "Guest can download unused upload"
            await page.evaluate("""async () => {
              const {error}=await window.coverTest.client.from('videos').update({is_published:true}).eq('id',window.coverTest.id);
              if(error) throw error;
            }""")
            assert await can_sign(visitor, paths[0]), "Guest cannot download published cover"
            assert not await can_sign(visitor, paths[1]), "Publication exposes unused upload"
            await visitor.reload(wait_until="networkidle")
            video = visitor.get_by_role("link").filter(has_text="Проверка обложки")
            await video.wait_for()
            image = video.locator("img")
            await image.wait_for()
            await image.evaluate("image => image.decode()")
            assert await image.evaluate("image => image.naturalWidth > 0")
            shots = Path('/tmp/browser/video-cover-access')
            shots.mkdir(parents=True, exist_ok=True)
            await visitor.wait_for_timeout(2200)
            await video.screenshot(path=str(shots / 'published-cover.png'))
            await page.evaluate("""async () => {
              const {error}=await window.coverTest.client.from('videos').update({is_published:false}).eq('id',window.coverTest.id);
              if(error) throw error;
            }""")
            assert not await can_sign(visitor, paths[0]), "Unpublishing still permits new downloads"
            print("PASS: admin draft/unused previews; guest draft/unused denial; published download and visible cover; unpublish denial")
        finally:
            await page.evaluate("""async () => {
              const t=window.coverTest;
              const {error:rowError}=await t.client.from('videos').delete().eq('id',t.id);
              if(rowError) throw rowError;
              const {error:fileError}=await t.client.storage.from('video-covers').remove(t.paths);
              if(fileError) throw fileError;
            }""")
            await browser.close()


asyncio.run(main())