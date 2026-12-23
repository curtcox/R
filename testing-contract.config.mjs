import {test} from '@playwright/test';
import {createRequire} from 'node:module';
const manifest=createRequire(import.meta.url)('./offline-assets.js');
test.setTimeout(120000);
// Exercise the real low-memory worker path; desktop/spare behavior has its own engine suite.
test.beforeEach(async({context})=>context.addInitScript(()=>Object.defineProperty(navigator,'deviceMemory',{configurable:true,value:2})));
export default {
  ready:'body[data-ready="true"]',editor:'#editor',status:'#status',draftKey:'ronline:work',more:'#more-toggle',
  share:'#share-open',qr:'#qr-open',tabs:['Code','Output'],example:'welcome',cachePrefix:manifest.version,offlineAsset:'src/app.css',
  kitURL:'./vendor/fragment-kit-v0.12.0/src/index.js',
  isWrittenURL:href=>{const url=new URL(href);return url.searchParams.has('doc')||url.searchParams.has('compressed');},
  getSource:page=>page.evaluate(()=>ROnline.editor.getValue()),getDocument:page=>page.evaluate(()=>ROnline.snapshot()),
  edit:(page,src)=>page.evaluate(src=>ROnline.editor.setValue(src,-1),src),
  openMore:async page=>{if(!await page.locator('#fk-more-drawer').isVisible())await page.locator('#more-toggle').click();},
  configureHashBin:async(context,clientId)=>context.route('**/',async route=>{const response=await route.fetch();await route.fulfill({response,body:(await response.text()).replace(/name="hashbin-client-id" content="[^"]*"/,`name="hashbin-client-id" content="${clientId}"`)});}),
  // The kit's problem report test reads the document from the address' fragment, so there the app writes
  // #v1. links instead of its older query links. tests/browser/problem-reports.cjs covers those.
  configureProblemReports:async(context,settings)=>{
    const patch=(url,from,to)=>context.route(url,async route=>{
      const response=await route.fetch(),body=await response.text();
      if(!body.includes(from))throw new Error(`${from} is not in ${route.request().url()}`);
      await route.fulfill({response,body:body.replace(from,to)});
    });
    await patch(/\/src\/core\/config\.js$/,'validateFeedbackConfig(input.feedback)',`validateFeedbackConfig({ ...input.feedback, problemReports: ${JSON.stringify(settings)} })`);
    await patch('**/src/fragment-config.mjs','type,legacyWriter','type');
  },
  build:(page,doc,canonical=false)=>page.evaluate(async({doc,canonical})=>{const{urlState,config}=await import('./src/fragment-config.mjs');return urlState.build(doc,canonical?{url:config.canonicalOrigin}:{}).href;},{doc,canonical})
};
