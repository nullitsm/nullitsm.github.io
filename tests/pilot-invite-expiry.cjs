/* Chromium fixtures for the packaged HTTPS pilot invitation. No live API or mail. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const origin='https://null-pilot.example.invalid';
const site=path.resolve(process.env.NULL_PILOT_SITE || '.pilot-site');
const invite='/invite/accept/';
const token='fixture-only';
const password='Local-Only-Test-Password';
const prefix='/api/v1/auth/invitations/';
const mimes={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const invitation={status:'pending',organization_name:'Synthetic organization',
  full_name:'Synthetic technician',email:'technician@example.com',roles:['Technician']};

test('packaged invitation preserves same-origin acceptance and separates expiry and outage', async t=>{
  const browser=await chromium.launch({
    executablePath:process.env.NULL_CHROMIUM || undefined,
    args:['--no-sandbox'],
  });
  try {
    for(const mode of ['expired','not-found','outage','success','unmarked']) {
      await t.test(mode,async()=>{
        const page=await browser.newPage();
        const requests=[],external=[],errors=[];
        page.on('pageerror',e=>errors.push(e.message));
        try {
          await page.route('**/*',route=>{
            const req=route.request();
            const url=new URL(req.url());
            if(url.origin!==origin){external.push(url.origin);return route.abort();}
            if(url.pathname.startsWith('/api/')){
              requests.push([req.method(),url.pathname]);
              if(req.method()==='GET'&&url.pathname===prefix+token)
                return route.fulfill({json:invitation});
              if(req.method()==='POST'&&url.pathname===prefix+'accept'){
                if(mode==='expired')return route.fulfill({status:400,json:{detail:'Invalid or expired invitation'}});
                if(mode==='not-found')return route.fulfill({status:404,json:{detail:'Invitation not found'}});
                if(mode==='outage')return route.fulfill({status:503,json:{detail:'Unavailable'}});
                return route.fulfill({json:{status:'ok',organization_id:'fixture-org'}});
              }
              return route.fulfill({status:404,json:{detail:'Not a fixture'}});
            }
            const file=path.resolve(site,url.pathname===invite?'invite/accept/index.html':url.pathname.slice(1));
            if(!file.startsWith(site+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())
              return route.fulfill({status:404,body:'Not a fixture'});
            const contentType=mimes[path.extname(file)]||'application/octet-stream';
            if(mode==='unmarked'&&url.pathname===invite)
              return route.fulfill({contentType,body:fs.readFileSync(file,'utf8').replace(' data-null-hosted="true"','')});
            return route.fulfill({path:file,contentType});
          });
          await page.goto(origin+invite+'?token='+token+'&api=https%3A%2F%2Funtrusted.example');
          if(mode==='unmarked'){
            await page.locator('#api-notice').waitFor({state:'visible',timeout:4000});
            assert.deepEqual(requests,[]);
          } else {
            assert.equal(await page.locator('html').getAttribute('data-null-hosted'),'true');
            await page.locator('#pw').fill(password);
            await page.locator('#pw2').fill(password);
            await page.locator('#accept-btn').click();
            if(mode==='expired'||mode==='not-found'){
              await page.locator('#invalid-panel').waitFor({state:'visible',timeout:4000});
              assert.equal(await page.locator('#invalid-panel').evaluate(e=>e===document.activeElement),true);
              assert.match(await page.locator('#invalid-text').innerText(),/send a new invitation/);
              assert.equal(await page.locator('#accept-card').isVisible(),false);
              assert.equal(await page.locator('#success-panel').isVisible(),false);
            } else if(mode==='outage'){
              await page.locator('#form-error.show').waitFor({state:'visible',timeout:4000});
              assert.equal(await page.locator('#accept-btn').isEnabled(),true);
              assert.equal(await page.locator('#invalid-panel').isVisible(),false);
              assert.equal(await page.locator('#accept-card').isVisible(),true);
            } else {
              await page.locator('#success-panel').waitFor({state:'visible',timeout:4000});
            }
            assert.equal(new URL(page.url()).searchParams.has('token'),mode==='outage');
            assert.equal(await page.locator('#pw').inputValue(),mode==='outage'?password:'');
            assert.equal(await page.locator('#pw2').inputValue(),mode==='outage'?password:'');
            assert.deepEqual(requests,[['GET',prefix+token],['POST',prefix+'accept']]);
          }
          assert.deepEqual(external,[]);
          assert.deepEqual(errors,[]);
        } finally {await page.close();}
      });
    }
  } finally {await browser.close();}
});
