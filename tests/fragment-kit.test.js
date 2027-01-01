const{test}=require('node:test'),assert=require('node:assert/strict'),corpus=require('./legacy-urls.json');
const{urlState,type,HashBinStore,config}=require('../src/fragment-config.mjs');
for(const entry of corpus.cases)test('R production adapter: '+entry.label,async()=>{
 const intent=urlState.parse(entry.href);assert.equal(intent.kind,entry.kind);
 if(entry.src)assert.equal(intent.doc.src,entry.src);
 if(entry.raw)assert.deepEqual(intent.doc,type.normalize(JSON.parse(entry.raw)));
 if(entry.kind==='cid'){assert.equal(intent.cid,entry.cid);assert.equal((await new HashBinStore({fetchSource:async()=>new Response(corpus.example.source)}).load(intent.cid)).src,corpus.example.source);}
 if(entry.kind==='example')assert.equal(intent.id,entry.id);
});
test('R writes the document in the #v1. fragment and still reads links with it in the query',()=>{
 const {compress}=require('../vendor/fragment-kit-v0.12.1/src/index.js');const doc={src:'cat(readline())',r:{stdin:'Ada\n',autorun:false}};
 const link=new URL(urlState.build(doc,{url:config.recoveryOrigin,run:false}).href);assert.match(link.hash,/^#v1\./);assert.equal(link.search,'?run=0');
 assert.deepEqual(urlState.parse(link.href).doc,doc);assert.equal(urlState.parse(link.href).run,false);
 const old=query=>urlState.parse(config.recoveryOrigin+'?'+new URLSearchParams(query));
 assert.deepEqual(old({doc:compress(urlState.documents.serialize(doc)),run:'0'}).doc,doc);assert.equal(old({doc:compress(urlState.documents.serialize(doc)),run:'0'}).run,false);
 assert.deepEqual(old({compressed:compress(doc.src)}).doc,type.normalize({src:doc.src}));
});
